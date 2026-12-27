using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using PetOmiPlatform.Application.Common.Models;
using PetOmiPlatform.Application.Features.Chat.Command;
using PetOmiPlatform.Application.Features.Chat.Services;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Common.Enums;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Infrastructure.BackgroundServices;

public class AiBackgroundService : BackgroundService
{
    private readonly IAiTaskQueue _queue;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly ILogger<AiBackgroundService> _logger;
    private readonly string _aiServiceBaseUrl;
    private readonly string _webhookBaseUrl;
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly TimeSpan _responseTimeout;

    public AiBackgroundService(
        IAiTaskQueue queue,
        IHttpClientFactory httpClientFactory,
        ILogger<AiBackgroundService> logger,
        IConfiguration configuration,
        IServiceScopeFactory scopeFactory)
    {
        _queue = queue;
        _httpClientFactory = httpClientFactory;
        _logger = logger;
        _aiServiceBaseUrl = NormalizeBaseUrl(
            configuration["AiService:BaseUrl"],
            "http://127.0.0.1:8000");
        _webhookBaseUrl = NormalizeBaseUrl(
            configuration["AiService:WebhookBaseUrl"],
            "http://127.0.0.1:5273");
        _scopeFactory = scopeFactory;
        var responseTimeoutSeconds = configuration.GetValue<int?>("AiService:ResponseTimeoutSeconds") ?? 120;
        if (responseTimeoutSeconds < 30)
        {
            responseTimeoutSeconds = 30;
        }
        _responseTimeout = TimeSpan.FromSeconds(responseTimeoutSeconds);
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation(
            "AI background worker started. AiServiceBaseUrl={AiServiceBaseUrl}, WebhookBaseUrl={WebhookBaseUrl}",
            _aiServiceBaseUrl,
            _webhookBaseUrl);

        while (!stoppingToken.IsCancellationRequested)
        {
            AiProcessTask task;
            try
            {
                task = await _queue.DequeueAsync(stoppingToken);
            }
            catch (OperationCanceledException)
            {
                break;
            }

            try
            {
                await ProcessTaskAsync(task, stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to process AI task for message {MessageId}.", task.MessageId);
            }
        }

        _logger.LogInformation("AI background worker stopped.");
    }

    private async Task ProcessTaskAsync(AiProcessTask task, CancellationToken ct)
    {
        var client = _httpClientFactory.CreateClient("AiService");

        var payload = new
        {
            message_id = task.MessageId.ToString(),
            conversation_id = task.ConversationId.ToString(),
            user_id = task.UserId.ToString(),
            content = task.Content,
            pet_id = task.PetId?.ToString(),
            subscription_plan = task.SubscriptionPlan,
            priority_level = task.PriorityLevel,
            deep_rag_enabled = task.DeepRagEnabled,
            webhook_url = $"{_webhookBaseUrl}/api/chat/webhook/ai-response"
        };

        var json = JsonSerializer.Serialize(payload);
        var content = new StringContent(json, Encoding.UTF8, "application/json");

        using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
        cts.CancelAfter(TimeSpan.FromSeconds(30));

        try
        {
            var response = await client.PostAsync($"{_aiServiceBaseUrl}/api/chat/process", content, cts.Token);

            if (response.IsSuccessStatusCode)
            {
                _logger.LogInformation("Message {MessageId} dispatched to AI service.", task.MessageId);
                _ = Task.Run(
                    () => MarkMessageFailedAfterTimeoutAsync(task, _responseTimeout, ct),
                    CancellationToken.None);
            }
            else
            {
                _logger.LogWarning(
                    "AI service returned {StatusCode} for message {MessageId}.",
                    response.StatusCode, task.MessageId);
                await MarkMessageFailedAsync(task, "AI service returned an error.");
            }
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested)
        {
            // Shutting down is not a failure: the AI service may have the message and answer through the webhook.
            _logger.LogInformation("Stopped while handing message {MessageId} to the AI service.", task.MessageId);
        }
        catch (OperationCanceledException)
        {
            _logger.LogWarning(
                "AI service timeout (30s) for message {MessageId}. Marking as failed.",
                task.MessageId);
            await MarkMessageFailedAsync(task, "Yêu cầu hết thời gian chờ, vui lòng thử lại.");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex,
                "Failed to dispatch message {MessageId} to AI service.",
                task.MessageId);
            await MarkMessageFailedAsync(task, "Yêu cầu hết thời gian chờ, vui lòng thử lại.");
        }
    }

    private async Task MarkMessageFailedAsync(AiProcessTask task, string friendlyError)
    {
        try
        {
            using var scope = _scopeFactory.CreateScope();
            var delivery = scope.ServiceProvider.GetRequiredService<AiResponseDelivery>();
            await delivery.DeliverAsync(
                task.UserId,
                CreateAiResponseCommand.Failed(task.MessageId, task.ConversationId, friendlyError));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to mark message {MessageId} as failed.", task.MessageId);
        }
    }

    private async Task MarkMessageFailedAfterTimeoutAsync(
        AiProcessTask task,
        TimeSpan timeout,
        CancellationToken ct)
    {
        try
        {
            await Task.Delay(timeout, ct);

            using var scope = _scopeFactory.CreateScope();
            var messageRepository = scope.ServiceProvider.GetRequiredService<IChatMessageRepository>();
            var message = await messageRepository.GetByIdAsync(task.MessageId);

            if (message == null
                || message.Status is MessageStatus.Completed or MessageStatus.Failed or MessageStatus.Cancelled)
            {
                return;
            }

            _logger.LogWarning(
                "AI service did not complete message {MessageId} within {TimeoutSeconds}s. Marking as failed.",
                task.MessageId,
                timeout.TotalSeconds);

            await MarkMessageFailedAsync(
                task,
                "Yeu cau het thoi gian cho, vui long thu lai.");
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested)
        {
        }
        catch (Exception ex)
        {
            _logger.LogWarning(
                ex,
                "AI timeout monitor failed for message {MessageId}.",
                task.MessageId);
        }
    }

    private static string NormalizeBaseUrl(string? value, string fallback)
    {
        return string.IsNullOrWhiteSpace(value)
            ? fallback
            : value.Trim().TrimEnd('/');
    }
}

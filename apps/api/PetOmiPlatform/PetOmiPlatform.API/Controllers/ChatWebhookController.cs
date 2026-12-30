using Microsoft.AspNetCore.Mvc;
using PetOmiPlatform.API.Common.Authorization;
using PetOmiPlatform.API.Models;
using PetOmiPlatform.Application.Features.Chat.Command;
using PetOmiPlatform.Application.Features.Chat.Services;

namespace PetOmiPlatform.API.Controllers;

/// <summary>
/// Webhook nhận kết quả xử lý AI service cho chat.
/// </summary>
[Route("api/chat/webhook")]
[ApiController]
public class ChatWebhookController : ControllerBase
{
    private readonly AiResponseDelivery _delivery;
    private readonly ILogger<ChatWebhookController> _logger;
    private readonly string? _webhookSecret;

    public ChatWebhookController(AiResponseDelivery delivery, IConfiguration configuration, ILogger<ChatWebhookController> logger)
    {
        _delivery = delivery;
        _logger = logger;
        _webhookSecret = configuration["AiService:WebhookSecret"];
    }

    /// <summary>Nhận AI response, lưu message và broadcast realtime về user.</summary>
    [HttpPost("ai-response")]
    public async Task<IActionResult> AiResponseWebhook([FromBody] AiResponseWebhookRequest request)
    {
        if (!string.IsNullOrEmpty(_webhookSecret)
            && !SecretComparer.AreEqual(_webhookSecret, Request.Headers["X-Webhook-Secret"]))
        {
            return Unauthorized(new { error = "Invalid webhook secret." });
        }

        try
        {
            var message = await _delivery.DeliverAsync(request.UserId, new CreateAiResponseCommand(
                SourceMessageId: request.MessageId,
                ConversationId: request.ConversationId,
                Response: request.Response,
                Status: request.Status,
                ErrorMessage: request.ErrorMessage,
                Intent: request.Intent,
                UrgencyLevel: request.UrgencyLevel,
                RagUsed: request.RagUsed,
                ChunksUsed: request.ChunksUsed ?? 0,
                VetRecommendation: request.VetRecommendation,
                Model: request.Model,
                TokensInput: request.TokensInput ?? 0,
                TokensOutput: request.TokensOutput ?? 0,
                Sources: request.Sources));

            return Ok(new { success = true, messageId = message.MessageId });
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "AI response for message {MessageId} was not accepted.", request.MessageId);
            return BadRequest(new { error = ex.Message });
        }
    }
}

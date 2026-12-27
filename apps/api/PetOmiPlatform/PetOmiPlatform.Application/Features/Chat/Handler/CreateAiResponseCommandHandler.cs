using System.Text.Json;
using MediatR;
using PetOmiPlatform.Application.Features.Chat.Command;
using PetOmiPlatform.Application.Features.Chat.DTOs.Response;
using PetOmiPlatform.Application.Features.Chat.Mappers;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Common.Enums;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Chat.Handler
{
    public class CreateAiResponseCommandHandler : IRequestHandler<CreateAiResponseCommand, ChatMessageResponse>
    {
        private readonly IChatMessageRepository _chatMessageRepository;
        private readonly IUnitOfWork _unitOfWork;

        public CreateAiResponseCommandHandler(
            IChatMessageRepository chatMessageRepository,
            IUnitOfWork unitOfWork)
        {
            _chatMessageRepository = chatMessageRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<ChatMessageResponse> Handle(CreateAiResponseCommand command, CancellationToken ct)
        {
            var sourceMessage = await _chatMessageRepository.GetByIdAsync(command.SourceMessageId)
                ?? throw new InvalidOperationException("Source message not found.");

            if (sourceMessage.ConversationId != command.ConversationId)
                throw new InvalidOperationException("Source message does not belong to the conversation.");

            var commandFailed = string.Equals(command.Status, "failed", StringComparison.OrdinalIgnoreCase)
                || string.IsNullOrWhiteSpace(command.Response);

            if (sourceMessage.Status == MessageStatus.Cancelled)
                return DescribeSettledMessage(sourceMessage, command.ErrorMessage);

            if (sourceMessage.Status == MessageStatus.Completed)
                return DescribeSettledMessage(sourceMessage, null);

            if (sourceMessage.Status == MessageStatus.Failed && commandFailed)
                return DescribeSettledMessage(sourceMessage, command.ErrorMessage);

            if (commandFailed)
            {
                return await StoreFailureAsync(command, sourceMessage, ct);
            }

            return await StoreAnswerAsync(command, sourceMessage, ct);
        }

        private async Task<ChatMessageResponse> StoreAnswerAsync(
            CreateAiResponseCommand command,
            ChatMessageDomain sourceMessage,
            CancellationToken ct)
        {
            sourceMessage.MarkCompleted();
            await _chatMessageRepository.UpdateAsync(sourceMessage);

            var sources = command.Sources?.Select(source => new SourceEntryDto
            {
                Url = source.Url ?? "",
                Title = source.Title ?? "",
                Snippet = source.Snippet ?? ""
            }).ToList();
            var sourcesJson = sources is { Count: > 0 } ? JsonSerializer.Serialize(sources) : null;

            var aiMessage = ChatMessageDomain.CreateAiResponse(
                conversationId: command.ConversationId,
                content: command.Response!,
                intent: command.Intent,
                urgencyLevel: command.UrgencyLevel,
                ragUsed: command.RagUsed,
                chunksUsed: command.ChunksUsed,
                model: command.Model,
                tokensInput: command.TokensInput,
                tokensOutput: command.TokensOutput,
                vetRecommendation: command.VetRecommendation,
                sourcesJson: sourcesJson
            );

            await _chatMessageRepository.AddAsync(aiMessage);
            await _unitOfWork.SaveChangesAsync(ct);

            return aiMessage.ToResponse();
        }

        private async Task<ChatMessageResponse> StoreFailureAsync(
            CreateAiResponseCommand command,
            ChatMessageDomain sourceMessage,
            CancellationToken ct)
        {
            sourceMessage.MarkFailed();
            await _chatMessageRepository.UpdateAsync(sourceMessage);

            var aiMessage = ChatMessageDomain.CreateAiErrorResponse(
                conversationId: command.ConversationId,
                content: string.IsNullOrWhiteSpace(command.ErrorMessage)
                    ? "Yeu cau het thoi gian cho, vui long thu lai."
                    : command.ErrorMessage,
                intent: command.Intent,
                urgencyLevel: command.UrgencyLevel);

            await _chatMessageRepository.AddAsync(aiMessage);
            await _unitOfWork.SaveChangesAsync(ct);

            return aiMessage.ToResponse();
        }

        /// <summary>The request was already settled; report its state without changing anything.</summary>
        private static ChatMessageResponse DescribeSettledMessage(ChatMessageDomain sourceMessage, string? errorMessage)
        {
            var response = sourceMessage.ToResponse();
            if (!string.IsNullOrWhiteSpace(errorMessage))
                response.Content = errorMessage;
            return response;
        }
    }
}

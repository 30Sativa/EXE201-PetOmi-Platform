using MediatR;
using PetOmiPlatform.Application.Features.Chat.Command;
using PetOmiPlatform.Application.Features.Chat.DTOs.Response;
using PetOmiPlatform.Application.Interfaces;

namespace PetOmiPlatform.Application.Features.Chat.Services;

/// <summary>
/// Stores the outcome of an AI request, good or bad, and then shows it to the user in real time.
/// Not for use in a handler: it sends a request, which opens a transaction of its own.
/// </summary>
public sealed class AiResponseDelivery(ISender sender, IChatResponseBroadcaster broadcaster)
{
    public async Task<ChatMessageResponse> DeliverAsync(Guid userId, CreateAiResponseCommand response)
    {
        var message = await sender.Send(response);
        await broadcaster.SendToUserAsync(userId.ToString(), "ai-response", message);
        return message;
    }
}

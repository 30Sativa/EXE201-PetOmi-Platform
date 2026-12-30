using PetOmiPlatform.Application.Common.Models;

namespace PetOmiPlatform.Application.Interfaces;

/// <summary>Chat messages waiting to be handed to the AI service.</summary>
public interface IAiTaskQueue
{
    ValueTask EnqueueAsync(AiProcessTask task, CancellationToken ct = default);

    /// <summary>Waits for the next message that was not cancelled in the meantime.</summary>
    ValueTask<AiProcessTask> DequeueAsync(CancellationToken ct);

    /// <summary>Has no effect once the message has left the queue.</summary>
    void Cancel(Guid messageId);
}

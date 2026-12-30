using System.Collections.Concurrent;
using System.Threading.Channels;
using PetOmiPlatform.Application.Common.Models;
using PetOmiPlatform.Application.Interfaces;

namespace PetOmiPlatform.Infrastructure.BackgroundServices;

public class AiTaskQueue : IAiTaskQueue
{
    private const int Capacity = 1000;

    private readonly Channel<AiProcessTask> _queue = Channel.CreateBounded<AiProcessTask>(
        new BoundedChannelOptions(Capacity) { FullMode = BoundedChannelFullMode.Wait });

    // Holds only messages that are still in the queue, so it cannot outgrow it.
    private readonly ConcurrentDictionary<Guid, bool> _isCancelledByMessageId = new();

    public async ValueTask EnqueueAsync(AiProcessTask task, CancellationToken ct = default)
    {
        _isCancelledByMessageId[task.MessageId] = false;
        try
        {
            await _queue.Writer.WriteAsync(task, ct);
        }
        catch
        {
            _isCancelledByMessageId.TryRemove(task.MessageId, out _);
            throw;
        }
    }

    public async ValueTask<AiProcessTask> DequeueAsync(CancellationToken ct)
    {
        while (true)
        {
            var task = await _queue.Reader.ReadAsync(ct);
            _isCancelledByMessageId.TryRemove(task.MessageId, out var isCancelled);
            if (!isCancelled)
                return task;
        }
    }

    public void Cancel(Guid messageId)
    {
        _isCancelledByMessageId.TryUpdate(messageId, newValue: true, comparisonValue: false);
    }
}

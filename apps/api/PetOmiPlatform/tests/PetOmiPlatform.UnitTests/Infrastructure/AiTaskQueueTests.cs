using PetOmiPlatform.Application.Common.Models;
using PetOmiPlatform.Infrastructure.BackgroundServices;

namespace PetOmiPlatform.UnitTests.Infrastructure;

public sealed class AiTaskQueueTests
{
    private readonly AiTaskQueue _queue = new();

    [Fact]
    public async Task Messages_leave_in_the_order_they_came()
    {
        var first = await EnqueueAsync();
        var second = await EnqueueAsync();

        Assert.Equal(first, await DequeueAsync());
        Assert.Equal(second, await DequeueAsync());
    }

    [Fact]
    public async Task A_cancelled_message_is_skipped()
    {
        var cancelled = await EnqueueAsync();
        var next = await EnqueueAsync();

        _queue.Cancel(cancelled.MessageId);

        Assert.Equal(next, await DequeueAsync());
    }

    [Fact]
    public async Task Cancelling_after_the_message_has_left_does_not_affect_a_later_one()
    {
        var task = await EnqueueAsync();
        await DequeueAsync();

        _queue.Cancel(task.MessageId);
        await _queue.EnqueueAsync(task);

        Assert.Equal(task, await DequeueAsync());
    }

    private async Task<AiProcessTask> EnqueueAsync()
    {
        var task = new AiProcessTask(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), "Question", null, "free", 0, false);
        await _queue.EnqueueAsync(task);
        return task;
    }

    private async Task<AiProcessTask> DequeueAsync()
    {
        using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(5));
        return await _queue.DequeueAsync(timeout.Token);
    }
}

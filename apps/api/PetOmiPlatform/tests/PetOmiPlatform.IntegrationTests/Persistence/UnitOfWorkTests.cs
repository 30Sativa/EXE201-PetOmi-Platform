using Microsoft.Extensions.DependencyInjection;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.IntegrationTests.Infrastructure;

namespace PetOmiPlatform.IntegrationTests.Persistence;

public sealed class UnitOfWorkTests(ApiFixture fixture) : IClassFixture<ApiFixture>
{
    [SqlFact]
    public async Task Actions_wait_for_the_commit_and_run_once()
    {
        using var scope = fixture.Factory.Services.CreateScope();
        var unitOfWork = scope.ServiceProvider.GetRequiredService<IUnitOfWork>();
        var runs = 0;

        await unitOfWork.BeginTransactionAsync();
        unitOfWork.AfterCommit(() => Task.FromResult(runs++));
        Assert.Equal(0, runs);

        await unitOfWork.CommitTransactionAsync();
        Assert.Equal(1, runs);

        await unitOfWork.BeginTransactionAsync();
        await unitOfWork.CommitTransactionAsync();
        Assert.Equal(1, runs);
    }

    [SqlFact]
    public async Task Actions_are_dropped_with_the_transaction()
    {
        using var scope = fixture.Factory.Services.CreateScope();
        var unitOfWork = scope.ServiceProvider.GetRequiredService<IUnitOfWork>();
        var runs = 0;

        await unitOfWork.BeginTransactionAsync();
        unitOfWork.AfterCommit(() => Task.FromResult(runs++));
        await unitOfWork.RollbackTransactionAsync();
        await unitOfWork.BeginTransactionAsync();
        await unitOfWork.CommitTransactionAsync();

        Assert.Equal(0, runs);
        Assert.Throws<InvalidOperationException>(() => unitOfWork.AfterCommit(() => Task.CompletedTask));
    }

    [SqlFact]
    public async Task A_failing_action_neither_fails_the_request_nor_stops_the_next_one()
    {
        using var scope = fixture.Factory.Services.CreateScope();
        var unitOfWork = scope.ServiceProvider.GetRequiredService<IUnitOfWork>();
        var runs = 0;

        await unitOfWork.BeginTransactionAsync();
        unitOfWork.AfterCommit(() => throw new InvalidOperationException("Mail server is down"));
        unitOfWork.AfterCommit(() => Task.FromResult(runs++));
        await unitOfWork.CommitTransactionAsync();

        Assert.Equal(1, runs);
    }
}

using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.Logging;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Infrastructure.Persistence.Contexts;

namespace PetOmiPlatform.Infrastructure.Persistence.UnitOfWork
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly PetOmniDbContext _context;
        private readonly ILogger<UnitOfWork> _logger;
        private readonly List<Func<Task>> _afterCommit = [];
        private IDbContextTransaction? _transaction;

        public UnitOfWork(PetOmniDbContext context, ILogger<UnitOfWork> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task BeginTransactionAsync()
        {
            _transaction = await _context.Database.BeginTransactionAsync();
        }

        public async Task CommitTransactionAsync()
        {
            await _transaction!.CommitAsync();
            await _transaction.DisposeAsync();
            _transaction = null;

            var actions = _afterCommit.ToList();
            _afterCommit.Clear();
            foreach (var action in actions)
            {
                try
                {
                    await action();
                }
                catch (Exception exception)
                {
                    _logger.LogError(exception, "The data is saved, but an action that was to follow failed.");
                }
            }
        }

        public async Task RollbackTransactionAsync()
        {
            _afterCommit.Clear();
            if (_transaction == null) return;
            await _transaction.RollbackAsync();
            await _transaction.DisposeAsync();
            _transaction = null;
        }

        public async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            return await _context.SaveChangesAsync(cancellationToken);
        }

        public void AfterCommit(Func<Task> action)
        {
            if (_transaction == null)
                throw new InvalidOperationException("There is no transaction to wait for.");

            _afterCommit.Add(action);
        }
    }
}

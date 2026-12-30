namespace PetOmiPlatform.Application.Interfaces
{
    public interface IUnitOfWork
    {
        Task BeginTransactionAsync();
        Task CommitTransactionAsync();
        Task RollbackTransactionAsync();
        Task<int> SaveChangesAsync(CancellationToken cancellationToken);

        /// <summary>
        /// Runs an action once the current transaction is committed; it is dropped if the transaction is rolled back.
        /// If the action fails, that is logged and the request still succeeds, because its data is saved.
        /// </summary>
        void AfterCommit(Func<Task> action);
    }
}

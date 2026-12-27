using MediatR;
using PetOmiPlatform.Application.Common.Interfaces;
using PetOmiPlatform.Application.Interfaces;

namespace PetOmiPlatform.Application.Behaviors
{
    public class TransactionBehavior<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
        where TRequest : notnull
    {
        private readonly IUnitOfWork _uow;

        public TransactionBehavior(IUnitOfWork uow)
        {
            _uow = uow;
        }

        public async Task<TResponse> Handle(
            TRequest request,
            RequestHandlerDelegate<TResponse> next,
            CancellationToken cancellationToken)
        {
            if (request is INonTransactionalRequest)
            {
                return await next();
            }

            await _uow.BeginTransactionAsync();

            try
            {
                var response = await next();

                await _uow.SaveChangesAsync(cancellationToken);
                await _uow.CommitTransactionAsync();

                return response;
            }
            catch
            {
                await _uow.RollbackTransactionAsync();

                throw;
            }
        }
    }
}

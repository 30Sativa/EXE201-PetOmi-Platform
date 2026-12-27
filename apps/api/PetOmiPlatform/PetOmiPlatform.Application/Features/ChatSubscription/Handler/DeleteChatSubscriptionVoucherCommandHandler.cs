using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.ChatSubscription.Command;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.ChatSubscription.Handler;

public class DeleteChatSubscriptionVoucherCommandHandler
    : IRequestHandler<DeleteChatSubscriptionVoucherCommand>
{
    private readonly IChatSubscriptionPaymentRepository _paymentRepository;
    private readonly IChatSubscriptionVoucherRepository _voucherRepository;
    private readonly IUnitOfWork _unitOfWork;

    public DeleteChatSubscriptionVoucherCommandHandler(
        IChatSubscriptionPaymentRepository paymentRepository,
        IChatSubscriptionVoucherRepository voucherRepository,
        IUnitOfWork unitOfWork)
    {
        _paymentRepository = paymentRepository;
        _voucherRepository = voucherRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task Handle(DeleteChatSubscriptionVoucherCommand command, CancellationToken cancellationToken)
    {
        var voucher = await _voucherRepository.GetByIdAsync(command.VoucherId)
            ?? throw new NotFoundException("Voucher", command.VoucherId);

        if (await _paymentRepository.ExistsForVoucherAsync(voucher.Id))
        {
            throw new ConflictException("Voucher da co giao dich, chi co the tat de luu lich su thanh toan.");
        }

        await _voucherRepository.DeleteAsync(voucher.Id);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }
}

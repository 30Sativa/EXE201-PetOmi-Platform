using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.ChatSubscription.Command;
using PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;
using PetOmiPlatform.Application.Features.ChatSubscription.Mappers;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.ChatSubscription.Handler;

public class ToggleChatSubscriptionVoucherCommandHandler
    : IRequestHandler<ToggleChatSubscriptionVoucherCommand, ChatSubscriptionVoucherResponse>
{
    private readonly IChatSubscriptionVoucherRepository _voucherRepository;
    private readonly IUnitOfWork _unitOfWork;

    public ToggleChatSubscriptionVoucherCommandHandler(
        IChatSubscriptionVoucherRepository voucherRepository,
        IUnitOfWork unitOfWork)
    {
        _voucherRepository = voucherRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<ChatSubscriptionVoucherResponse> Handle(
        ToggleChatSubscriptionVoucherCommand command,
        CancellationToken cancellationToken)
    {
        var voucher = await _voucherRepository.GetByIdAsync(command.VoucherId)
            ?? throw new NotFoundException("Voucher", command.VoucherId);

        voucher.SetActive(command.IsActive, DateTime.UtcNow);
        await _voucherRepository.UpdateAsync(voucher);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return voucher.ToResponse();
    }
}

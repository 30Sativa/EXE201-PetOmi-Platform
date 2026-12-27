using MediatR;
using PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;

namespace PetOmiPlatform.Application.Features.ChatSubscription.Query;

public record GetAdminPremiumPaymentsExportQuery(
    DateOnly? FromDate,
    DateOnly? ToDate) : IRequest<AdminPremiumPaymentsExportResponse>;

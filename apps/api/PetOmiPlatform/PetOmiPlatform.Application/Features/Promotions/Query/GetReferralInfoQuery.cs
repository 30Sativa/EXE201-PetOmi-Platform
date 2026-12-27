using MediatR;
using PetOmiPlatform.Application.Features.Promotions.DTOs.Response;

namespace PetOmiPlatform.Application.Features.Promotions.Query;

public record GetReferralInfoQuery(Guid UserId) : IRequest<ReferralInfoResponse>;

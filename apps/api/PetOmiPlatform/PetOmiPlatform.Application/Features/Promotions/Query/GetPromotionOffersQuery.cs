using MediatR;
using PetOmiPlatform.Application.Features.Promotions.DTOs.Response;

namespace PetOmiPlatform.Application.Features.Promotions.Query;

public record GetPromotionOffersQuery(Guid UserId) : IRequest<PromotionOffersResponse>;

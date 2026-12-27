using MediatR;
using PetOmiPlatform.Application.Features.Promotions.DTOs.Response;

namespace PetOmiPlatform.Application.Features.Promotions.Command;

public record ActivateTrialCommand(Guid UserId) : IRequest<ActivateTrialResponse>;

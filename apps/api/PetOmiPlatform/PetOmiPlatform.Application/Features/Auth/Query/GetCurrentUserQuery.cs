using MediatR;
using PetOmiPlatform.Application.Features.Auth.DTOs.Response;

namespace PetOmiPlatform.Application.Features.Auth.Query
{
    public record GetCurrentUserQuery(Guid UserId) : IRequest<GetCurrentUserResponse>;
}

using MediatR;
using PetOmiPlatform.Application.Features.Admin.DTOs.Response;

namespace PetOmiPlatform.Application.Features.Admin.Query;

public record GetAdminRolesQuery : IRequest<AdminRolesResponse>;

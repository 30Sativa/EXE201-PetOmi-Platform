using Microsoft.AspNetCore.Authorization;
using PetOmiPlatform.API.Common.Authorization;
using PetOmiPlatform.Domain.Common.Constants;

namespace PetOmiPlatform.API.Extensions;

public static class AuthorizationExtensions
{
    public static IServiceCollection AddApiAuthorization(this IServiceCollection services)
    {
        services.AddAuthorization(options =>
        {
            options.AddPolicy(Policies.OwnerOnly, policy =>
                policy.Requirements.Add(new ActiveRoleRequirement(RoleConstants.Owner)));

            options.AddPolicy(Policies.AdminOnly, policy =>
                policy.Requirements.Add(new ActiveRoleRequirement(RoleConstants.Admin)));

            options.AddPolicy(Policies.VetOnly, policy =>
                policy.Requirements.Add(new ActiveRoleRequirement(RoleConstants.Vet)));

            options.AddPolicy(Policies.InternalApiKey, policy =>
                policy.Requirements.Add(new InternalApiKeyRequirement()));
        });

        services.AddScoped<IAuthorizationHandler, ActiveRoleHandler>();
        services.AddScoped<IAuthorizationHandler, InternalApiKeyHandler>();
        services.AddSingleton<SePayWebhookVerifier>();

        return services;
    }
}

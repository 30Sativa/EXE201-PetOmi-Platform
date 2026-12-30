using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Infrastructure.Persistence.Entities;

namespace PetOmiPlatform.Infrastructure.Mappers
{
    public static class RefreshTokenMapper
    {
        //EF entities -> Domain
        public static RefreshTokenDomain ToDomain(this RefreshToken entity)
        {
            return RefreshTokenDomain.Reconstitute(
                id: entity.RefreshTokenId,
                userId: entity.UserId,
                deviceId: entity.DeviceId,
                tokenHash: entity.TokenHash,
                expiresAt: entity.ExpiresAt,
                isRevoked: entity.IsRevoked,
                revokedAt: entity.RevokedAt,
                replacedByTokenId: entity.ReplacedByToken,
                createdByIp: entity.CreatedByIp,
                userAgent: entity.UserAgent,
                createdAt: entity.CreatedAt,
                lastUsedAt: entity.LastUsedAt
        );
        }

        //Domain -> EF core
        public static RefreshToken ToEntity(this RefreshTokenDomain domain) 
        {
            return new RefreshToken
            {
                RefreshTokenId = domain.Id,
                UserId = domain.UserId,
                TokenHash = domain.TokenHash,
                ExpiresAt = domain.ExpiresAt,
                IsRevoked = domain.IsRevoked,
                ReplacedByToken = domain.ReplacedByTokenId,
                CreatedAt = domain.CreatedAt,
                LastUsedAt = domain.LastUsedAt
            };
        }
    }
}   

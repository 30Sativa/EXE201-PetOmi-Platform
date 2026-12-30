using PetOmiPlatform.Domain.Common;
using PetOmiPlatform.Domain.Exceptions;

namespace PetOmiPlatform.Domain.Entities
{
    public class RefreshTokenDomain : BaseEntity
    {
        public Guid UserId { get; private set; }

        public Guid? DeviceId { get; private set; }

        public string TokenHash { get; private set; } = string.Empty;
        public DateTime ExpiresAt { get; private set; }

        public bool IsRevoked { get; private set; }
        public DateTime? RevokedAt { get; private set; }

        public Guid? ReplacedByTokenId { get; private set; }

        public string? CreatedByIp { get; private set; } 
        public string? UserAgent { get; private set; }

        public DateTime CreatedAt { get; private set; }
        public DateTime? LastUsedAt { get; private set; }


        // === Constructors ===
        // Private constructor for EF Core and reconstitution
        private RefreshTokenDomain() { }


        private RefreshTokenDomain(Guid userId, Guid? deviceId,string tokenHash,DateTime expiresAt,string? createdByIp,string? userAgent)
        {
            Id = Guid.NewGuid();

            UserId = userId;
            DeviceId = deviceId;

            TokenHash = tokenHash;
            ExpiresAt = expiresAt;

            IsRevoked = false;
            ReplacedByTokenId = null;

            CreatedByIp = createdByIp;
            UserAgent = userAgent;

            CreatedAt = DateTime.UtcNow;
        }

        public static RefreshTokenDomain Reconstitute(
            Guid id,
            Guid userId,
            Guid? deviceId,
            string tokenHash,
            DateTime expiresAt,
            bool isRevoked,
            DateTime? revokedAt,
            Guid? replacedByTokenId,
            string? createdByIp,
            string? userAgent,
            DateTime createdAt,
            DateTime? lastUsedAt)
        {
            var token = new RefreshTokenDomain
            {
                Id = id,
                UserId = userId,
                DeviceId = deviceId,
                TokenHash = tokenHash,
                ExpiresAt = expiresAt,
                IsRevoked = isRevoked,
                RevokedAt = revokedAt,
                ReplacedByTokenId = replacedByTokenId,
                CreatedByIp = createdByIp,
                UserAgent = userAgent,
                CreatedAt = createdAt,
                LastUsedAt = lastUsedAt
            };
            return token;
        }


        //=== Factory method for creating a new refresh token ===

        public static RefreshTokenDomain Create(Guid userId, string tokenHash, int days = 7, Guid? deviceId = null, string? createdByIp = null, string? userAgent = null)
        {
            return new RefreshTokenDomain(userId, deviceId, tokenHash, DateTime.UtcNow.AddDays(days),createdByIp,userAgent);
        }
        //=== Behavior Methods (Domain Logic) ===



        public bool IsExpired()
        {
            return DateTime.UtcNow >= ExpiresAt;
        }

        public bool IsActive()
        {
            return !IsRevoked && !IsExpired();
        }


        public void Revoke()
        {
            if (IsRevoked) return;

            IsRevoked = true;
            RevokedAt = DateTime.UtcNow;
        }

        // Thay thế token hiện tại bằng một token mới, đồng thời thu hồi token cũ. Điều này giúp ngăn chặn việc sử dụng lại token cũ (tấn công tái sử dụng).
        public void ReplaceBy(Guid newTokenId)
        {
            if(IsRevoked)
            {
                throw new DomainException("Không thể thay thế một token đã bị thu hồi."); 
            }
            ReplacedByTokenId = newTokenId;
            Revoke();
        }

        // Dùng để kiểm tra nếu token đã bị sử dụng lại sau khi bị thu hồi (tấn công tái sử dụng)
        public void EnsureValid()
        {
            if (IsRevoked)
                throw new DomainException("Token đã bị thu hồi.");

            if (IsExpired())
                throw new DomainException("Token đã hết hạn.");
        }

    }
}

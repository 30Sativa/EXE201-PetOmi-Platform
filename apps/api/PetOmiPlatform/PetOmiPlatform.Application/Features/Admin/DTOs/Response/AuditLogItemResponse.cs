namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public class AuditLogItemResponse
{
    public Guid AuditLogId { get; set; }
    public Guid? UserId { get; set; }
    public string? UserEmail { get; set; }
    public string? UserFullName { get; set; }
    public string Action { get; set; } = null!;
    public string? EntityType { get; set; }
    public Guid? EntityId { get; set; }
    public string Severity { get; set; } = null!;
    public string Category { get; set; } = null!;
    public string? IpAddress { get; set; }
    public DateTime CreatedAt { get; set; }
}

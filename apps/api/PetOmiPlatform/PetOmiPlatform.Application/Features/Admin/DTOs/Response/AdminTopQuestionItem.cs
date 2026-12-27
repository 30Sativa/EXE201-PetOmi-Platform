namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public sealed class AdminTopQuestionItem
{
    public string Question { get; set; } = string.Empty;
    public string Intent { get; set; } = string.Empty;
    public string IntentLabel { get; set; } = string.Empty;
    public int AskCount { get; set; }
    public int Users { get; set; }
    public string LastAskedAt { get; set; } = string.Empty;
}

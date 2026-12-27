using PetOmiPlatform.Application.Features.WebsiteFeedback.DTOs.Response;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Application.Features.WebsiteFeedback.Mappers;

public static class WebsiteFeedbackResponseMapper
{
    /// <param name="author">Left out in the answer to the author.</param>
    /// <param name="authorProfile">Left out in the answer to the author.</param>
    public static WebsiteFeedbackResponse ToResponse(
        this WebsiteFeedbackDomain feedback,
        UserDomain? author = null,
        UserProfileDomain? authorProfile = null) => new()
    {
        FeedbackId = feedback.Id,
        UserId = feedback.UserId,
        UserEmail = author?.Email.Value,
        UserFullName = authorProfile?.FullName,
        Category = feedback.Category,
        Rating = feedback.Rating,
        Subject = feedback.Subject,
        Message = feedback.Message,
        PageUrl = feedback.PageUrl,
        BrowserInfo = feedback.BrowserInfo,
        Status = feedback.Status,
        CreatedAt = feedback.CreatedAt
    };
}

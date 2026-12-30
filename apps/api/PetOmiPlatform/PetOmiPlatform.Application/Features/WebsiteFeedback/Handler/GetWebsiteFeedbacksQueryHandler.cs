using MediatR;
using PetOmiPlatform.Application.Common.Models;
using PetOmiPlatform.Application.Features.WebsiteFeedback.DTOs.Response;
using PetOmiPlatform.Application.Features.WebsiteFeedback.Mappers;
using PetOmiPlatform.Application.Features.WebsiteFeedback.Query;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.WebsiteFeedback.Handler
{
    public class GetWebsiteFeedbacksQueryHandler
        : IRequestHandler<GetWebsiteFeedbacksQuery, PagedData<WebsiteFeedbackResponse>>
    {
        private readonly IWebsiteFeedbackRepository _feedbackRepository;
        private readonly IUserRepository _userRepository;
        private readonly IUserProfileRepository _userProfileRepository;

        public GetWebsiteFeedbacksQueryHandler(
            IWebsiteFeedbackRepository feedbackRepository,
            IUserRepository userRepository,
            IUserProfileRepository userProfileRepository)
        {
            _feedbackRepository = feedbackRepository;
            _userRepository = userRepository;
            _userProfileRepository = userProfileRepository;
        }

        public async Task<PagedData<WebsiteFeedbackResponse>> Handle(
            GetWebsiteFeedbacksQuery query,
            CancellationToken cancellationToken)
        {
            var (feedbacks, total) = await _feedbackRepository.GetPagedAsync(
                query.Search,
                query.Category,
                query.Status,
                query.Page,
                query.PageSize);

            var authorIds = feedbacks.Select(feedback => feedback.UserId).Distinct().ToList();
            var authors = await _userRepository.GetByIdsAsync(authorIds);
            var profiles = await _userProfileRepository.GetByUserIdsAsync(authorIds);

            return new PagedData<WebsiteFeedbackResponse>
            {
                Items = feedbacks
                    .Select(feedback => feedback.ToResponse(
                        authors.GetValueOrDefault(feedback.UserId),
                        profiles.GetValueOrDefault(feedback.UserId)))
                    .ToList(),
                Meta = new PaginationMeta<WebsiteFeedbackResponse>
                {
                    PageNumber = query.Page,
                    PageSize = query.PageSize,
                    TotalRecords = total
                }
            };
        }
    }
}

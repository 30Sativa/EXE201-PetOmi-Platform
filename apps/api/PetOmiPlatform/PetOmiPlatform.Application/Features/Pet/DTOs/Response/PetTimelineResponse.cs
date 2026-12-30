namespace PetOmiPlatform.Application.Features.Pet.DTOs.Response
{
    // Paginated response for pet timeline queries.
    public class PetTimelineResponse
    {
        // List of activity entries sorted by occurredAt descending (newest first).
        public List<PetActivityResponse> Activities { get; set; } = new();

        // Total number of activities across all pages.
        public int TotalCount { get; set; }

        // Current page number (1-indexed).
        public int Page { get; set; }

        // Number of items per page.
        public int PageSize { get; set; }

        // Whether there are more pages after this one.
        public bool HasNextPage { get; set; }
    }
}

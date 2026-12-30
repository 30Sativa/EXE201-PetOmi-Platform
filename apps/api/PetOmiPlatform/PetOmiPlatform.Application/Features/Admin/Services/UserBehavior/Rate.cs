namespace PetOmiPlatform.Application.Features.Admin.Services.UserBehavior;

public static class Rate
{
    public static decimal Percentage(int numerator, int denominator) =>
        denominator <= 0 ? 0 : Math.Round((decimal)numerator / denominator * 100, 1);

    public static decimal Average(int total, int count) =>
        count == 0 ? 0 : Math.Round((decimal)total / count, 1);
}

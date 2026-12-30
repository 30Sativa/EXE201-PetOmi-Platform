using PetOmiPlatform.Application.Features.Admin.ReadModels;

namespace PetOmiPlatform.Application.Features.Admin.Services.UserBehavior;

/// <summary>What users did in the period of the report.</summary>
public sealed class UserBehaviorDataset
{
    private readonly DateTime _toExclusiveUtc;

    public UserBehaviorDataset(AdminUserBehaviorReadModel data, DateTime fromUtc, DateTime toUtc)
    {
        FromUtc = fromUtc;
        ToUtc = toUtc;
        _toExclusiveUtc = toUtc.AddDays(1);

        Users = data.Users;
        Pets = data.Pets;
        PetsCreated = data.Pets.Where(pet => IsInPeriod(pet.CreatedAt)).ToList();
        Sessions = data.Sessions;
        OwnerMessages = data.Messages.Where(message => IsFrom(message, "user")).ToList();
        AiResponses = data.Messages.Where(message => IsFrom(message, "assistant") || IsFrom(message, "AI")).ToList();
        MedicalNotes = data.MedicalNotes;
        Reminders = data.Reminders;
    }

    public DateTime FromUtc { get; }

    /// <summary>The last day of the period.</summary>
    public DateTime ToUtc { get; }

    public IReadOnlyList<UserBehaviorUserReadModel> Users { get; }

    /// <summary>All pets of the users, including those from before the period.</summary>
    public IReadOnlyList<UserBehaviorPetReadModel> Pets { get; }

    public IReadOnlyList<UserBehaviorPetReadModel> PetsCreated { get; }

    public IReadOnlyList<UserBehaviorSessionReadModel> Sessions { get; }

    public IReadOnlyList<UserBehaviorMessageReadModel> OwnerMessages { get; }

    public IReadOnlyList<UserBehaviorMessageReadModel> AiResponses { get; }

    public IReadOnlyList<UserBehaviorMedicalNoteReadModel> MedicalNotes { get; }

    public IReadOnlyList<UserBehaviorReminderReadModel> Reminders { get; }

    public bool IsInPeriod(DateTime time) => time >= FromUtc && time < _toExclusiveUtc;

    private static bool IsFrom(UserBehaviorMessageReadModel message, string senderRole) =>
        string.Equals(message.SenderRole, senderRole, StringComparison.OrdinalIgnoreCase);
}

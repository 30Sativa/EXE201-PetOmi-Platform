using PetOmiPlatform.Application.Features.Admin.DTOs.Response;
using PetOmiPlatform.Application.Features.Admin.ReadModels;

namespace PetOmiPlatform.Application.Features.Admin.Services.UserBehavior;

public static class UserEngagementAnalysis
{
    /// <summary>Describes every user, the most engaged first.</summary>
    public static List<AdminUserBehaviorItem> Analyze(UserBehaviorDataset dataset)
    {
        var pets = dataset.Pets.ToLookup(pet => pet.UserId);
        var sessions = dataset.Sessions.ToLookup(session => session.UserId);
        var ownerMessages = dataset.OwnerMessages.ToLookup(message => message.UserId);
        var aiResponses = dataset.AiResponses.ToLookup(message => message.UserId);
        var medicalNotes = dataset.MedicalNotes.ToLookup(note => note.UserId);
        var reminders = dataset.Reminders.ToLookup(reminder => reminder.UserId);

        return dataset.Users
            .Select(user => Describe(
                user,
                pets[user.UserId].ToList(),
                pets[user.UserId].Where(pet => dataset.IsInPeriod(pet.CreatedAt)).ToList(),
                sessions[user.UserId].ToList(),
                ownerMessages[user.UserId].ToList(),
                aiResponses[user.UserId].Count(),
                medicalNotes[user.UserId].ToList(),
                reminders[user.UserId].ToList()))
            .OrderByDescending(user => user.EngagementScore)
            .ThenByDescending(user => user.LastActivityAt)
            .ThenBy(user => user.FullName ?? user.Email)
            .ToList();
    }

    public static List<AdminUserSegmentItem> CountSegments(IReadOnlyCollection<AdminUserBehaviorItem> users) =>
        UserSegment.All.Select(segment =>
        {
            var count = users.Count(user => user.Segment == segment.Key);
            return new AdminUserSegmentItem
            {
                Key = segment.Key,
                Label = segment.Label,
                Description = segment.Description,
                Users = count,
                Percentage = Rate.Percentage(count, users.Count)
            };
        }).ToList();

    private static AdminUserBehaviorItem Describe(
        UserBehaviorUserReadModel user,
        List<UserBehaviorPetReadModel> pets,
        List<UserBehaviorPetReadModel> petsCreated,
        List<UserBehaviorSessionReadModel> sessions,
        List<UserBehaviorMessageReadModel> ownerMessages,
        int aiResponses,
        List<UserBehaviorMedicalNoteReadModel> medicalNotes,
        List<UserBehaviorReminderReadModel> reminders)
    {
        var activityTimes = sessions.Select(session => session.CreatedAt)
            .Concat(ownerMessages.Select(message => message.CreatedAt))
            .Concat(medicalNotes.Select(note => note.CreatedAt))
            .Concat(reminders.Select(reminder => reminder.CreatedAt))
            .Concat(petsCreated.Select(pet => pet.CreatedAt))
            .ToList();

        var activeDays = activityTimes.Select(time => time.Date).Distinct().Count();
        var hasPet = pets.Count > 0;
        bool[] features = [hasPet, ownerMessages.Count > 0, medicalNotes.Count > 0, reminders.Count > 0];
        var featuresUsed = features.Count(isUsed => isUsed);
        var usedService = ownerMessages.Count + medicalNotes.Count + reminders.Count > 0;
        var segment = UserSegment.Of(activityTimes.Count, activeDays, featuresUsed, hasPet, usedService);

        return new AdminUserBehaviorItem
        {
            UserId = user.UserId,
            Email = user.Email,
            FullName = user.FullName,
            IsSynthetic = user.IsSynthetic,
            AccountCreatedAt = user.CreatedAt.ToString("O"),
            PetNames = pets.Select(pet => pet.Name).Distinct().OrderBy(name => name).ToList(),
            ActiveDays = activeDays,
            Sessions = sessions.Count,
            Conversations = ownerMessages.Select(message => message.ConversationId).Distinct().Count(),
            OwnerMessages = ownerMessages.Count,
            AiResponses = aiResponses,
            MedicalNotes = medicalNotes.Count,
            RemindersCreated = reminders.Count,
            FeaturesUsed = featuresUsed,
            TotalActions = activityTimes.Count,
            EngagementScore = Score(activeDays, ownerMessages.Count, featuresUsed, hasPet),
            Segment = segment.Key,
            SegmentLabel = segment.Label,
            FirstActivityAt = activityTimes.Count == 0 ? null : activityTimes.Min().ToString("O"),
            LastActivityAt = activityTimes.Count == 0 ? null : activityTimes.Max().ToString("O"),
            HasPet = hasPet,
            UsedServiceInRange = usedService,
            IsReturning = activeDays >= 2
        };
    }

    /// <summary>0 to 100: up to 35 for active days, 25 for questions, 30 for features and 10 for having a pet.</summary>
    private static int Score(int activeDays, int ownerMessages, int featuresUsed, bool hasPet) =>
        Math.Min(35, activeDays * 7)
        + Math.Min(25, ownerMessages * 2)
        + Math.Min(30, featuresUsed * 10)
        + (hasPet ? 10 : 0);
}

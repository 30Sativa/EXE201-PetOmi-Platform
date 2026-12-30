using PetOmiPlatform.Application.Features.Admin.DTOs.Response;

namespace PetOmiPlatform.Application.Features.Admin.Services.UserBehavior;

public static class DailyActivityAnalysis
{
    /// <summary>One row for every day of the period, also for days on which nothing happened.</summary>
    public static List<AdminUserBehaviorDailyItem> Analyze(UserBehaviorDataset dataset)
    {
        var sessions = dataset.Sessions.ToLookup(session => session.CreatedAt.Date);
        var ownerMessages = dataset.OwnerMessages.ToLookup(message => message.CreatedAt.Date);
        var aiResponses = dataset.AiResponses.ToLookup(message => message.CreatedAt.Date);
        var medicalNotes = dataset.MedicalNotes.ToLookup(note => note.CreatedAt.Date);
        var reminders = dataset.Reminders.ToLookup(reminder => reminder.CreatedAt.Date);
        var pets = dataset.PetsCreated.ToLookup(pet => pet.CreatedAt.Date);

        var rows = new List<AdminUserBehaviorDailyItem>();
        for (var date = dataset.FromUtc.Date; date <= dataset.ToUtc.Date; date = date.AddDays(1))
        {
            var activeUserIds = sessions[date].Select(session => session.UserId)
                .Concat(ownerMessages[date].Select(message => message.UserId))
                .Concat(medicalNotes[date].Select(note => note.UserId))
                .Concat(reminders[date].Select(reminder => reminder.UserId))
                .Concat(pets[date].Select(pet => pet.UserId));

            rows.Add(new AdminUserBehaviorDailyItem
            {
                Date = date.ToString("yyyy-MM-dd"),
                ActiveUsers = activeUserIds.Distinct().Count(),
                Sessions = sessions[date].Count(),
                Conversations = ownerMessages[date].Select(message => message.ConversationId).Distinct().Count(),
                PetsCreated = pets[date].Count(),
                OwnerMessages = ownerMessages[date].Count(),
                AiResponses = aiResponses[date].Count(),
                MedicalNotes = medicalNotes[date].Count(),
                RemindersCreated = reminders[date].Count()
            });
        }

        return rows;
    }
}

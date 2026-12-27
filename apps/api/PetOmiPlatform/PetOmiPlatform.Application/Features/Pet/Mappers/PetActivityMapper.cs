using System.Text.Json;
using System.Text.Json.Serialization;
using PetOmiPlatform.Application.Features.Pet.DTOs.Response;
using PetOmiPlatform.Domain.Common.Enums;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Application.Features.Pet.Mappers;

/// <summary>Shows everything that can happen to a pet as an entry of its timeline.</summary>
public static class PetActivityMapper
{
    private static readonly JsonSerializerOptions MetadataOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
    };

    public static PetActivityResponse ToActivity(this PetMedicalRecordDomain source) => new()
    {
        ActivityId = source.Id,
        PetId = source.PetId,
        ActivityType = PetActivityTypes.MedicalRecord,
        Title = source.Title,
        Description = source.Description,
        OccurredAt = source.RecordDate.ToDateTime(TimeOnly.MinValue),
        CreatedAt = source.CreatedAt,
        SourceId = source.Id,
        Icon = GetMedicalRecordIcon(source.RecordType),
        Color = GetMedicalRecordColor(source.RecordType),
        Metadata = SerializeMetadata(new
        {
            recordType = source.RecordType,
            vetName = source.VetName,
            clinicName = source.ClinicName,
            medicationName = source.MedicationName,
            dosage = source.Dosage,
            startDate = source.StartDate?.ToString("yyyy-MM-dd"),
            endDate = source.EndDate?.ToString("yyyy-MM-dd"),
            attachmentUrl = source.AttachmentUrl
        })
    };

    public static PetActivityResponse ToActivity(this PetWeightLogDomain source) => new()
    {
        ActivityId = source.Id,
        PetId = source.PetId,
        ActivityType = PetActivityTypes.WeightLog,
        Title = $"Ghi nhận cân nặng: {source.WeightKg:F1} kg",
        Description = source.Note,
        OccurredAt = source.MeasuredAt,
        CreatedAt = source.CreatedAt,
        SourceId = source.Id,
        Icon = "scale",
        Color = "#10B981",
        Metadata = SerializeMetadata(new
        {
            weightKg = source.WeightKg,
            source = source.Source,
            note = source.Note
        })
    };

    public static PetActivityResponse ToActivity(this PetPhotoDomain source, DateTime takenAt) => new()
    {
        ActivityId = source.Id,
        PetId = source.PetId,
        ActivityType = PetActivityTypes.Photo,
        Title = source.IsAvatar ? "Cập nhật ảnh đại diện" : "Thêm ảnh mới",
        Description = source.Caption,
        OccurredAt = takenAt,
        CreatedAt = source.CreatedAt,
        SourceId = source.Id,
        Icon = "camera",
        Color = "#8B5CF6",
        Metadata = SerializeMetadata(new
        {
            imageUrl = source.ImageUrl,
            caption = source.Caption,
            isAvatar = source.IsAvatar,
            takenAt = source.TakenAt?.ToString("yyyy-MM-ddTHH:mm:ssZ")
        })
    };

    public static PetActivityResponse ToActivity(this ReminderDomain source, Guid petId) => new()
    {
        ActivityId = source.Id,
        PetId = petId,
        ActivityType = PetActivityTypes.Reminder,
        Title = source.Title,
        Description = source.Message,
        OccurredAt = source.RemindAt,
        CreatedAt = source.CreatedAt,
        SourceId = source.Id,
        Icon = GetReminderIcon(source.ReminderType),
        Color = GetReminderColor(source.ReminderType),
        Metadata = SerializeMetadata(new
        {
            reminderType = source.ReminderType.ToString(),
            status = source.Status.ToString(),
            isEnabled = source.IsEnabled,
            sourceType = source.SourceType.ToString(),
            repeatRule = source.RepeatRule
        })
    };

    public static PetActivityResponse ToActivity(this AppointmentDomain source) => new()
    {
        ActivityId = source.Id,
        PetId = source.PetId,
        ActivityType = PetActivityTypes.Appointment,
        Title = $"Lịch hẹn khám: {source.AppointmentType}",
        Description = source.Notes,
        OccurredAt = source.AppointmentDate.ToDateTime(source.StartTime),
        CreatedAt = source.CreatedAt,
        SourceId = source.Id,
        Icon = "calendar",
        Color = "#3B82F6",
        Metadata = SerializeMetadata(new
        {
            appointmentType = source.AppointmentType.ToString(),
            status = source.Status.ToString(),
            startTime = source.StartTime.ToString("HH:mm"),
            endTime = source.EndTime.ToString("HH:mm"),
            isWalkIn = source.IsWalkIn
        })
    };

    public static PetActivityResponse ToActivity(this MedicalExaminationDomain source) => new()
    {
        ActivityId = source.Id,
        PetId = source.PetId,
        ActivityType = PetActivityTypes.ClinicExamination,
        Title = string.IsNullOrWhiteSpace(source.Diagnosis)
            ? "Clinic visit completed"
            : $"Clinic visit: {source.Diagnosis}",
        Description = source.ExaminationNotes ?? source.TreatmentPlan ?? source.ChiefComplaint,
        OccurredAt = source.CompletedAt ?? source.UpdatedAt ?? source.CreatedAt,
        CreatedAt = source.CreatedAt,
        SourceId = source.Id,
        Icon = "stethoscope",
        Color = "#0EA5E9",
        Metadata = SerializeMetadata(new
        {
            appointmentId = source.AppointmentId,
            vetClinicId = source.VetClinicId,
            chiefComplaint = source.ChiefComplaint,
            weightKg = source.WeightKg,
            temperatureC = source.TemperatureC,
            heartRate = source.HeartRate,
            respiratoryRate = source.RespiratoryRate,
            examinationNotes = source.ExaminationNotes,
            diagnosis = source.Diagnosis,
            treatmentPlan = source.TreatmentPlan,
            status = source.Status.ToString(),
            completedAt = source.CompletedAt?.ToString("yyyy-MM-ddTHH:mm:ssZ")
        })
    };

    public static PetActivityResponse ToActivity(this PetHealthProfileDomain source) => new()
    {
        ActivityId = source.Id,
        PetId = source.PetId,
        ActivityType = PetActivityTypes.HealthProfile,
        Title = "Tạo hồ sơ sức khỏe",
        Description = null,
        OccurredAt = source.CreatedAt,
        CreatedAt = source.CreatedAt,
        SourceId = source.Id,
        Icon = "heart",
        Color = "#EF4444",
        Metadata = SerializeMetadata(new
        {
            allergies = source.Allergies,
            chronicConditions = source.ChronicConditions,
            microchipNumber = source.MicrochipNumber,
            currentWeightKg = source.CurrentWeightKg
        })
    };

    private static string GetMedicalRecordIcon(string recordType)
    {
        return recordType.ToLowerInvariant() switch
        {
            "vaccine" => "syringe",
            "visit" => "stethoscope",
            "medication" => "pill",
            "surgery" => "scissors",
            "allergy" => "alert-triangle",
            "illness" => "thermometer",
            _ => "file-text"
        };
    }

    private static string GetMedicalRecordColor(string recordType)
    {
        return recordType.ToLowerInvariant() switch
        {
            "vaccine" => "#22C55E",
            "visit" => "#3B82F6",
            "medication" => "#F59E0B",
            "surgery" => "#EF4444",
            "allergy" => "#F97316",
            "illness" => "#DC2626",
            _ => "#6B7280"
        };
    }

    private static string GetReminderIcon(ReminderType reminderType)
    {
        return reminderType switch
        {
            ReminderType.Vaccine => "syringe",
            ReminderType.Medication => "pill",
            ReminderType.FollowUp => "repeat",
            ReminderType.Deworming => "bug",
            ReminderType.Grooming => "scissors",
            ReminderType.WeightTracking => "scale",
            ReminderType.Custom => "bell",
            _ => "bell"
        };
    }

    private static string GetReminderColor(ReminderType reminderType)
    {
        return reminderType switch
        {
            ReminderType.Vaccine => "#22C55E",
            ReminderType.Medication => "#F59E0B",
            ReminderType.FollowUp => "#3B82F6",
            ReminderType.Deworming => "#A855F7",
            ReminderType.Grooming => "#EC4899",
            ReminderType.WeightTracking => "#10B981",
            ReminderType.Custom => "#6B7280",
            _ => "#6B7280"
        };
    }

    private static string SerializeMetadata(object data) => JsonSerializer.Serialize(data, MetadataOptions);
}

using PetOmiPlatform.Application.Features.PetHealthShare.DTOs.Response;
using PetOmiPlatform.Domain.Common.Enums;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Application.Features.PetHealthShare.Mappers;

/// <summary>
/// What a clinic sees of a pet. An emergency summary leaves out the history; only the full profile
/// includes notes, treatment plans, instructions and attachments.
/// </summary>
public static class PetHealthOverviewMapper
{
    public static PetHealthOverviewPetResponse ToOverview(this PetDomain pet)
    {
        return new PetHealthOverviewPetResponse
        {
            PetId = pet.Id,
            PublicPetCode = pet.PublicPetCode,
            Name = pet.Name,
            Species = pet.Species,
            Breed = pet.Breed,
            Gender = pet.Gender,
            DateOfBirth = pet.DateOfBirth,
            AgeText = FormatAge(pet.DateOfBirth),
            AvatarUrl = pet.AvatarUrl
        };
    }

    public static PetHealthOverviewProfileResponse ToOverview(this PetHealthProfileDomain profile)
    {
        return new PetHealthOverviewProfileResponse
        {
            CurrentWeightKg = profile.CurrentWeightKg,
            Color = profile.Color,
            IsNeutered = profile.IsNeutered,
            Allergies = profile.Allergies,
            ChronicConditions = profile.ChronicConditions,
            MicrochipNumber = profile.MicrochipNumber,
            UpdatedAt = profile.UpdatedAt ?? profile.CreatedAt
        };
    }

    public static List<PetHealthOverviewAlertResponse> BuildAlerts(
        PetHealthProfileDomain? healthProfile,
        List<PetMedicalRecordDomain> medicalRecords)
    {
        var alerts = new List<PetHealthOverviewAlertResponse>();

        if (!string.IsNullOrWhiteSpace(healthProfile?.Allergies))
        {
            alerts.Add(new PetHealthOverviewAlertResponse
            {
                Type = "Allergy",
                Title = healthProfile.Allergies!,
                Severity = "High"
            });
        }

        if (!string.IsNullOrWhiteSpace(healthProfile?.ChronicConditions))
        {
            alerts.Add(new PetHealthOverviewAlertResponse
            {
                Type = "ChronicCondition",
                Title = healthProfile.ChronicConditions!,
                Severity = "Medium"
            });
        }

        alerts.AddRange(medicalRecords
            .Where(r => r.RecordType.Equals("Allergy", StringComparison.OrdinalIgnoreCase))
            .Select(r => new PetHealthOverviewAlertResponse
            {
                Type = "Allergy",
                Title = r.Title,
                Severity = "High"
            }));

        return alerts;
    }

    public static List<PetHealthOverviewMedicalRecordResponse> ToOverview(
        this IEnumerable<PetMedicalRecordDomain> records,
        PetHealthShareScope scope)
    {
        if (scope == PetHealthShareScope.EmergencySummary)
            return new List<PetHealthOverviewMedicalRecordResponse>();

        var isFull = scope == PetHealthShareScope.FullHealthProfile;

        return records.Select(record => new PetHealthOverviewMedicalRecordResponse
        {
            MedicalRecordId = record.Id,
            RecordType = record.RecordType,
            Title = record.Title,
            Description = record.Description,
            RecordDate = record.RecordDate,
            VetName = record.VetName,
            ClinicName = record.ClinicName,
            MedicationName = record.MedicationName,
            Dosage = record.Dosage,
            StartDate = record.StartDate,
            EndDate = record.EndDate,
            AttachmentUrl = isFull ? record.AttachmentUrl : null,
            CreatedAt = record.CreatedAt
        }).ToList();
    }

    public static List<PetHealthOverviewExaminationResponse> ToOverview(
        this IEnumerable<MedicalExaminationDomain> examinations,
        PetHealthShareScope scope)
    {
        if (scope == PetHealthShareScope.EmergencySummary)
            return new List<PetHealthOverviewExaminationResponse>();

        var isFull = scope == PetHealthShareScope.FullHealthProfile;

        return examinations.Select(exam => new PetHealthOverviewExaminationResponse
        {
            ExaminationId = exam.Id,
            AppointmentId = exam.AppointmentId,
            VetClinicId = exam.VetClinicId,
            ChiefComplaint = exam.ChiefComplaint,
            WeightKg = exam.WeightKg,
            TemperatureC = exam.TemperatureC,
            HeartRate = exam.HeartRate,
            RespiratoryRate = exam.RespiratoryRate,
            ExaminationNotes = isFull ? exam.ExaminationNotes : null,
            Diagnosis = exam.Diagnosis,
            TreatmentPlan = isFull ? exam.TreatmentPlan : null,
            Status = exam.Status.ToString(),
            CreatedAt = exam.CreatedAt,
            CompletedAt = exam.CompletedAt
        }).ToList();
    }

    public static List<PetHealthOverviewPrescriptionResponse> ToOverview(
        this IEnumerable<PrescriptionDomain> prescriptions,
        PetHealthShareScope scope)
    {
        if (scope == PetHealthShareScope.EmergencySummary)
            return new List<PetHealthOverviewPrescriptionResponse>();

        var isFull = scope == PetHealthShareScope.FullHealthProfile;

        return prescriptions.Select(prescription => new PetHealthOverviewPrescriptionResponse
        {
            PrescriptionId = prescription.Id,
            ExaminationId = prescription.ExaminationId,
            MedicationName = prescription.MedicationName,
            Dosage = prescription.Dosage,
            Frequency = prescription.Frequency,
            DurationDays = prescription.DurationDays,
            Instructions = isFull ? prescription.Instructions : null,
            InventoryItemId = prescription.InventoryItemId,
            CreatedAt = prescription.CreatedAt
        }).ToList();
    }

    public static List<PetHealthOverviewAppointmentResponse> ToOverview(
        this IEnumerable<AppointmentDomain> appointments,
        PetHealthShareScope scope)
    {
        if (scope == PetHealthShareScope.EmergencySummary)
            return new List<PetHealthOverviewAppointmentResponse>();

        var isFull = scope == PetHealthShareScope.FullHealthProfile;

        return appointments.Select(appointment => new PetHealthOverviewAppointmentResponse
        {
            AppointmentId = appointment.Id,
            ClinicId = appointment.ClinicId,
            VetClinicId = appointment.VetClinicId,
            ServiceId = appointment.ServiceId,
            AppointmentDate = appointment.AppointmentDate,
            StartTime = appointment.StartTime,
            EndTime = appointment.EndTime,
            AppointmentType = appointment.AppointmentType.ToString(),
            Status = appointment.Status.ToString(),
            Notes = isFull ? appointment.Notes : null,
            IsWalkIn = appointment.IsWalkIn,
            CreatedAt = appointment.CreatedAt
        }).ToList();
    }

    private static string? FormatAge(DateOnly? dateOfBirth)
    {
        if (!dateOfBirth.HasValue)
            return null;

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var totalMonths = (today.Year - dateOfBirth.Value.Year) * 12 + today.Month - dateOfBirth.Value.Month;
        if (today.Day < dateOfBirth.Value.Day)
            totalMonths--;

        if (totalMonths < 0)
            return null;

        if (totalMonths < 12)
            return $"{totalMonths} month{(totalMonths == 1 ? string.Empty : "s")}";

        var years = totalMonths / 12;
        var months = totalMonths % 12;
        return months == 0
            ? $"{years} year{(years == 1 ? string.Empty : "s")}"
            : $"{years} year{(years == 1 ? string.Empty : "s")} {months} month{(months == 1 ? string.Empty : "s")}";
    }
}

using PetOmiPlatform.Application.Features.Pet.DTOs.Response;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Application.Features.Pet.Mappers
{
    public static class PetMedicalRecordResponseMapper
    {
        public static PetMedicalRecordResponse ToResponse(this PetMedicalRecordDomain record)
        {
            return new PetMedicalRecordResponse
            {
                MedicalRecordId = record.Id,
                PetId = record.PetId,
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
                AttachmentUrl = record.AttachmentUrl,
                AttachmentCloudinaryPublicId = record.AttachmentCloudinaryPublicId,
                CreatedAt = record.CreatedAt,
                UpdatedAt = record.UpdatedAt
            };
        }
    }
}

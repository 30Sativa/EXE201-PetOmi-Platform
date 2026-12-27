using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.Pet.Command;
using PetOmiPlatform.Application.Features.Pet.DTOs.Response;
using PetOmiPlatform.Application.Features.Pet.Mappers;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Pet.Handler
{
    public class UpdatePetMedicalRecordCommandHandler : IRequestHandler<UpdatePetMedicalRecordCommand, PetMedicalRecordResponse>
    {
        private readonly IPetRepository _petRepository;
        private readonly IPetMedicalRecordRepository _medicalRecordRepository;
        private readonly ICloudinaryService _cloudinaryService;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IPetAccessService _accessService;

        public UpdatePetMedicalRecordCommandHandler(
            IPetRepository petRepository,
            IPetMedicalRecordRepository medicalRecordRepository,
            ICloudinaryService cloudinaryService,
            IUnitOfWork unitOfWork,
            IPetAccessService accessService)
        {
            _petRepository = petRepository;
            _medicalRecordRepository = medicalRecordRepository;
            _cloudinaryService = cloudinaryService;
            _unitOfWork = unitOfWork;
            _accessService = accessService;
        }

        public async Task<PetMedicalRecordResponse> Handle(UpdatePetMedicalRecordCommand command, CancellationToken cancellationToken)
        {
            var pet = await _petRepository.GetByIdAsync(command.PetId)
                ?? throw new NotFoundException("Không tìm thấy hồ sơ thú cưng.");

            await _accessService.EnsureCanWriteAsync(pet, command.UserId, cancellationToken);

            var medicalRecord = await _medicalRecordRepository.GetByIdAsync(command.MedicalRecordId)
                ?? throw new NotFoundException("Không tìm thấy hồ sơ y tế.");

            if (medicalRecord.PetId != command.PetId)
                throw new NotFoundException("Hồ sơ y tế không thuộc về thú cưng này.");

            string? oldAttachmentPublicId = null;
            bool hasNewAttachment = command.Request.AttachmentUrl != null
                && command.Request.AttachmentUrl != medicalRecord.AttachmentUrl;

            if (hasNewAttachment && !string.IsNullOrWhiteSpace(medicalRecord.AttachmentCloudinaryPublicId))
            {
                oldAttachmentPublicId = medicalRecord.AttachmentCloudinaryPublicId;
            }

            medicalRecord.UpdateInfo(
                recordType: command.Request.RecordType,
                title: command.Request.Title,
                description: command.Request.Description,
                recordDate: command.Request.RecordDate,
                vetName: command.Request.VetName,
                clinicName: command.Request.ClinicName,
                medicationName: command.Request.MedicationName,
                dosage: command.Request.Dosage,
                startDate: command.Request.StartDate,
                endDate: command.Request.EndDate,
                attachmentUrl: command.Request.AttachmentUrl,
                attachmentCloudinaryPublicId: command.Request.AttachmentCloudinaryPublicId
            );

            await _medicalRecordRepository.UpdateAsync(medicalRecord);
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            if (!string.IsNullOrWhiteSpace(oldAttachmentPublicId))
            {
                await _cloudinaryService.DeleteAsync(oldAttachmentPublicId, cancellationToken);
            }

            return medicalRecord.ToResponse();
        }
    }
}

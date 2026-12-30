using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.Pet.DTOs.Response;
using PetOmiPlatform.Application.Features.Pet.Mappers;
using PetOmiPlatform.Application.Features.Pet.Query;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Common.Enums;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Pet.Handler
{
    public class GetPetTimelineQueryHandler : IRequestHandler<GetPetTimelineQuery, PetTimelineResponse>
    {
        private const int MaxVisits = 1000;

        private readonly IPetRepository _petRepository;
        private readonly IPetMedicalRecordRepository _medicalRecordRepository;
        private readonly IPetWeightLogRepository _weightLogRepository;
        private readonly IPetPhotoRepository _photoRepository;
        private readonly IPetHealthProfileRepository _healthProfileRepository;
        private readonly IReminderRepository _reminderRepository;
        private readonly IAppointmentRepository _appointmentRepository;
        private readonly IMedicalExaminationRepository _medicalExaminationRepository;
        private readonly IPetAccessService _accessService;

        public GetPetTimelineQueryHandler(
            IPetRepository petRepository,
            IPetMedicalRecordRepository medicalRecordRepository,
            IPetWeightLogRepository weightLogRepository,
            IPetPhotoRepository photoRepository,
            IPetHealthProfileRepository healthProfileRepository,
            IReminderRepository reminderRepository,
            IAppointmentRepository appointmentRepository,
            IMedicalExaminationRepository medicalExaminationRepository,
            IPetAccessService accessService)
        {
            _petRepository = petRepository;
            _medicalRecordRepository = medicalRecordRepository;
            _weightLogRepository = weightLogRepository;
            _photoRepository = photoRepository;
            _healthProfileRepository = healthProfileRepository;
            _reminderRepository = reminderRepository;
            _appointmentRepository = appointmentRepository;
            _medicalExaminationRepository = medicalExaminationRepository;
            _accessService = accessService;
        }

        public async Task<PetTimelineResponse> Handle(GetPetTimelineQuery query, CancellationToken cancellationToken)
        {
            var pet = await _petRepository.GetByIdAsync(query.PetId)
                ?? throw new NotFoundException("Không tìm thấy hồ sơ thú cưng.");

            await _accessService.EnsureCanReadAsync(pet, query.UserId, cancellationToken);

            var sorted = (await LoadActivitiesAsync(query))
                .Where(activity => activity.OccurredAt >= (query.FromDate ?? DateTime.MinValue)
                    && activity.OccurredAt <= (query.ToDate ?? DateTime.MaxValue))
                .OrderByDescending(activity => activity.OccurredAt)
                .ToList();

            var totalCount = sorted.Count;
            var paged = sorted
                .Skip((query.Page - 1) * query.PageSize)
                .Take(query.PageSize)
                .ToList();

            return new PetTimelineResponse
            {
                Activities = paged,
                TotalCount = totalCount,
                Page = query.Page,
                PageSize = query.PageSize,
                HasNextPage = query.Page * query.PageSize < totalCount
            };
        }

        private async Task<List<PetActivityResponse>> LoadActivitiesAsync(GetPetTimelineQuery query)
        {
            var petId = query.PetId;
            var activities = new List<PetActivityResponse>();

            if (IsWanted(PetActivityTypes.MedicalRecord))
                activities.AddRange((await _medicalRecordRepository.GetByPetIdAsync(petId)).Select(record => record.ToActivity()));

            if (IsWanted(PetActivityTypes.WeightLog))
                activities.AddRange((await _weightLogRepository.GetByPetIdAsync(petId)).Select(log => log.ToActivity()));

            if (IsWanted(PetActivityTypes.Photo))
            {
                activities.AddRange((await _photoRepository.GetByPetIdAsync(petId))
                    .Where(photo => photo.TakenAt.HasValue)
                    .Select(photo => photo.ToActivity(photo.TakenAt!.Value)));
            }

            if (IsWanted(PetActivityTypes.Reminder))
                activities.AddRange((await _reminderRepository.GetByPetIdAsync(petId)).Select(reminder => reminder.ToActivity(petId)));

            if (IsWanted(PetActivityTypes.Appointment))
                activities.AddRange((await _appointmentRepository.GetByPetIdAsync(petId, 1, MaxVisits)).Select(appointment => appointment.ToActivity()));

            if (IsWanted(PetActivityTypes.ClinicExamination))
            {
                activities.AddRange((await _medicalExaminationRepository.GetByPetIdAsync(petId, 1, MaxVisits))
                    .Where(examination => examination.Status == ExaminationStatus.Completed)
                    .Select(examination => examination.ToActivity()));
            }

            if (IsWanted(PetActivityTypes.HealthProfile)
                && await _healthProfileRepository.GetByPetIdAsync(petId) is { } profile)
            {
                activities.Add(profile.ToActivity());
            }

            return activities;

            bool IsWanted(string activityType) =>
                string.IsNullOrEmpty(query.ActivityType)
                || query.ActivityType.Equals(activityType, StringComparison.OrdinalIgnoreCase);
        }
    }
}

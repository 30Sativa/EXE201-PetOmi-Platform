using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.Clinic.Authorization;
using PetOmiPlatform.Application.Features.PetHealthShare.DTOs.Response;
using PetOmiPlatform.Application.Features.PetHealthShare.Mappers;
using PetOmiPlatform.Application.Features.PetHealthShare.Query;
using PetOmiPlatform.Domain.Common.Enums;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.PetHealthShare.Handler
{
    public class GetClinicPetHealthOverviewQueryHandler
        : IRequestHandler<GetClinicPetHealthOverviewQuery, PetHealthOverviewResponse>
    {
        private readonly IClinicRepository _clinicRepository;
        private readonly IVetClinicRepository _vetClinicRepository;
        private readonly IPetRepository _petRepository;
        private readonly IUserRepository _userRepository;
        private readonly IUserProfileRepository _userProfileRepository;
        private readonly IPetHealthProfileRepository _healthProfileRepository;
        private readonly IPetMedicalRecordRepository _medicalRecordRepository;
        private readonly IAppointmentRepository _appointmentRepository;
        private readonly IMedicalExaminationRepository _examinationRepository;
        private readonly IPrescriptionRepository _prescriptionRepository;
        private readonly IPetHealthShareTokenRepository _shareTokenRepository;

        public GetClinicPetHealthOverviewQueryHandler(
            IClinicRepository clinicRepository,
            IVetClinicRepository vetClinicRepository,
            IPetRepository petRepository,
            IUserRepository userRepository,
            IUserProfileRepository userProfileRepository,
            IPetHealthProfileRepository healthProfileRepository,
            IPetMedicalRecordRepository medicalRecordRepository,
            IAppointmentRepository appointmentRepository,
            IMedicalExaminationRepository examinationRepository,
            IPrescriptionRepository prescriptionRepository,
            IPetHealthShareTokenRepository shareTokenRepository)
        {
            _clinicRepository = clinicRepository;
            _vetClinicRepository = vetClinicRepository;
            _petRepository = petRepository;
            _userRepository = userRepository;
            _userProfileRepository = userProfileRepository;
            _healthProfileRepository = healthProfileRepository;
            _medicalRecordRepository = medicalRecordRepository;
            _appointmentRepository = appointmentRepository;
            _examinationRepository = examinationRepository;
            _prescriptionRepository = prescriptionRepository;
            _shareTokenRepository = shareTokenRepository;
        }

        public async Task<PetHealthOverviewResponse> Handle(
            GetClinicPetHealthOverviewQuery query,
            CancellationToken cancellationToken)
        {
            var clinic = await _clinicRepository.GetByIdAsync(query.ClinicId)
                ?? throw new NotFoundException("Clinic", query.ClinicId);
            clinic.EnsureApproved();

            var staff = await _vetClinicRepository.GetByUserIdAndClinicIdAsync(
                query.RequestUserId,
                query.ClinicId);
            ClinicRoleGuard.RequireActiveStaff(staff);

            var pet = await _petRepository.GetByIdAsync(query.PetId)
                ?? throw new NotFoundException("Không tìm thấy hồ sơ thú cưng.");
            pet.EnsureActive();

            var appointments = (await _appointmentRepository.GetByPetIdAsync(query.PetId, 1, 1000)).ToList();
            var clinicAppointments = appointments.Where(appointment => appointment.ClinicId == query.ClinicId).ToList();
            var shareToken = await FindShareTokenAsync(query);
            if (shareToken == null && clinicAppointments.Count == 0)
                throw new ForbiddenException("Hồ sơ sức khỏe yêu cầu HealthShareCode hoặc lịch hẹn hợp lệ với phòng khám.");

            var scope = shareToken?.Scope ?? PetHealthShareScope.ClinicVisit;
            var healthProfile = await _healthProfileRepository.GetByPetIdAsync(query.PetId);
            var medicalRecords = await _medicalRecordRepository.GetByPetIdAsync(query.PetId);
            var examinations = (await _examinationRepository.GetByPetIdAsync(query.PetId, 1, 100)).ToList();
            var prescriptions = await _prescriptionRepository.GetByExaminationIdsAsync(
                examinations.Select(examination => examination.Id).ToList());

            return new PetHealthOverviewResponse
            {
                Pet = pet.ToOverview(),
                Owner = await BuildOwnerAsync(pet.OwnerUserId, scope),
                HealthProfile = healthProfile?.ToOverview(),
                Alerts = PetHealthOverviewMapper.BuildAlerts(healthProfile, medicalRecords),
                MedicalRecords = medicalRecords.ToOverview(scope),
                Examinations = examinations.ToOverview(scope),
                Prescriptions = prescriptions.ToOverview(scope),
                Appointments = (scope == PetHealthShareScope.FullHealthProfile ? appointments : clinicAppointments).ToOverview(scope),
                Access = new PetHealthOverviewAccessResponse
                {
                    Source = shareToken == null ? "ClinicRelationship" : "HealthShareCode",
                    Scope = scope.ToString(),
                    ExpiresAt = shareToken?.ExpiresAt
                }
            };
        }

        /// <summary>The share the request refers to, or null when it relies on the clinic having treated the pet.</summary>
        private async Task<PetHealthShareTokenDomain?> FindShareTokenAsync(GetClinicPetHealthOverviewQuery query)
        {
            if (string.IsNullOrWhiteSpace(query.ShareCode))
                return null;

            var shareToken = await _shareTokenRepository.GetByDisplayCodeAsync(query.ShareCode.Trim().ToUpperInvariant())
                ?? throw new NotFoundException("Mã chia sẻ hồ sơ sức khỏe không tồn tại hoặc đã bị thu hồi.");

            if (shareToken.PetId != query.PetId)
                throw new ForbiddenException("Mã chia sẻ không thuộc hồ sơ thú cưng này.");

            if (!shareToken.CanBeViewedByClinic(query.ClinicId, DateTime.UtcNow))
                throw new ForbiddenException("Mã chia sẻ hồ sơ sức khỏe không hợp lệ cho phòng khám này.");

            return shareToken;
        }

        private async Task<PetHealthOverviewOwnerResponse?> BuildOwnerAsync(
            Guid ownerUserId,
            PetHealthShareScope scope)
        {
            if (scope == PetHealthShareScope.EmergencySummary)
                return null;

            var user = await _userRepository.GetByIdAsync(ownerUserId);
            var profile = await _userProfileRepository.GetByUserIdAsync(ownerUserId);

            return new PetHealthOverviewOwnerResponse
            {
                OwnerUserId = ownerUserId,
                FullName = profile?.FullName,
                Phone = profile?.Phone,
                Email = user?.Email.Value
            };
        }
    }
}

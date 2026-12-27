using MediatR;
using PetOmiPlatform.Application.Features.Appointment.DTOs.Response;
using PetOmiPlatform.Application.Features.Appointment.Query;
using PetOmiPlatform.Application.Features.Appointment.Services;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Appointment.Handler
{
    public class GetAvailableSlotsQueryHandler
        : IRequestHandler<GetAvailableSlotsQuery, List<AvailableSlotResponse>>
    {
        private readonly IDoctorScheduleRepository _scheduleRepository;
        private readonly IAppointmentRepository _appointmentRepository;
        private readonly AppointmentScheduling _scheduling;
        private readonly IClinicRepository _clinicRepository;
        private readonly IVetClinicRepository _vetClinicRepository;

        public GetAvailableSlotsQueryHandler(
            IDoctorScheduleRepository scheduleRepository,
            IAppointmentRepository appointmentRepository,
            AppointmentScheduling scheduling,
            IClinicRepository clinicRepository,
            IVetClinicRepository vetClinicRepository)
        {
            _scheduleRepository = scheduleRepository;
            _appointmentRepository = appointmentRepository;
            _scheduling = scheduling;
            _clinicRepository = clinicRepository;
            _vetClinicRepository = vetClinicRepository;
        }

        public async Task<List<AvailableSlotResponse>> Handle(
            GetAvailableSlotsQuery request, CancellationToken cancellationToken)
        {
            var service = await _scheduling.GetBookableServiceAsync(request.ClinicId, request.ServiceId);
            var durationMins = service?.DurationMins ?? AppointmentScheduling.DefaultDurationMins;

            if (request.VetClinicId.HasValue)
                await _scheduling.GetActiveDoctorAsync(request.ClinicId, request.VetClinicId.Value);

            int bufferMins = await _clinicRepository.GetBufferMinsAsync(request.ClinicId);
            int totalSlotMins = durationMins + bufferMins;

            var dayOfWeek = (int)request.Date.DayOfWeek;

            var schedules = await _scheduleRepository.GetByClinicAndDayWithDoctorAsync(
                request.ClinicId, dayOfWeek, request.VetClinicId);

            if (!schedules.Any())
                return new List<AvailableSlotResponse>();

            var result = new List<AvailableSlotResponse>();

            foreach (var schedule in schedules)
            {
                var allVetClinicIds = await _vetClinicRepository.GetAllVetClinicIdsAsync(schedule.VetProfileId);
                var current = schedule.StartTime;
                while (current.AddMinutes(totalSlotMins) <= schedule.EndTime)
                {
                    var slotEnd = current.AddMinutes(totalSlotMins);
                    var conflictEnd = current.AddMinutes(durationMins);

                    bool hasConflict = await _appointmentRepository.HasDoctorConflictAcrossClinicsAsync(
                        allVetClinicIds, request.Date, current, conflictEnd);

                    result.Add(new AvailableSlotResponse
                    {
                        VetClinicId = schedule.VetClinicId,
                        DoctorName = schedule.DoctorName,
                        StartTime = current,
                        EndTime = slotEnd,
                        IsAvailable = !hasConflict
                    });

                    current = slotEnd;
                }
            }

            return result
                .OrderBy(r => r.StartTime)
                .ThenBy(r => r.DoctorName)
                .ToList();
        }
    }
}

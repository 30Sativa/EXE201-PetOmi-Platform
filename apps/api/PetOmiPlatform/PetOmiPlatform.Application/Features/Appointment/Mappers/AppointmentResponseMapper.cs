using PetOmiPlatform.Application.Features.Appointment.DTOs.Response;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Application.Features.Appointment.Mappers
{
    public static class AppointmentResponseMapper
    {
        public static AppointmentResponse ToResponse(this AppointmentDomain appointment)
        {
            return new AppointmentResponse
            {
                AppointmentId = appointment.Id,
                ClinicId = appointment.ClinicId,
                VetClinicId = appointment.VetClinicId,
                ServiceId = appointment.ServiceId,
                PetId = appointment.PetId,
                BookedByUserId = appointment.BookedByUserId,
                AppointmentDate = appointment.AppointmentDate,
                StartTime = appointment.StartTime,
                EndTime = appointment.EndTime,
                AppointmentType = appointment.AppointmentType.ToString(),
                Status = appointment.Status.ToString(),
                Notes = appointment.Notes,
                CancellationReason = appointment.CancellationReason,
                IsWalkIn = appointment.IsWalkIn,
                IsLateCancellation = appointment.IsLateCancellation,
                ConfirmedAt = appointment.ConfirmedAt,
                CancelledAt = appointment.CancelledAt,
                CreatedAt = appointment.CreatedAt
            };
        }

        public static AppointmentListItemResponse ToListItem(this AppointmentDomain appointment)
        {
            return new AppointmentListItemResponse
            {
                AppointmentId = appointment.Id,
                ClinicId = appointment.ClinicId,
                ServiceId = appointment.ServiceId,
                PetId = appointment.PetId,
                VetClinicId = appointment.VetClinicId,
                AppointmentDate = appointment.AppointmentDate,
                StartTime = appointment.StartTime,
                EndTime = appointment.EndTime,
                AppointmentType = appointment.AppointmentType.ToString(),
                Status = appointment.Status.ToString(),
                IsWalkIn = appointment.IsWalkIn,
                CreatedAt = appointment.CreatedAt
            };
        }
    }
}

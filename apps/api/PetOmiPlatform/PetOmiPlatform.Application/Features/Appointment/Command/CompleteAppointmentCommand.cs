using MediatR;
using PetOmiPlatform.Application.Common.Interfaces;
using PetOmiPlatform.Application.Features.Appointment.DTOs.Response;

namespace PetOmiPlatform.Application.Features.Appointment.Command
{
    public record CompleteAppointmentCommand(
        Guid AppointmentId,
        Guid StaffUserId
    ) : IRequest<AppointmentResponse>, IAuditableCommand
    {
        public Guid? UserId => StaffUserId;
        public string Action => "CompleteAppointment";
        public string Category => "Appointment";
    }
}

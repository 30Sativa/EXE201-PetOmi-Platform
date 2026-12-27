using MediatR;
using PetOmiPlatform.Application.Common.Interfaces;
using PetOmiPlatform.Application.Features.Appointment.DTOs.Request;
using PetOmiPlatform.Application.Features.Appointment.DTOs.Response;

namespace PetOmiPlatform.Application.Features.Appointment.Command
{
    public record CancelAppointmentCommand(
        Guid AppointmentId,
        Guid UserId_Cancel,
        CancelAppointmentRequest Request
    ) : IRequest<AppointmentResponse>, IAuditableCommand
    {
        public Guid? UserId => UserId_Cancel;
        public string Action => "CancelAppointment";
        public string Category => "Appointment";
    }
}

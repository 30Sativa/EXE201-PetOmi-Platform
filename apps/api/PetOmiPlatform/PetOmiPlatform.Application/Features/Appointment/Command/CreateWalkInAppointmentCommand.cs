using MediatR;
using PetOmiPlatform.Application.Common.Interfaces;
using PetOmiPlatform.Application.Features.Appointment.DTOs.Request;
using PetOmiPlatform.Application.Features.Appointment.DTOs.Response;

namespace PetOmiPlatform.Application.Features.Appointment.Command
{
    public record CreateWalkInAppointmentCommand(
        Guid StaffUserId,
        CreateWalkInRequest Request
    ) : IRequest<AppointmentResponse>, IAuditableCommand
    {
        public Guid? UserId => StaffUserId;
        public string Action => "CreateWalkIn";
        public string Category => "Appointment";
    }
}

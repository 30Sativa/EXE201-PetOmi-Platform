using MediatR;
using PetOmiPlatform.Application.Common.Interfaces;
using PetOmiPlatform.Application.Features.Appointment.DTOs.Response;

namespace PetOmiPlatform.Application.Features.Appointment.Command
{
    public record CheckInCommand(
        Guid AppointmentId,
        Guid ClinicId,
        Guid StaffUserId
    ) : IRequest<CheckInResponse>, IAuditableCommand
    {
        public Guid? UserId => StaffUserId;
        public string Action => "CheckIn";
        public string Category => "Appointment";
    }
}

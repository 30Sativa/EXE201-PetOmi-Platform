using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PetOmiPlatform.API.Common;
using PetOmiPlatform.Application.Common.Models;
using PetOmiPlatform.Application.Features.Appointment.Command;
using PetOmiPlatform.Application.Features.Appointment.DTOs.Response;

namespace PetOmiPlatform.API.Controllers
{
    /// <summary>
    /// API check-in lịch hẹn tại quầy tiếp đón.
    /// </summary>
    [Route("api/appointments")]
    [ApiController]
    [Authorize] // Staff/Clinic/Vet
    public class CheckInController : BaseController
    {
        public CheckInController(IMediator mediator) : base(mediator) { }

        /// <summary>Đánh dấu owner/pet đã đến phòng khám cho lịch hẹn.</summary>
        [HttpPost("{id:guid}/checkin")]
        public async Task<IActionResult> CheckIn(Guid id, [FromQuery] Guid clinicId)
        {
            var command = new CheckInCommand(AppointmentId: id, ClinicId: clinicId, StaffUserId: CurrentUserId);
            var result = await Mediator.Send(command);
            return Ok(BaseResponse<CheckInResponse>.Ok(result, "Check-in thành công."));
        }
    }
}

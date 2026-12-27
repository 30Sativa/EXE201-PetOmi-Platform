using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PetOmiPlatform.API.Common;
using PetOmiPlatform.Application.Common.Models;
using PetOmiPlatform.Application.Features.Clinic.Command;
using PetOmiPlatform.Application.Features.Clinic.DTOs.Request;
using PetOmiPlatform.Application.Features.Clinic.DTOs.Response;

namespace PetOmiPlatform.API.Controllers
{
    /// <summary>
    /// Quản lý lịch làm việc tuần của bác sĩ trong phòng khám.
    /// ClinicOwner thiết lập ca làm việc cho từng VetClinic (bác sĩ tại PK cụ thể).
    /// </summary>
    [Route("api/clinic/{clinicId:guid}/staff/{vetClinicId:guid}/schedule")]
    [ApiController]
    [Authorize]
    public class DoctorScheduleController : BaseController
    {
        public DoctorScheduleController(IMediator mediator) : base(mediator) { }

        /// <summary>Thêm ca làm việc mới cho bác sĩ (VetClinic) trong tuần.</summary>
        [HttpPost]
        public async Task<IActionResult> SetSchedule(
            Guid clinicId, Guid vetClinicId,
            [FromBody] SetDoctorScheduleRequest request)
        {
            var result = await Mediator.Send(new SetDoctorScheduleCommand(CurrentUserId, clinicId, vetClinicId, request));
            return Ok(BaseResponse<DoctorScheduleResponse>.Ok(result, "Thêm ca làm việc thành công."));
        }

        /// <summary>Xóa (deactivate) ca làm việc.</summary>
        [HttpDelete("{scheduleId:guid}")]
        public async Task<IActionResult> DeleteSchedule(
            Guid clinicId, Guid vetClinicId, Guid scheduleId)
        {
            await Mediator.Send(new DeleteDoctorScheduleCommand(CurrentUserId, clinicId, scheduleId));
            return Ok(BaseResponse<object>.Ok(null, "Đã xóa ca làm việc."));
        }
    }
}

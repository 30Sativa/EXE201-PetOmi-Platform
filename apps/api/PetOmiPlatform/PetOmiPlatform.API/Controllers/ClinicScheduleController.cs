using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PetOmiPlatform.API.Common;
using PetOmiPlatform.Application.Common.Models;
using PetOmiPlatform.Application.Features.Clinic.DTOs.Response;
using PetOmiPlatform.Application.Features.Clinic.Query;

namespace PetOmiPlatform.API.Controllers
{
    /// <summary>Lấy lịch làm việc của toàn bộ bác sĩ trong clinic — không cần auth (public).</summary>
    [Route("api/clinic/{clinicId:guid}/schedule")]
    [ApiController]
    public class ClinicScheduleController : BaseController
    {
        public ClinicScheduleController(IMediator mediator) : base(mediator) { }

        /// <summary>Lấy lịch tuần của tất cả bác sĩ trong clinic — dùng để hiển thị cho người đặt lịch.</summary>
        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetSchedules(Guid clinicId)
        {
            var result = await Mediator.Send(new GetDoctorSchedulesQuery(clinicId));
            return Ok(BaseResponse<IEnumerable<DoctorScheduleResponse>>.Ok(result));
        }
    }
}

using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PetOmiPlatform.API.Common;
using PetOmiPlatform.Application.Common.Models;
using PetOmiPlatform.Application.Features.Vet.Command;
using PetOmiPlatform.Application.Features.Vet.DTOs.Request;
using PetOmiPlatform.Application.Features.Vet.DTOs.Response;

namespace PetOmiPlatform.API.Controllers
{
    [Route("api/vet")]
    [ApiController]
    [Authorize]
    public class VetController : BaseController
    {
        public VetController(IMediator mediator) : base(mediator)
        {
        }
        /// <summary>
        /// Tạo hồ sơ bác sĩ thú y cho user đang đăng nhập. Mỗi user chỉ có một VetProfile.
        /// </summary>
        [HttpPost("profile")]

        public async Task<IActionResult> CreateVetProfile([FromBody] CreateVetProfileRequest request)
        {
            var result = await Mediator.Send(new CreateVetProfileCommand(CurrentUserId, request));
            return Ok(BaseResponse<CreateVetProfileResponse>.Ok(result));
        }  
    }
}

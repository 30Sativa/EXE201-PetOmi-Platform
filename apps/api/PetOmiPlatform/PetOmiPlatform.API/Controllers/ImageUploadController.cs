using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PetOmiPlatform.API.Common;
using PetOmiPlatform.API.Common.Images;
using PetOmiPlatform.API.Common.Validators;
using PetOmiPlatform.API.Models;
using PetOmiPlatform.Application.Common.Models;
using PetOmiPlatform.Application.Interfaces;

namespace PetOmiPlatform.API.Controllers
{
    [Route("api/images")]
    [ApiController]
    [Authorize]
    public class ImageUploadController : BaseController
    {
        private readonly ICloudinaryService _cloudinaryService;
        private readonly CloudinaryUploadValidator _validator;
        private readonly ILogger<ImageUploadController> _logger;

        public ImageUploadController(
            IMediator mediator,
            ICloudinaryService cloudinaryService,
            ILogger<ImageUploadController> logger)
            : base(mediator)
        {
            _cloudinaryService = cloudinaryService;
            _validator = new CloudinaryUploadValidator();
            _logger = logger;
        }

        [HttpPost]
        [Consumes("multipart/form-data")]
        [ProducesResponseType(typeof(BaseResponse<CloudinaryUploadResult>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(BaseResponse<object>), StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> UploadImage(
            [FromForm] UploadImageRequest request,
            CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(request.ImageType))
            {
                return BadRequest(BaseResponse<object>.Fail("ImageType la bat buoc."));
            }

            var (isValid, error) = _validator.Validate(request.File, request.ImageType);
            if (!isValid)
            {
                return BadRequest(BaseResponse<object>.Fail(error!));
            }

            var kind = ImageKind.Find(request.ImageType);
            if (kind == null)
            {
                return BadRequest(BaseResponse<object>.Fail(
                    $"ImageType không hợp lệ. Các loại được hỗ trợ: {string.Join(", ", ImageKind.All.Select(supported => supported.Name))}"));
            }

            var folder = kind.FolderFor(request.ResourceId, CurrentUserId);
            if (folder == null)
            {
                return BadRequest(BaseResponse<object>.Fail($"Voi imageType '{request.ImageType}', resourceId ({kind.ResourceName}) la bat buoc."));
            }

            var publicId = $"{Guid.NewGuid()}";
            var fileName = $"{publicId}{Path.GetExtension(request.File.FileName)}";
            var isRawFile = request.File.ContentType.Equals("application/pdf", StringComparison.OrdinalIgnoreCase);

            await using var stream = request.File.OpenReadStream();
            var result = await _cloudinaryService.UploadAsync(
                stream,
                fileName,
                new CloudinaryUploadOptions
                {
                    Folder = folder,
                    PublicId = publicId,
                    IsRawFile = isRawFile
                },
                cancellationToken);

            _logger.LogInformation(
                "File uploaded: Type={ImageType}, PublicId={PublicId}, Size={Size}",
                request.ImageType, result.PublicId, result.FileSizeBytes);

            return Ok(BaseResponse<CloudinaryUploadResult>.Ok(result, "Upload file thành công."));
        }

        [HttpDelete]
        [ProducesResponseType(typeof(BaseResponse<object>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(BaseResponse<object>), StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> DeleteImage(
            [FromQuery] string publicId,
            CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(publicId))
            {
                return BadRequest(BaseResponse<object>.Fail("publicId la bat buoc."));
            }

            await _cloudinaryService.DeleteAsync(publicId, cancellationToken);
            return Ok(BaseResponse<object>.Ok(null, "Xóa file thành công."));
        }
    }
}

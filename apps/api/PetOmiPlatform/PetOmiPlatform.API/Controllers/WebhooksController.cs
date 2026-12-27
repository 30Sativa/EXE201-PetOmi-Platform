using System.Text;
using System.Text.Json;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PetOmiPlatform.API.Common.Authorization;
using PetOmiPlatform.Application.Features.ChatSubscription.Command;
using PetOmiPlatform.Application.Features.Invoice.DTOs.Request;

namespace PetOmiPlatform.API.Controllers
{
    /// <summary>
    /// Webhook endpoints cho các provider thanh toán/ngoài hệ thống.
    /// </summary>
    [Route("api/webhooks")]
    [ApiController]
    [AllowAnonymous]
    public class WebhooksController : ControllerBase
    {
        private static readonly JsonSerializerOptions PayloadOptions = new() { PropertyNameCaseInsensitive = true };

        private readonly IMediator _mediator;
        private readonly SePayWebhookVerifier _verifier;

        public WebhooksController(IMediator mediator, SePayWebhookVerifier verifier)
        {
            _mediator = mediator;
            _verifier = verifier;
        }

        /// <summary>Webhook SePay thông báo tiền chuyển vào tài khoản của nền tảng.</summary>
        /// <remarks>
        /// Backend xác thực API key/HMAC (nếu bật) và kích hoạt Premium nếu giao dịch khớp với một yêu cầu thanh toán.
        /// Hóa đơn của phòng khám hiện không được xử lý qua webhook này.
        /// </remarks>
        [HttpPost("sepay")]
        public async Task<IActionResult> ReceiveSePayWebhook()
        {
            string rawPayload;
            using (var reader = new StreamReader(Request.Body, Encoding.UTF8))
            {
                rawPayload = await reader.ReadToEndAsync();
            }

            if (string.IsNullOrWhiteSpace(rawPayload))
            {
                return BadRequest(new { success = false });
            }

            if (!_verifier.IsGenuine(Request.Headers, rawPayload))
            {
                return Unauthorized(new { success = false });
            }

            var webhookRequest = JsonSerializer.Deserialize<SePayWebhookRequest>(rawPayload, PayloadOptions);

            if (webhookRequest == null)
            {
                return BadRequest(new { success = false });
            }

            await _mediator.Send(
                new HandleChatSubscriptionSePayPaymentCommand(webhookRequest, rawPayload));

            return Ok(new { success = true });
        }
    }
}

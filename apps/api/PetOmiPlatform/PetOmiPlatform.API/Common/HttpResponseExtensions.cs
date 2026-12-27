using System.Text.Encodings.Web;
using System.Text.Json;
using PetOmiPlatform.Application.Common.Models;

namespace PetOmiPlatform.API.Common;

public static class HttpResponseExtensions
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping
    };

    /// <summary>Writes a failure from outside a controller, in the shape the controllers use.</summary>
    public static Task WriteFailureAsync(
        this HttpResponse response,
        int statusCode,
        List<string> errors,
        CancellationToken cancellationToken = default)
    {
        response.StatusCode = statusCode;
        response.ContentType = "application/json";
        return response.WriteAsync(
            JsonSerializer.Serialize(BaseResponse<object>.Fail(errors, statusCode), JsonOptions),
            cancellationToken);
    }
}

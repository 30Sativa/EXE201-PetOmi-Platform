using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace PetOmiPlatform.IntegrationTests.Infrastructure;

/// <summary>
/// Calls the API and writes every request and response to a transcript in which generated values
/// (ids, times, tokens, codes) are replaced by stable placeholders.
/// </summary>
public sealed partial class ApiRecorder(HttpClient client, int number)
{
    private static readonly JsonSerializerOptions Indented = new()
    {
        WriteIndented = true,
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping
    };

    /// <summary>
    /// Many columns are DATETIME, which is accurate to about 3 ms. Rows created closer together than that
    /// have no defined order, so every call waits until the previous one is safely in the past.
    /// </summary>
    private static readonly TimeSpan ClockTick = TimeSpan.FromMilliseconds(10);

    private readonly StringBuilder _transcript = new();
    private readonly Dictionary<string, string> _placeholders = new(StringComparer.OrdinalIgnoreCase);
    private int _requestCount;

    public string Transcript => _transcript.ToString();

    public Task<JsonNode?> GetAsync(string path, string? token = null) =>
        SendAsync(HttpMethod.Get, path, null, token);

    public Task<JsonNode?> PostAsync(string path, object? body = null, string? token = null) =>
        SendAsync(HttpMethod.Post, path, body, token);

    public Task<JsonNode?> PutAsync(string path, object body, string? token = null) =>
        SendAsync(HttpMethod.Put, path, body, token);

    public Task<JsonNode?> PatchAsync(string path, object body, string? token = null) =>
        SendAsync(HttpMethod.Patch, path, body, token);

    public Task<JsonNode?> DeleteAsync(string path, string? token = null) =>
        SendAsync(HttpMethod.Delete, path, null, token);

    public async Task<JsonNode?> SendAsync(
        HttpMethod method,
        string path,
        object? body = null,
        string? token = null,
        params (string Name, string Value)[] headers)
    {
        await Task.Delay(ClockTick);

        using var request = new HttpRequestMessage(method, path);
        if (body != null)
            request.Content = body as HttpContent ?? JsonContent.Create(body, body.GetType());
        if (token != null)
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        foreach (var (name, value) in headers)
            request.Headers.TryAddWithoutValidation(name, value);

        // The authentication endpoints are rate limited by address; give every call its own.
        _requestCount++;
        request.Headers.TryAddWithoutValidation(
            "X-Forwarded-For",
            $"10.{number}.{_requestCount / 250}.{_requestCount % 250 + 1}");

        using var response = await client.SendAsync(request);
        var content = await response.Content.ReadAsStringAsync();

        _transcript.AppendLine($"### {method} {Scrub(path)}");
        _transcript.AppendLine($"{(int)response.StatusCode}");

        var json = TryParse(content);
        if (json != null)
        {
            var scrubbed = json.DeepClone();
            SortUnorderedLists(scrubbed);
            ScrubNode(scrubbed, null);
            _transcript.AppendLine(scrubbed.ToJsonString(Indented));
        }
        else if (content.Length > 0)
        {
            _transcript.AppendLine($"<{response.Content.Headers.ContentType?.MediaType ?? "no content type"}>");
        }

        _transcript.AppendLine();
        return json;
    }

    /// <summary>Records something that is not an HTTP call, such as a command that no route reaches.</summary>
    public async Task<JsonNode?> RecordAsync<T>(string name, Func<Task<T>> action)
    {
        await Task.Delay(ClockTick);

        _transcript.AppendLine($"### {name}");
        JsonNode? result;
        try
        {
            result = JsonSerializer.SerializeToNode(await action(), JsonSerializerOptions.Web);
        }
        catch (Exception exception)
        {
            _transcript.AppendLine($"{exception.GetType().Name}: {Scrub(exception.Message)}").AppendLine();
            return null;
        }

        var scrubbed = result?.DeepClone();
        ScrubNode(scrubbed, null);
        _transcript.AppendLine(scrubbed?.ToJsonString(Indented) ?? "null").AppendLine();
        return result;
    }

    public void Note(string text) => _transcript.AppendLine($"# {Scrub(text)}").AppendLine();

    private static JsonNode? TryParse(string content)
    {
        try
        {
            return string.IsNullOrWhiteSpace(content) ? null : JsonNode.Parse(content);
        }
        catch (JsonException)
        {
            return null;
        }
    }

    /// <summary>
    /// Invoice items and clinic doctors come back in no particular order; put them in a fixed one.
    /// </summary>
    private static void SortUnorderedLists(JsonNode? node)
    {
        if (node is JsonObject obj)
        {
            foreach (var (name, child) in obj.ToList())
            {
                SortUnorderedLists(child);
                if (child is JsonArray array && SortProperty(array) is { } property)
                    obj[name] = Sorted(array, property);
            }
        }
        else if (node is JsonArray array)
        {
            foreach (var item in array)
                SortUnorderedLists(item);
        }
    }

    private static string? SortProperty(JsonArray array) => array.FirstOrDefault() switch
    {
        JsonObject item when item.ContainsKey("itemType") => "description",
        JsonObject item when item.ContainsKey("vetProfileId") && item.ContainsKey("fullName") => "fullName",
        _ => null
    };

    private static JsonArray Sorted(JsonArray array, string property) => new(array
        .Select(item => item!.DeepClone())
        .OrderBy(item => item[property]?.ToString(), StringComparer.Ordinal)
        .ToArray());

    private void ScrubNode(JsonNode? node, string? propertyName)
    {
        switch (node)
        {
            case JsonObject obj:
                foreach (var (name, child) in obj.ToList())
                {
                    if (child is JsonValue value && value.TryGetValue<string>(out var text))
                        obj[name] = ScrubValue(name, text);
                    else if (name == "pendingMinutes")
                        obj[name] = "<minutes>";
                    else
                        ScrubNode(child, name);
                }
                break;
            case JsonArray array:
                for (var index = 0; index < array.Count; index++)
                {
                    if (array[index] is JsonValue value && value.TryGetValue<string>(out var text))
                        array[index] = ScrubValue(propertyName, text);
                    else
                        ScrubNode(array[index], propertyName);
                }
                break;
        }
    }

    private string ScrubValue(string? propertyName, string value)
    {
        if (propertyName is "accessToken" or "refreshToken" or "referralCode" or "traceId" && value.Length > 0)
            return $"<{propertyName}>";
        return Scrub(value);
    }

    private string Scrub(string text)
    {
        text = TokenPattern().Replace(text, "token=<token>");
        text = GuidPattern().Replace(text, match => Placeholder("id", match.Value));
        text = CodePattern().Replace(text, match => Placeholder("code", match.Value));
        text = DateTimePattern().Replace(text, match => match.Value.EndsWith('Z') ? "<utc>" : "<datetime>");
        text = DatePattern().Replace(text, "<date>");
        return text;
    }

    private string Placeholder(string kind, string value)
    {
        if (!_placeholders.TryGetValue(value, out var placeholder))
        {
            placeholder = $"<{kind}{_placeholders.Count + 1}>";
            _placeholders.Add(value, placeholder);
        }

        return placeholder;
    }

    [GeneratedRegex(@"\btoken=(?!unknown)[^\s&""]+")]
    private static partial Regex TokenPattern();

    [GeneratedRegex(@"\b(guest|emergency)\+[^@\s""]+@guest\.petomi\.local\b|[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}|\b[0-9a-f]{32}\b")]
    private static partial Regex GuidPattern();

    [GeneratedRegex(@"\b(PO|HLT)-[2-9A-Z]{3}-[2-9A-Z]{3}\b|\bPOM\d{8}\b|\b(INV|ORD)-?[0-9A-Z-]{6,}\b")]
    private static partial Regex CodePattern();

    [GeneratedRegex(@"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?")]
    private static partial Regex DateTimePattern();

    [GeneratedRegex(@"\b\d{4}-\d{2}-\d{2}\b")]
    private static partial Regex DatePattern();
}

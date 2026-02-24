using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace PersonalDashboard.API.Services.Whoop;

public class WhoopService(IConfiguration config, IHttpClientFactory httpClientFactory)
{
    private const string BaseUrl = "https://api.prod.whoop.com/developer/v1";
    private const string AuthUrl = "https://api.prod.whoop.com/oauth/oauth2";

    private string ClientId => config["Whoop:ClientId"] ?? throw new InvalidOperationException("Whoop:ClientId not configured");
    private string ClientSecret => config["Whoop:ClientSecret"] ?? throw new InvalidOperationException("Whoop:ClientSecret not configured");
    private string RedirectUri => config["Whoop:RedirectUri"] ?? throw new InvalidOperationException("Whoop:RedirectUri not configured");

    private static string? _accessToken;
    private static string? _refreshToken;
    private static DateTime _tokenExpiry = DateTime.MinValue;

    public string GetAuthorizationUrl()
    {
        var scopes = "read:recovery read:sleep read:workout read:cycle read:body_measurement";
        return $"{AuthUrl}/auth?client_id={ClientId}&response_type=code&redirect_uri={Uri.EscapeDataString(RedirectUri)}&scope={Uri.EscapeDataString(scopes)}";
    }

    public async Task ExchangeCodeAsync(string code)
    {
        var client = httpClientFactory.CreateClient();
        var credentials = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{ClientId}:{ClientSecret}"));

        var request = new HttpRequestMessage(HttpMethod.Post, $"{AuthUrl}/token")
        {
            Headers = { Authorization = new AuthenticationHeaderValue("Basic", credentials) },
            Content = new FormUrlEncodedContent(new Dictionary<string, string>
            {
                ["grant_type"] = "authorization_code",
                ["code"] = code,
                ["redirect_uri"] = RedirectUri
            })
        };

        var response = await client.SendAsync(request);
        response.EnsureSuccessStatusCode();

        var json = await response.Content.ReadAsStringAsync();
        var data = JsonDocument.Parse(json).RootElement;

        _accessToken = data.GetProperty("access_token").GetString();
        _refreshToken = data.GetProperty("refresh_token").GetString();
        _tokenExpiry = DateTime.UtcNow.AddSeconds(data.GetProperty("expires_in").GetInt32());
    }

    private async Task EnsureValidTokenAsync()
    {
        if (_accessToken is null || DateTime.UtcNow >= _tokenExpiry)
        {
            if (_refreshToken is null) throw new InvalidOperationException("Not authenticated with Whoop");
            await RefreshTokenAsync();
        }
    }

    private async Task RefreshTokenAsync()
    {
        var client = httpClientFactory.CreateClient();
        var credentials = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{ClientId}:{ClientSecret}"));

        var request = new HttpRequestMessage(HttpMethod.Post, $"{AuthUrl}/token")
        {
            Headers = { Authorization = new AuthenticationHeaderValue("Basic", credentials) },
            Content = new FormUrlEncodedContent(new Dictionary<string, string>
            {
                ["grant_type"] = "refresh_token",
                ["refresh_token"] = _refreshToken!
            })
        };

        var response = await client.SendAsync(request);
        response.EnsureSuccessStatusCode();

        var json = await response.Content.ReadAsStringAsync();
        var data = JsonDocument.Parse(json).RootElement;

        _accessToken = data.GetProperty("access_token").GetString();
        _tokenExpiry = DateTime.UtcNow.AddSeconds(data.GetProperty("expires_in").GetInt32());
    }

    private async Task<JsonElement> GetAsync(string path)
    {
        await EnsureValidTokenAsync();
        var client = httpClientFactory.CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", _accessToken);

        var response = await client.GetAsync($"{BaseUrl}{path}");
        response.EnsureSuccessStatusCode();

        var json = await response.Content.ReadAsStringAsync();
        return JsonDocument.Parse(json).RootElement;
    }

    private string DateParam(DateTime? dt) => dt?.ToString("yyyy-MM-ddTHH:mm:ss.fffZ") ?? string.Empty;

    public async Task<object> GetRecoveryAsync(DateTime? start, DateTime? end)
    {
        var query = BuildDateQuery(start, end);
        return await GetAsync($"/recovery{query}");
    }

    public async Task<object> GetSleepAsync(DateTime? start, DateTime? end)
    {
        var query = BuildDateQuery(start, end);
        return await GetAsync($"/activity/sleep{query}");
    }

    public async Task<object> GetWorkoutsAsync(DateTime? start, DateTime? end)
    {
        var query = BuildDateQuery(start, end);
        return await GetAsync($"/activity/workout{query}");
    }

    public async Task<object> GetCyclesAsync(DateTime? start, DateTime? end)
    {
        var query = BuildDateQuery(start, end);
        return await GetAsync($"/cycle{query}");
    }

    private string BuildDateQuery(DateTime? start, DateTime? end)
    {
        var parts = new List<string>();
        if (start.HasValue) parts.Add($"start={Uri.EscapeDataString(DateParam(start))}");
        if (end.HasValue) parts.Add($"end={Uri.EscapeDataString(DateParam(end))}");
        return parts.Count > 0 ? "?" + string.Join("&", parts) : string.Empty;
    }
}

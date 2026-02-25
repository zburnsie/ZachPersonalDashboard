using System.Net.Http.Headers;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using PersonalDashboard.API.Data;
using PersonalDashboard.API.Models.Entities;

namespace PersonalDashboard.API.Services.Whoop;

public class WhoopService(IConfiguration config, IHttpClientFactory httpClientFactory, AppDbContext db)
{
    private const string BaseUrl = "https://api.prod.whoop.com/developer/v2";
    private const string AuthUrl = "https://api.prod.whoop.com/oauth/oauth2";

    private string ClientId => config["Whoop:ClientId"] ?? throw new InvalidOperationException("Whoop:ClientId not configured");
    private string ClientSecret => config["Whoop:ClientSecret"] ?? throw new InvalidOperationException("Whoop:ClientSecret not configured");
    private string RedirectUri => config["Whoop:RedirectUri"] ?? throw new InvalidOperationException("Whoop:RedirectUri not configured");

    private static string? _pendingState;

    public string GetAuthorizationUrl()
    {
        _pendingState = Guid.NewGuid().ToString("N");
        var scopes = "read:recovery read:sleep read:workout read:cycles read:body_measurement offline";
        return $"{AuthUrl}/auth?client_id={ClientId}&response_type=code&redirect_uri={Uri.EscapeDataString(RedirectUri)}&scope={Uri.EscapeDataString(scopes)}&state={_pendingState}";
    }

    public async Task ExchangeCodeAsync(string code, string? state = null)
    {
        var client = httpClientFactory.CreateClient();

        var request = new HttpRequestMessage(HttpMethod.Post, $"{AuthUrl}/token")
        {
            Content = new FormUrlEncodedContent(new Dictionary<string, string>
            {
                ["grant_type"] = "authorization_code",
                ["code"] = code,
                ["redirect_uri"] = RedirectUri,
                ["client_id"] = ClientId,
                ["client_secret"] = ClientSecret
            })
        };

        var response = await client.SendAsync(request);
        response.EnsureSuccessStatusCode();

        var json = await response.Content.ReadAsStringAsync();
        var data = JsonDocument.Parse(json).RootElement;

        await SaveTokenAsync(
            data.GetProperty("access_token").GetString()!,
            data.GetProperty("refresh_token").GetString(),
            data.GetProperty("expires_in").GetInt32()
        );
    }

    private async Task<string> EnsureValidTokenAsync()
    {
        var token = await db.WhoopTokens.FirstOrDefaultAsync();
        if (token is null) throw new InvalidOperationException("Not authenticated with Whoop. Please connect your account.");

        if (DateTime.UtcNow >= token.ExpiresAt)
        {
            if (token.RefreshToken is null) throw new InvalidOperationException("Not authenticated with Whoop. Please connect your account.");
            await RefreshTokenAsync(token);
        }

        return token.AccessToken;
    }

    private async Task RefreshTokenAsync(WhoopToken token)
    {
        var client = httpClientFactory.CreateClient();

        var request = new HttpRequestMessage(HttpMethod.Post, $"{AuthUrl}/token")
        {
            Content = new FormUrlEncodedContent(new Dictionary<string, string>
            {
                ["grant_type"] = "refresh_token",
                ["refresh_token"] = token.RefreshToken!,
                ["client_id"] = ClientId,
                ["client_secret"] = ClientSecret
            })
        };

        var response = await client.SendAsync(request);
        response.EnsureSuccessStatusCode();

        var json = await response.Content.ReadAsStringAsync();
        var data = JsonDocument.Parse(json).RootElement;

        token.AccessToken = data.GetProperty("access_token").GetString()!;
        token.ExpiresAt = DateTime.UtcNow.AddSeconds(data.GetProperty("expires_in").GetInt32());
        if (data.TryGetProperty("refresh_token", out var rt))
            token.RefreshToken = rt.GetString();

        await db.SaveChangesAsync();
    }

    private async Task SaveTokenAsync(string accessToken, string? refreshToken, int expiresIn)
    {
        var existing = await db.WhoopTokens.FirstOrDefaultAsync();
        if (existing != null)
        {
            existing.AccessToken = accessToken;
            if (refreshToken != null) existing.RefreshToken = refreshToken;
            existing.ExpiresAt = DateTime.UtcNow.AddSeconds(expiresIn);
        }
        else
        {
            db.WhoopTokens.Add(new WhoopToken
            {
                AccessToken = accessToken,
                RefreshToken = refreshToken,
                ExpiresAt = DateTime.UtcNow.AddSeconds(expiresIn)
            });
        }
        await db.SaveChangesAsync();
    }

    private async Task<JsonElement> GetAsync(string path)
    {
        var accessToken = await EnsureValidTokenAsync();
        var client = httpClientFactory.CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

        var url = $"{BaseUrl}{path}";
        var response = await client.GetAsync(url);
        if (!response.IsSuccessStatusCode)
        {
            var body = await response.Content.ReadAsStringAsync();
            throw new InvalidOperationException($"Whoop API {(int)response.StatusCode} calling {url}: {body}");
        }

        var json = await response.Content.ReadAsStringAsync();
        return JsonDocument.Parse(json).RootElement;
    }

    private string DateParam(DateTime? dt) => dt?.ToString("yyyy-MM-ddTHH:mm:ss.fffZ") ?? string.Empty;

    public async Task<object> GetRecoveryAsync(DateTime? start, DateTime? end, string? nextToken = null)
    {
        var query = BuildQuery(start, end, nextToken);
        return await GetAsync($"/recovery{query}");
    }

    public async Task<object> GetSleepAsync(DateTime? start, DateTime? end, string? nextToken = null)
    {
        var query = BuildQuery(start, end, nextToken);
        return await GetAsync($"/activity/sleep{query}");
    }

    public async Task<object> GetWorkoutsAsync(DateTime? start, DateTime? end, string? nextToken = null)
    {
        var query = BuildQuery(start, end, nextToken);
        return await GetAsync($"/activity/workout{query}");
    }

    public async Task<object> GetCyclesAsync(DateTime? start, DateTime? end, string? nextToken = null)
    {
        var query = BuildQuery(start, end, nextToken);
        return await GetAsync($"/cycle{query}");
    }

    private string BuildQuery(DateTime? start, DateTime? end, string? nextToken)
    {
        var parts = new List<string>();
        if (start.HasValue) parts.Add($"start={Uri.EscapeDataString(DateParam(start))}");
        if (end.HasValue) parts.Add($"end={Uri.EscapeDataString(DateParam(end))}");
        if (nextToken != null) parts.Add($"nextToken={Uri.EscapeDataString(nextToken)}");
        return parts.Count > 0 ? "?" + string.Join("&", parts) : string.Empty;
    }
}

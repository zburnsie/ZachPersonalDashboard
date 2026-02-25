using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace PersonalDashboard.API.Services.Spotify;

public class SpotifyService(IConfiguration config, IHttpClientFactory httpClientFactory)
{
    private const string BaseUrl = "https://api.spotify.com/v1";
    private const string AuthUrl = "https://accounts.spotify.com";

    private string ClientId => config["Spotify:ClientId"] ?? throw new InvalidOperationException("Spotify:ClientId not configured");
    private string ClientSecret => config["Spotify:ClientSecret"] ?? throw new InvalidOperationException("Spotify:ClientSecret not configured");
    private string RedirectUri => config["Spotify:RedirectUri"] ?? throw new InvalidOperationException("Spotify:RedirectUri not configured");

    // In production, store tokens in the database or a secure cache
    private static string? _accessToken;
    private static string? _refreshToken;
    private static DateTime _tokenExpiry = DateTime.MinValue;

    public bool IsConnected => _refreshToken is not null;

    public string GetAuthorizationUrl()
    {
        var scopes = "user-read-currently-playing user-read-recently-played user-top-read";
        return $"{AuthUrl}/authorize?client_id={ClientId}&response_type=code&redirect_uri={Uri.EscapeDataString(RedirectUri)}&scope={Uri.EscapeDataString(scopes)}";
    }

    public async Task ExchangeCodeAsync(string code)
    {
        var client = httpClientFactory.CreateClient();
        var credentials = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{ClientId}:{ClientSecret}"));

        var request = new HttpRequestMessage(HttpMethod.Post, $"{AuthUrl}/api/token")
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
            if (_refreshToken is null) throw new InvalidOperationException("Not authenticated with Spotify");
            await RefreshTokenAsync();
        }
    }

    private async Task RefreshTokenAsync()
    {
        var client = httpClientFactory.CreateClient();
        var credentials = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{ClientId}:{ClientSecret}"));

        var request = new HttpRequestMessage(HttpMethod.Post, $"{AuthUrl}/api/token")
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

    public async Task<object?> GetNowPlayingAsync()
    {
        try
        {
            var data = await GetAsync("/me/player/currently-playing");
            return data;
        }
        catch { return null; }
    }

    public async Task<object> GetRecentlyPlayedAsync(int limit = 20)
    {
        var data = await GetAsync($"/me/player/recently-played?limit={Math.Min(limit, 50)}");
        return data;
    }

    public async Task<object> GetTopTracksAsync(string timeRange = "medium_term", int limit = 20)
    {
        var data = await GetAsync($"/me/top/tracks?time_range={timeRange}&limit={Math.Min(limit, 50)}");
        return data;
    }

    public async Task<object> GetTopArtistsAsync(string timeRange = "medium_term", int limit = 20)
    {
        var data = await GetAsync($"/me/top/artists?time_range={timeRange}&limit={Math.Min(limit, 50)}");
        return data;
    }

}

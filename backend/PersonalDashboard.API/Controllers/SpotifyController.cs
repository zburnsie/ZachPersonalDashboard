using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonalDashboard.API.Services.Spotify;

namespace PersonalDashboard.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SpotifyController(SpotifyService spotify, IConfiguration config) : ControllerBase
{
    [HttpGet("callback")]
    [AllowAnonymous]
    public async Task<IActionResult> Callback([FromQuery] string code, [FromQuery] string? state)
    {
        await spotify.ExchangeCodeAsync(code);
        var frontendUrl = config["Frontend:BaseUrl"] ?? "http://localhost:5173";
        return Redirect($"{frontendUrl}/music");
    }

    [HttpGet("status")]
    public IActionResult GetStatus()
    {
        return Ok(new { connected = spotify.IsConnected });
    }

    [HttpGet("auth-url")]
    public IActionResult GetAuthUrl()
    {
        return Ok(new { url = spotify.GetAuthorizationUrl() });
    }

    [HttpGet("now-playing")]
    public async Task<IActionResult> GetNowPlaying()
    {
        var result = await spotify.GetNowPlayingAsync();
        return Ok(result);
    }

    [HttpGet("recently-played")]
    public async Task<IActionResult> GetRecentlyPlayed([FromQuery] int limit = 20)
    {
        var result = await spotify.GetRecentlyPlayedAsync(limit);
        return Ok(result);
    }

    [HttpGet("top-tracks")]
    public async Task<IActionResult> GetTopTracks(
        [FromQuery] string timeRange = "medium_term",
        [FromQuery] int limit = 20)
    {
        var result = await spotify.GetTopTracksAsync(timeRange, limit);
        return Ok(result);
    }

    [HttpGet("top-artists")]
    public async Task<IActionResult> GetTopArtists(
        [FromQuery] string timeRange = "medium_term",
        [FromQuery] int limit = 20)
    {
        var result = await spotify.GetTopArtistsAsync(timeRange, limit);
        return Ok(result);
    }
}

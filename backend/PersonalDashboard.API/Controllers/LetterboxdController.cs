using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonalDashboard.API.Services.Letterboxd;

namespace PersonalDashboard.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class LetterboxdController(LetterboxdService letterboxd) : ControllerBase
{
    [HttpGet("diary")]
    public async Task<IActionResult> GetDiary([FromQuery] int count = 20)
    {
        var result = await letterboxd.GetDiaryAsync(count);
        return Ok(result);
    }

    [HttpGet("watchlist")]
    public async Task<IActionResult> GetWatchlist()
    {
        var result = await letterboxd.GetWatchlistAsync();
        return Ok(result);
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var result = await letterboxd.GetStatsAsync();
        return Ok(result);
    }
}

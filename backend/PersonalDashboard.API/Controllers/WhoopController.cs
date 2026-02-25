using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonalDashboard.API.Services.Whoop;

namespace PersonalDashboard.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class WhoopController(WhoopService whoop, IConfiguration config) : ControllerBase
{
    private string FrontendUrl => config["Frontend:BaseUrl"] ?? "http://localhost:5173";

    [HttpGet("callback")]
    [AllowAnonymous]
    public async Task<IActionResult> Callback([FromQuery] string? code, [FromQuery] string? error, [FromQuery] string? state)
    {
        if (error != null || code == null)
            return Redirect($"{FrontendUrl}/fitness?whoop_error={error ?? "missing_code"}");
        await whoop.ExchangeCodeAsync(code, state);
        return Redirect($"{FrontendUrl}/fitness");
    }

    [HttpGet("auth-url")]
    public IActionResult GetAuthUrl()
    {
        return Ok(new { url = whoop.GetAuthorizationUrl() });
    }

    [HttpGet("recovery")]
    public async Task<IActionResult> GetRecovery([FromQuery] DateTime? start, [FromQuery] DateTime? end, [FromQuery] string? nextToken)
    {
        var result = await whoop.GetRecoveryAsync(start, end, nextToken);
        return Ok(result);
    }

    [HttpGet("sleep")]
    public async Task<IActionResult> GetSleep([FromQuery] DateTime? start, [FromQuery] DateTime? end, [FromQuery] string? nextToken)
    {
        var result = await whoop.GetSleepAsync(start, end, nextToken);
        return Ok(result);
    }

    [HttpGet("workouts")]
    public async Task<IActionResult> GetWorkouts([FromQuery] DateTime? start, [FromQuery] DateTime? end, [FromQuery] string? nextToken)
    {
        var result = await whoop.GetWorkoutsAsync(start, end, nextToken);
        return Ok(result);
    }

    [HttpGet("cycles")]
    public async Task<IActionResult> GetCycles([FromQuery] DateTime? start, [FromQuery] DateTime? end, [FromQuery] string? nextToken)
    {
        var result = await whoop.GetCyclesAsync(start, end, nextToken);
        return Ok(result);
    }
}

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonalDashboard.API.Services.Whoop;

namespace PersonalDashboard.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class WhoopController(WhoopService whoop) : ControllerBase
{
    [HttpGet("callback")]
    [AllowAnonymous]
    public async Task<IActionResult> Callback([FromQuery] string code)
    {
        await whoop.ExchangeCodeAsync(code);
        return Redirect("/");
    }

    [HttpGet("auth-url")]
    public IActionResult GetAuthUrl()
    {
        return Ok(new { url = whoop.GetAuthorizationUrl() });
    }

    [HttpGet("recovery")]
    public async Task<IActionResult> GetRecovery([FromQuery] DateTime? start, [FromQuery] DateTime? end)
    {
        var result = await whoop.GetRecoveryAsync(start, end);
        return Ok(result);
    }

    [HttpGet("sleep")]
    public async Task<IActionResult> GetSleep([FromQuery] DateTime? start, [FromQuery] DateTime? end)
    {
        var result = await whoop.GetSleepAsync(start, end);
        return Ok(result);
    }

    [HttpGet("workouts")]
    public async Task<IActionResult> GetWorkouts([FromQuery] DateTime? start, [FromQuery] DateTime? end)
    {
        var result = await whoop.GetWorkoutsAsync(start, end);
        return Ok(result);
    }

    [HttpGet("cycles")]
    public async Task<IActionResult> GetCycles([FromQuery] DateTime? start, [FromQuery] DateTime? end)
    {
        var result = await whoop.GetCyclesAsync(start, end);
        return Ok(result);
    }
}

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PersonalDashboard.API.Data;
using PersonalDashboard.API.Models.DTOs;
using PersonalDashboard.API.Models.Entities;

namespace PersonalDashboard.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BasketballController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<BasketballGameDto>>> GetAll(
        [FromQuery] DateTime? from,
        [FromQuery] DateTime? to)
    {
        var query = db.BasketballGames.AsQueryable();
        if (from.HasValue) query = query.Where(g => g.Date >= from.Value);
        if (to.HasValue) query = query.Where(g => g.Date <= to.Value);

        var games = await query
            .OrderByDescending(g => g.Date)
            .Select(g => ToDto(g))
            .ToListAsync();

        return Ok(games);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<BasketballGameDto>> GetById(int id)
    {
        var game = await db.BasketballGames.FindAsync(id);
        if (game is null) return NotFound();
        return Ok(ToDto(game));
    }

    [HttpGet("summary")]
    public async Task<ActionResult<BasketballSeasonSummaryDto>> GetSummary(
        [FromQuery] DateTime? from,
        [FromQuery] DateTime? to)
    {
        var query = db.BasketballGames.AsQueryable();
        if (from.HasValue) query = query.Where(g => g.Date >= from.Value);
        if (to.HasValue) query = query.Where(g => g.Date <= to.Value);

        var games = await query.ToListAsync();
        if (games.Count == 0)
            return Ok(new BasketballSeasonSummaryDto(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0));

        var summary = new BasketballSeasonSummaryDto(
            GamesPlayed: games.Count,
            Wins: games.Count(g => g.IsWin),
            Losses: games.Count(g => !g.IsWin),
            WinPercent: Math.Round((double)games.Count(g => g.IsWin) / games.Count * 100, 1),
            AvgPoints: Math.Round(games.Average(g => g.Stats.Points), 1),
            AvgAssists: Math.Round(games.Average(g => g.Stats.Assists), 1),
            AvgRebounds: Math.Round(games.Average(g => g.Stats.Rebounds), 1),
            AvgSteals: Math.Round(games.Average(g => g.Stats.Steals), 1),
            AvgBlocks: Math.Round(games.Average(g => g.Stats.Blocks), 1),
            FieldGoalPercent: games.Sum(g => g.Stats.FieldGoalsAttempted) > 0
                ? Math.Round((double)games.Sum(g => g.Stats.FieldGoalsMade) / games.Sum(g => g.Stats.FieldGoalsAttempted) * 100, 1)
                : 0,
            ThreePointPercent: games.Sum(g => g.Stats.ThreePointersAttempted) > 0
                ? Math.Round((double)games.Sum(g => g.Stats.ThreePointersMade) / games.Sum(g => g.Stats.ThreePointersAttempted) * 100, 1)
                : 0,
            FreeThrowPercent: games.Sum(g => g.Stats.FreeThrowsAttempted) > 0
                ? Math.Round((double)games.Sum(g => g.Stats.FreeThrowsMade) / games.Sum(g => g.Stats.FreeThrowsAttempted) * 100, 1)
                : 0
        );

        return Ok(summary);
    }

    [HttpPost]
    public async Task<ActionResult<BasketballGameDto>> Create(CreateBasketballGameDto dto)
    {
        var game = new BasketballGame
        {
            Date = dto.Date,
            Opponent = dto.Opponent,
            IsWin = dto.IsWin,
            TeamScore = dto.TeamScore,
            OpponentScore = dto.OpponentScore,
            Location = dto.Location,
            Notes = dto.Notes,
            Stats = new BasketballStats
            {
                Points = dto.Stats.Points,
                Assists = dto.Stats.Assists,
                Rebounds = dto.Stats.Rebounds,
                Steals = dto.Stats.Steals,
                Blocks = dto.Stats.Blocks,
                Turnovers = dto.Stats.Turnovers,
                FieldGoalsMade = dto.Stats.FieldGoalsMade,
                FieldGoalsAttempted = dto.Stats.FieldGoalsAttempted,
                ThreePointersMade = dto.Stats.ThreePointersMade,
                ThreePointersAttempted = dto.Stats.ThreePointersAttempted,
                FreeThrowsMade = dto.Stats.FreeThrowsMade,
                FreeThrowsAttempted = dto.Stats.FreeThrowsAttempted,
                MinutesPlayed = dto.Stats.MinutesPlayed
            }
        };

        db.BasketballGames.Add(game);
        await db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = game.Id }, ToDto(game));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var game = await db.BasketballGames.FindAsync(id);
        if (game is null) return NotFound();

        db.BasketballGames.Remove(game);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private static BasketballGameDto ToDto(BasketballGame g) => new(
        g.Id, g.Date, g.Opponent, g.IsWin, g.TeamScore, g.OpponentScore,
        g.Location, g.Notes,
        new BasketballStatsDto(
            g.Stats.Points, g.Stats.Assists, g.Stats.Rebounds,
            g.Stats.Steals, g.Stats.Blocks, g.Stats.Turnovers,
            g.Stats.FieldGoalsMade, g.Stats.FieldGoalsAttempted,
            g.Stats.ThreePointersMade, g.Stats.ThreePointersAttempted,
            g.Stats.FreeThrowsMade, g.Stats.FreeThrowsAttempted,
            g.Stats.MinutesPlayed),
        g.CreatedAt
    );
}

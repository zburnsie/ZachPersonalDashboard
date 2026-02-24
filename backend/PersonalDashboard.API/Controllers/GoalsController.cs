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
public class GoalsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<GoalDto>>> GetAll([FromQuery] string? category, [FromQuery] GoalStatus? status)
    {
        var query = db.Goals.Include(g => g.Milestones).AsQueryable();

        if (!string.IsNullOrEmpty(category)) query = query.Where(g => g.Category == category);
        if (status.HasValue) query = query.Where(g => g.Status == status.Value);

        var goals = await query
            .OrderByDescending(g => g.CreatedAt)
            .Select(g => ToDto(g))
            .ToListAsync();

        return Ok(goals);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<GoalDto>> GetById(int id)
    {
        var goal = await db.Goals.Include(g => g.Milestones).FirstOrDefaultAsync(g => g.Id == id);
        if (goal is null) return NotFound();
        return Ok(ToDto(goal));
    }

    [HttpPost]
    public async Task<ActionResult<GoalDto>> Create(CreateGoalDto dto)
    {
        var goal = new Goal
        {
            Title = dto.Title,
            Description = dto.Description,
            Category = dto.Category,
            TargetDate = dto.TargetDate
        };

        db.Goals.Add(goal);
        await db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = goal.Id }, ToDto(goal));
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<GoalDto>> Update(int id, UpdateGoalDto dto)
    {
        var goal = await db.Goals.Include(g => g.Milestones).FirstOrDefaultAsync(g => g.Id == id);
        if (goal is null) return NotFound();

        goal.Title = dto.Title;
        goal.Description = dto.Description;
        goal.Category = dto.Category;
        goal.Status = dto.Status;
        goal.TargetDate = dto.TargetDate;
        goal.ProgressPercent = dto.ProgressPercent;
        goal.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync();
        return Ok(ToDto(goal));
    }

    [HttpPost("{id}/milestones")]
    public async Task<ActionResult<MilestoneDto>> AddMilestone(int id, CreateMilestoneDto dto)
    {
        var goal = await db.Goals.FindAsync(id);
        if (goal is null) return NotFound();

        var milestone = new Milestone { GoalId = id, Title = dto.Title };
        db.Milestones.Add(milestone);
        await db.SaveChangesAsync();

        return Ok(new MilestoneDto(milestone.Id, milestone.Title, milestone.IsCompleted, milestone.CompletedAt));
    }

    [HttpPatch("{goalId}/milestones/{milestoneId}/complete")]
    public async Task<IActionResult> CompleteMilestone(int goalId, int milestoneId)
    {
        var milestone = await db.Milestones.FirstOrDefaultAsync(m => m.Id == milestoneId && m.GoalId == goalId);
        if (milestone is null) return NotFound();

        milestone.IsCompleted = true;
        milestone.CompletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var goal = await db.Goals.FindAsync(id);
        if (goal is null) return NotFound();

        db.Goals.Remove(goal);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private static GoalDto ToDto(Goal g) => new(
        g.Id, g.Title, g.Description, g.Category, g.Status,
        g.TargetDate, g.ProgressPercent,
        g.Milestones.Select(m => new MilestoneDto(m.Id, m.Title, m.IsCompleted, m.CompletedAt)).ToList(),
        g.CreatedAt, g.UpdatedAt
    );
}

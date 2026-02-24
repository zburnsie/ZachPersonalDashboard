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
public class JournalController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<JournalEntryDto>>> GetAll(
        [FromQuery] DateTime? from,
        [FromQuery] DateTime? to,
        [FromQuery] string? tag)
    {
        var query = db.JournalEntries.AsQueryable();

        if (from.HasValue) query = query.Where(e => e.Date >= from.Value);
        if (to.HasValue) query = query.Where(e => e.Date <= to.Value);
        if (!string.IsNullOrEmpty(tag)) query = query.Where(e => e.Tags.Contains(tag));

        var entries = await query
            .OrderByDescending(e => e.Date)
            .Select(e => ToDto(e))
            .ToListAsync();

        return Ok(entries);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<JournalEntryDto>> GetById(int id)
    {
        var entry = await db.JournalEntries.FindAsync(id);
        if (entry is null) return NotFound();
        return Ok(ToDto(entry));
    }

    [HttpPost]
    public async Task<ActionResult<JournalEntryDto>> Create(CreateJournalEntryDto dto)
    {
        var entry = new JournalEntry
        {
            Date = dto.Date,
            Title = dto.Title,
            Content = dto.Content,
            Mood = dto.Mood,
            Tags = dto.Tags ?? []
        };

        db.JournalEntries.Add(entry);
        await db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = entry.Id }, ToDto(entry));
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<JournalEntryDto>> Update(int id, UpdateJournalEntryDto dto)
    {
        var entry = await db.JournalEntries.FindAsync(id);
        if (entry is null) return NotFound();

        entry.Title = dto.Title;
        entry.Content = dto.Content;
        entry.Mood = dto.Mood;
        entry.Tags = dto.Tags ?? [];
        entry.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync();
        return Ok(ToDto(entry));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var entry = await db.JournalEntries.FindAsync(id);
        if (entry is null) return NotFound();

        db.JournalEntries.Remove(entry);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private static JournalEntryDto ToDto(JournalEntry e) => new(
        e.Id, e.Date, e.Title, e.Content, e.Mood, e.Tags, e.CreatedAt, e.UpdatedAt
    );
}

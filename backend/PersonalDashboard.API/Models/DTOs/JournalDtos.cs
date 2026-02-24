namespace PersonalDashboard.API.Models.DTOs;

public record CreateJournalEntryDto(
    DateTime Date,
    string Title,
    string Content,
    string? Mood,
    List<string>? Tags
);

public record UpdateJournalEntryDto(
    string Title,
    string Content,
    string? Mood,
    List<string>? Tags
);

public record JournalEntryDto(
    int Id,
    DateTime Date,
    string Title,
    string Content,
    string? Mood,
    List<string> Tags,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

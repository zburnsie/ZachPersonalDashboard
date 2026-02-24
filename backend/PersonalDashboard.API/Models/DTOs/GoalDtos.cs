using PersonalDashboard.API.Models.Entities;

namespace PersonalDashboard.API.Models.DTOs;

public record CreateGoalDto(
    string Title,
    string? Description,
    string Category,
    DateTime? TargetDate
);

public record UpdateGoalDto(
    string Title,
    string? Description,
    string Category,
    GoalStatus Status,
    DateTime? TargetDate,
    int? ProgressPercent
);

public record GoalDto(
    int Id,
    string Title,
    string? Description,
    string Category,
    GoalStatus Status,
    DateTime? TargetDate,
    int? ProgressPercent,
    List<MilestoneDto> Milestones,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record MilestoneDto(
    int Id,
    string Title,
    bool IsCompleted,
    DateTime? CompletedAt
);

public record CreateMilestoneDto(string Title);

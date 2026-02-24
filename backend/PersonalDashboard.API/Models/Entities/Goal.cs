namespace PersonalDashboard.API.Models.Entities;

public class Goal
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Category { get; set; } = string.Empty; // fitness, personal, career, etc.
    public GoalStatus Status { get; set; } = GoalStatus.Active;
    public DateTime? TargetDate { get; set; }
    public int? ProgressPercent { get; set; }
    public List<Milestone> Milestones { get; set; } = [];
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class Milestone
{
    public int Id { get; set; }
    public int GoalId { get; set; }
    public Goal Goal { get; set; } = null!;
    public string Title { get; set; } = string.Empty;
    public bool IsCompleted { get; set; }
    public DateTime? CompletedAt { get; set; }
}

public enum GoalStatus
{
    Active,
    Completed,
    Paused,
    Abandoned
}

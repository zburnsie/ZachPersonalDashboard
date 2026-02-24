namespace PersonalDashboard.API.Models.Entities;

public class BasketballGame
{
    public int Id { get; set; }
    public DateTime Date { get; set; }
    public string Opponent { get; set; } = string.Empty;
    public bool IsWin { get; set; }
    public int TeamScore { get; set; }
    public int OpponentScore { get; set; }
    public string? Location { get; set; }
    public string? Notes { get; set; }
    public BasketballStats Stats { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class BasketballStats
{
    public int Points { get; set; }
    public int Assists { get; set; }
    public int Rebounds { get; set; }
    public int Steals { get; set; }
    public int Blocks { get; set; }
    public int Turnovers { get; set; }
    public int FieldGoalsMade { get; set; }
    public int FieldGoalsAttempted { get; set; }
    public int ThreePointersMade { get; set; }
    public int ThreePointersAttempted { get; set; }
    public int FreeThrowsMade { get; set; }
    public int FreeThrowsAttempted { get; set; }
    public int MinutesPlayed { get; set; }
}

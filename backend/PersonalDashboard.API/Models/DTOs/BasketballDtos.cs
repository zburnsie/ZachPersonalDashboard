using PersonalDashboard.API.Models.Entities;

namespace PersonalDashboard.API.Models.DTOs;

public record CreateBasketballGameDto(
    DateTime Date,
    string Opponent,
    bool IsWin,
    int TeamScore,
    int OpponentScore,
    string? Location,
    string? Notes,
    BasketballStatsDto Stats
);

public record BasketballStatsDto(
    int Points,
    int Assists,
    int Rebounds,
    int Steals,
    int Blocks,
    int Turnovers,
    int FieldGoalsMade,
    int FieldGoalsAttempted,
    int ThreePointersMade,
    int ThreePointersAttempted,
    int FreeThrowsMade,
    int FreeThrowsAttempted,
    int MinutesPlayed
);

public record BasketballGameDto(
    int Id,
    DateTime Date,
    string Opponent,
    bool IsWin,
    int TeamScore,
    int OpponentScore,
    string? Location,
    string? Notes,
    BasketballStatsDto Stats,
    DateTime CreatedAt
);

public record BasketballSeasonSummaryDto(
    int GamesPlayed,
    int Wins,
    int Losses,
    double WinPercent,
    double AvgPoints,
    double AvgAssists,
    double AvgRebounds,
    double AvgSteals,
    double AvgBlocks,
    double FieldGoalPercent,
    double ThreePointPercent,
    double FreeThrowPercent
);

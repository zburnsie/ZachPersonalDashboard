// Auth
export interface LoginRequest {
  password: string;
}

// Journal
export interface JournalEntry {
  id: number;
  date: string;
  title: string;
  content: string;
  mood?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateJournalEntry {
  date: string;
  title: string;
  content: string;
  mood?: string;
  tags?: string[];
}

// Goals
export type GoalStatus = 'Active' | 'Completed' | 'Paused' | 'Abandoned';

export interface Milestone {
  id: number;
  title: string;
  isCompleted: boolean;
  completedAt?: string;
}

export interface Goal {
  id: number;
  title: string;
  description?: string;
  category: string;
  status: GoalStatus;
  targetDate?: string;
  progressPercent?: number;
  milestones: Milestone[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateGoal {
  title: string;
  description?: string;
  category: string;
  targetDate?: string;
}

// Basketball
export interface BasketballStats {
  points: number;
  assists: number;
  rebounds: number;
  steals: number;
  blocks: number;
  turnovers: number;
  fieldGoalsMade: number;
  fieldGoalsAttempted: number;
  threePointersMade: number;
  threePointersAttempted: number;
  freeThrowsMade: number;
  freeThrowsAttempted: number;
  minutesPlayed: number;
}

export interface BasketballGame {
  id: number;
  date: string;
  opponent: string;
  isWin: boolean;
  teamScore: number;
  opponentScore: number;
  location?: string;
  notes?: string;
  stats: BasketballStats;
  createdAt: string;
}

export interface BasketballSeasonSummary {
  gamesPlayed: number;
  wins: number;
  losses: number;
  winPercent: number;
  avgPoints: number;
  avgAssists: number;
  avgRebounds: number;
  avgSteals: number;
  avgBlocks: number;
  fieldGoalPercent: number;
  threePointPercent: number;
  freeThrowPercent: number;
}

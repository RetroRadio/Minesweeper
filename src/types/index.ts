// Game difficulty levels
export type Difficulty = 'beginner' | 'intermediate' | 'expert';

// Configuration for each difficulty level
export interface DifficultyConfig {
  rows: number;
  cols: number;
  mines: number;
}

// Difficulty configurations
export const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  beginner: { rows: 9, cols: 9, mines: 10 },
  intermediate: { rows: 16, cols: 16, mines: 40 },
  expert: { rows: 16, cols: 30, mines: 99 },
};

// Cell state
export type CellState = 'hidden' | 'revealed' | 'flagged';

// Cell interface
export interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  neighborMines: number; // 0-8
}

// Game status
export type GameStatus = 'idle' | 'playing' | 'won' | 'lost';

// Game state interface
export interface GameState {
  board: Cell[][];
  difficulty: Difficulty;
  status: GameStatus;
  startTime: number | null;
  endTime: number | null;
  minesRemaining: number;
  firstClick: boolean;
}

// User statistics for each difficulty
export interface DifficultyStats {
  gamesPlayed: number;
  gamesWon: number;
  bestTime: number | null; // in seconds, null if never won
}

// All user statistics
export interface UserStats {
  beginner: DifficultyStats;
  intermediate: DifficultyStats;
  expert: DifficultyStats;
}

// Leaderboard entry
export interface LeaderboardEntry {
  userId: string;
  username: string;
  time: number;
  difficulty: Difficulty;
  timestamp: number;
}

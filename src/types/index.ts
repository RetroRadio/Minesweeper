// Game difficulty levels
export type Difficulty = 'beginner' | 'intermediate' | 'expert' | 'custom';

// Game mode
export type GameMode = 'classic' | 'noGuess';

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
  custom: { rows: 20, cols: 20, mines: 50 }, // Default custom values
};

// Custom board constraints
export const CUSTOM_BOARD_LIMITS = {
  MIN_ROWS: 5,
  MAX_ROWS: 1000,
  MIN_COLS: 5,
  MAX_COLS: 1000,
  MIN_MINES: 1,
  // Max mines = (rows * cols) - 9 (need at least 9 cells for first click safety)
  getMaxMines: (rows: number, cols: number) => Math.max(1, rows * cols - 9),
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
  custom: DifficultyStats; // Stats for custom boards (tracked but not compared)
}

// Leaderboard entry
export interface LeaderboardEntry {
  userId: string;
  username: string;
  time: number;
  difficulty: Difficulty;
  timestamp: number;
}

// ============================================================================
// MULTIPLAYER DATA STRUCTURES (Phase 3 - Infrastructure Planning)
// ============================================================================
// These interfaces define the data structures for future multiplayer features.
// They are not yet implemented but provide a clear architecture for expansion.

// Multiplayer game modes
export type MultiplayerMode = 'cooperative' | 'competitive' | 'turnBased';

// Game room status
export type RoomStatus = 'waiting' | 'active' | 'finished';

// Player in a multiplayer game
export interface MultiplayerPlayer {
  userId: string;
  username: string;
  isReady: boolean;
  score?: number; // For competitive mode
  joinedAt: number;
}

// Multiplayer game room settings
export interface GameRoomSettings {
  difficulty: Difficulty;
  mode: MultiplayerMode;
  maxPlayers: number;
  isPrivate: boolean;
  createdBy: string;
  createdAt: number;
}

// Multiplayer game room
export interface GameRoom {
  roomId: string;
  settings: GameRoomSettings;
  players: Record<string, MultiplayerPlayer>; // userId -> Player
  boardState: {
    cells: Cell[][];
    revealedCells: Set<string>; // "row,col" format
    flaggedCells: Set<string>;
  };
  currentTurn?: string; // userId for turn-based mode
  status: RoomStatus;
  startedAt?: number;
  finishedAt?: number;
  winner?: string; // userId
}

// Real-time game update event
export interface GameUpdateEvent {
  type: 'cellRevealed' | 'cellFlagged' | 'playerJoined' | 'playerLeft' | 'gameStarted' | 'gameEnded';
  roomId: string;
  playerId: string;
  timestamp: number;
  data: any; // Event-specific data
}

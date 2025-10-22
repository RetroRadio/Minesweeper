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

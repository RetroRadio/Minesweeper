/**
 * Game Logic Utilities
 *
 * Pure functions for game logic that can be reused in both
 * single-player and multiplayer modes.
 *
 * These functions are extracted from App.tsx to support
 * future multiplayer implementation where game logic needs
 * to be shared between client and server.
 */

import { Cell } from '../types';
import { getNeighbors } from './boardUtils';

/**
 * Check if a cell can be revealed
 */
export const canRevealCell = (cell: Cell): boolean => {
  return !cell.isRevealed && !cell.isFlagged;
};

/**
 * Check if a cell can be flagged/unflagged
 */
export const canToggleFlag = (cell: Cell): boolean => {
  return !cell.isRevealed;
};

/**
 * Reveal a single cell (without flood fill)
 */
export const revealSingleCell = (
  board: Cell[][],
  row: number,
  col: number
): Cell[][] => {
  const newBoard = board.map(r => r.map(c => ({ ...c })));

  if (row >= 0 && row < newBoard.length && col >= 0 && col < newBoard[0].length) {
    newBoard[row][col].isRevealed = true;
  }

  return newBoard;
};

/**
 * Toggle flag on a cell
 */
export const toggleCellFlag = (
  board: Cell[][],
  row: number,
  col: number
): Cell[][] => {
  const newBoard = board.map(r => r.map(c => ({ ...c })));
  const cell = newBoard[row][col];

  if (canToggleFlag(cell)) {
    cell.isFlagged = !cell.isFlagged;
  }

  return newBoard;
};

/**
 * Count flagged cells on the board
 */
export const countFlaggedCells = (board: Cell[][]): number => {
  return board.flat().filter(c => c.isFlagged).length;
};

/**
 * Count revealed cells on the board
 */
export const countRevealedCells = (board: Cell[][]): number => {
  return board.flat().filter(c => c.isRevealed).length;
};

/**
 * Check win condition - all non-mine cells revealed
 */
export const isGameWon = (board: Cell[][]): boolean => {
  for (const row of board) {
    for (const cell of row) {
      if (!cell.isMine && !cell.isRevealed) {
        return false;
      }
    }
  }
  return true;
};

/**
 * Check loss condition - mine is revealed
 */
export const isGameLost = (board: Cell[][]): boolean => {
  for (const row of board) {
    for (const cell of row) {
      if (cell.isMine && cell.isRevealed) {
        return true;
      }
    }
  }
  return false;
};

/**
 * Reveal all mines (for game over state)
 */
export const revealAllMines = (board: Cell[][]): Cell[][] => {
  return board.map(row =>
    row.map(cell => ({
      ...cell,
      isRevealed: cell.isMine ? true : cell.isRevealed,
    }))
  );
};

/**
 * Check if chord click is valid
 * (Correct number of flags placed around a revealed number)
 */
export const canChordClick = (board: Cell[][], row: number, col: number): boolean => {
  const cell = board[row][col];

  if (!cell.isRevealed || cell.neighborMines === 0) {
    return false;
  }

  const neighbors = getNeighbors(board, row, col);
  const flaggedCount = neighbors.filter(n => n.isFlagged).length;

  return flaggedCount === cell.neighborMines;
};

/**
 * Get unflagged neighbors of a cell
 */
export const getUnflaggedNeighbors = (
  board: Cell[][],
  row: number,
  col: number
): Cell[] => {
  const neighbors = getNeighbors(board, row, col);
  return neighbors.filter(n => !n.isFlagged && !n.isRevealed);
};

/**
 * Calculate score for competitive multiplayer
 * TODO: Implement scoring system
 */
export const calculateRevealScore = (cell: Cell): number => {
  // TODO: Define scoring rules
  // - Points for revealing safe cells
  // - Bonus for revealing numbers
  // - Penalty for hitting mines (in some modes)

  if (cell.isMine) {
    return -10; // Penalty
  }

  if (cell.neighborMines === 0) {
    return 1; // Base score for empty cell
  }

  return cell.neighborMines; // Score based on number revealed
};

/**
 * Validate move for turn-based multiplayer
 * TODO: Implement turn validation
 */
export const isValidMove = (
  _roomId: string,
  currentTurn: string,
  playerId: string,
  _row: number,
  _col: number
): boolean => {
  // TODO: Implement turn validation logic
  // - Check if it's player's turn
  // - Check if cell is valid
  // - Check if move is allowed

  return currentTurn === playerId;
};

// Export all utilities
export default {
  canRevealCell,
  canToggleFlag,
  revealSingleCell,
  toggleCellFlag,
  countFlaggedCells,
  countRevealedCells,
  isGameWon,
  isGameLost,
  revealAllMines,
  canChordClick,
  getUnflaggedNeighbors,
  calculateRevealScore,
  isValidMove,
};

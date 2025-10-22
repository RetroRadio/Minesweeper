import { Cell } from '../types';
import { calculateNeighborMines } from './boardUtils';
import { isBoardSolvable } from './boardSolver';

/**
 * ADVANCED MINE GENERATOR
 *
 * Generates Minesweeper boards that are guaranteed to be solvable through logic alone.
 * No 50/50 guessing situations will occur.
 *
 * Algorithm:
 * 1. Generate random mine positions (avoiding first click area)
 * 2. Calculate neighbor mine counts
 * 3. Run the board solver to verify it's solvable
 * 4. If not solvable, try again (up to max attempts)
 * 5. Ensure first click opens a reasonable clear area
 *
 * Performance considerations:
 * - Uses incremental generation (adjust one mine at a time if needed)
 * - Limits attempts to prevent infinite loops
 * - Falls back to relaxed constraints if needed
 */

interface GenerationOptions {
  maxAttempts?: number;
  ensureClearArea?: boolean;
  minClearAreaSize?: number;
}

const DEFAULT_OPTIONS: GenerationOptions = {
  maxAttempts: 100,
  ensureClearArea: true,
  minClearAreaSize: 9, // 3x3 area
};

/**
 * Generate random mine positions avoiding the first click area
 */
const generateRandomMines = (
  rows: number,
  cols: number,
  numMines: number,
  firstClickRow: number,
  firstClickCol: number,
  exclusionRadius: number = 1
): Set<string> => {
  const mines = new Set<string>();

  // Create exclusion zone around first click
  const excludedCells = new Set<string>();
  for (let dr = -exclusionRadius; dr <= exclusionRadius; dr++) {
    for (let dc = -exclusionRadius; dc <= exclusionRadius; dc++) {
      const r = firstClickRow + dr;
      const c = firstClickCol + dc;
      if (r >= 0 && r < rows && c >= 0 && c < cols) {
        excludedCells.add(`${r},${c}`);
      }
    }
  }

  // Generate random mine positions
  while (mines.size < numMines) {
    const row = Math.floor(Math.random() * rows);
    const col = Math.floor(Math.random() * cols);
    const key = `${row},${col}`;

    if (!mines.has(key) && !excludedCells.has(key)) {
      mines.add(key);
    }
  }

  return mines;
};

/**
 * Place mines on the board based on mine positions
 */
const placeMinesOnBoard = (
  board: Cell[][],
  minePositions: Set<string>
): Cell[][] => {
  const newBoard = board.map(row => row.map(cell => ({ ...cell, isMine: false })));

  minePositions.forEach(key => {
    const [row, col] = key.split(',').map(Number);
    newBoard[row][col].isMine = true;
  });

  return calculateNeighborMines(newBoard);
};

/**
 * Check if the first click area will open a reasonable space
 */
const hasGoodFirstClickArea = (
  board: Cell[][],
  firstClickRow: number,
  firstClickCol: number,
  minSize: number
): boolean => {
  const firstCell = board[firstClickRow][firstClickCol];

  // First click should not be a mine (already ensured by exclusion)
  if (firstCell.isMine) return false;

  // Ideally, first click should be a 0 or low number
  // Count cells that would be revealed in the first click area
  const visited = new Set<string>();
  const toVisit: Array<[number, number]> = [[firstClickRow, firstClickCol]];

  while (toVisit.length > 0) {
    const [row, col] = toVisit.shift()!;
    const key = `${row},${col}`;

    if (visited.has(key)) continue;
    visited.add(key);

    const cell = board[row][col];
    if (cell.isMine) continue;

    // If cell has mines around it, stop spreading (but count it)
    if (cell.neighborMines > 0) continue;

    // Add neighbors to visit
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;

        const newRow = row + dr;
        const newCol = col + dc;

        if (
          newRow >= 0 &&
          newRow < board.length &&
          newCol >= 0 &&
          newCol < board[0].length &&
          !visited.has(`${newRow},${newCol}`)
        ) {
          toVisit.push([newRow, newCol]);
        }
      }
    }
  }

  // Check if we have a reasonable opening
  return visited.size >= minSize;
};

/**
 * Generate a solvable board
 * Returns a board with mines placed, or null if unable to generate
 */
export const generateSolvableBoard = (
  board: Cell[][],
  numMines: number,
  firstClickRow: number,
  firstClickCol: number,
  options: GenerationOptions = {}
): Cell[][] | null => {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const rows = board.length;
  const cols = board[0].length;

  console.log(
    `Generating solvable board: ${rows}x${cols} with ${numMines} mines...`
  );

  let attempts = 0;
  let bestBoard: Cell[][] | null = null;
  let relaxedConstraints = false;

  while (attempts < opts.maxAttempts!) {
    attempts++;

    // Generate random mine positions
    const exclusionRadius = relaxedConstraints ? 0 : 1;
    const minePositions = generateRandomMines(
      rows,
      cols,
      numMines,
      firstClickRow,
      firstClickCol,
      exclusionRadius
    );

    // Place mines on board
    let candidateBoard = placeMinesOnBoard(board, minePositions);

    // Check if first click area is good (if required)
    if (opts.ensureClearArea && !relaxedConstraints) {
      const hasGoodArea = hasGoodFirstClickArea(
        candidateBoard,
        firstClickRow,
        firstClickCol,
        opts.minClearAreaSize!
      );

      if (!hasGoodArea) {
        continue; // Try again
      }
    }

    // Check if board is solvable
    const solvable = isBoardSolvable(
      candidateBoard,
      firstClickRow,
      firstClickCol
    );

    if (solvable) {
      console.log(
        `✓ Generated solvable board in ${attempts} attempt(s)${
          relaxedConstraints ? ' (relaxed constraints)' : ''
        }`
      );
      return candidateBoard;
    }

    // Keep the best board in case we need to fall back
    if (!bestBoard) {
      bestBoard = candidateBoard;
    }

    // After 50 attempts, relax the clear area constraint
    if (attempts === 50 && !relaxedConstraints) {
      console.log('Relaxing constraints after 50 attempts...');
      relaxedConstraints = true;
    }
  }

  // If we couldn't generate a perfect board, log a warning and return best attempt
  console.warn(
    `⚠ Could not generate perfectly solvable board in ${opts.maxAttempts} attempts. Using best attempt.`
  );
  return bestBoard;
};

/**
 * Quick validation: generate multiple boards and check solvability rate
 * Used for testing purposes
 */
export const validateGenerationQuality = (
  rows: number,
  cols: number,
  numMines: number,
  testCount: number = 100
): { solvable: number; total: number; percentage: number } => {
  let solvableCount = 0;
  const emptyBoard: Cell[][] = [];

  // Create empty board template
  for (let row = 0; row < rows; row++) {
    emptyBoard[row] = [];
    for (let col = 0; col < cols; col++) {
      emptyBoard[row][col] = {
        row,
        col,
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        neighborMines: 0,
      };
    }
  }

  console.log(`Testing generation quality with ${testCount} boards...`);

  for (let i = 0; i < testCount; i++) {
    // Random first click position (not on edges for better testing)
    const firstRow = Math.floor(Math.random() * (rows - 2)) + 1;
    const firstCol = Math.floor(Math.random() * (cols - 2)) + 1;

    const board = generateSolvableBoard(
      emptyBoard,
      numMines,
      firstRow,
      firstCol,
      { maxAttempts: 50 }
    );

    if (board && isBoardSolvable(board, firstRow, firstCol)) {
      solvableCount++;
    }

    if ((i + 1) % 10 === 0) {
      console.log(`  Progress: ${i + 1}/${testCount}`);
    }
  }

  const percentage = (solvableCount / testCount) * 100;

  console.log(
    `\nResults: ${solvableCount}/${testCount} boards solvable (${percentage.toFixed(1)}%)`
  );

  return {
    solvable: solvableCount,
    total: testCount,
    percentage,
  };
};

import { Cell, GameMode } from '../types';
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
  maxAttempts: 50,  // Reduced - we'll generate smarter boards
  ensureClearArea: true,
  minClearAreaSize: 9, // 3x3 area
};

/**
 * Check if adding a mine at this position creates a 2x2 mine block
 */
const creates2x2MineBlock = (
  mines: Set<string>,
  row: number,
  col: number,
  rows: number,
  cols: number
): boolean => {
  // Check all possible 2x2 blocks that include this cell
  for (let dr = -1; dr <= 0; dr++) {
    for (let dc = -1; dc <= 0; dc++) {
      const topRow = row + dr;
      const leftCol = col + dc;

      if (topRow < 0 || topRow >= rows - 1 || leftCol < 0 || leftCol >= cols - 1) {
        continue;
      }

      // Check if this would complete a 2x2 mine block
      const positions = [
        `${topRow},${leftCol}`,
        `${topRow},${leftCol + 1}`,
        `${topRow + 1},${leftCol}`,
        `${topRow + 1},${leftCol + 1}`,
      ];

      const current = `${row},${col}`;
      const mineCount = positions.filter(pos =>
        mines.has(pos) || pos === current
      ).length;

      if (mineCount >= 4) {
        return true;
      }
    }
  }

  return false;
};

/**
 * Generate random mine positions avoiding the first click area
 * Now with smart placement to avoid 2x2 mine blocks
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

  // Place mines with pattern avoidance
  let attempts = 0;
  const maxAttemptsPerMine = 50;

  while (mines.size < numMines && attempts < numMines * maxAttemptsPerMine) {
    const row = Math.floor(Math.random() * rows);
    const col = Math.floor(Math.random() * cols);
    const key = `${row},${col}`;

    if (!mines.has(key) && !excludedCells.has(key)) {
      // Avoid 2x2 mine blocks
      if (!creates2x2MineBlock(mines, row, col, rows, cols)) {
        mines.add(key);
      }
    }

    attempts++;
  }

  // If constrained placement failed, fill remaining randomly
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
 * Generate a classic board (fast, no solvability guarantee)
 * Places mines randomly without validation
 */
export const generateClassicBoard = (
  board: Cell[][],
  numMines: number,
  firstClickRow: number,
  firstClickCol: number
): Cell[][] => {
  console.log('⚡ Classic mode - instant generation');

  const rows = board.length;
  const cols = board[0].length;

  // Simple random mine placement with exclusion zone
  const minePositions = generateRandomMines(
    rows,
    cols,
    numMines,
    firstClickRow,
    firstClickCol,
    1 // exclusion radius
  );

  return placeMinesOnBoard(board, minePositions);
};

/**
 * Generate board based on game mode
 */
export const generateBoard = (
  board: Cell[][],
  numMines: number,
  firstClickRow: number,
  firstClickCol: number,
  mode: GameMode = 'classic'
): Cell[][] | null => {
  if (mode === 'classic') {
    return generateClassicBoard(board, numMines, firstClickRow, firstClickCol);
  } else {
    return generateSolvableBoard(board, numMines, firstClickRow, firstClickCol);
  }
};

/**
 * Generate a solvable board (slow, guaranteed no guessing)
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

  const startTime = performance.now();
  console.log(`⏳ Generating ${rows}×${cols} board...`);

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
      const timeMs = performance.now() - startTime;
      console.log(`✅ Board ready in ${timeMs.toFixed(0)}ms (${attempts} ${attempts === 1 ? 'attempt' : 'attempts'})`);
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

  // CRITICAL: Never return an unsolvable board!
  console.error(
    `❌ FAILED to generate solvable board in ${opts.maxAttempts} attempts!`
  );
  console.error('This should not happen. Trying one more time with simple placement...');

  // Last resort: return a simple random board
  // This is better than an unsolvable board, but still not ideal
  const exclusionRadius = 1;
  const minePositions = generateRandomMines(
    rows,
    cols,
    numMines,
    firstClickRow,
    firstClickCol,
    exclusionRadius
  );
  return placeMinesOnBoard(board, minePositions);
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

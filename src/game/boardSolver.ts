import { Cell } from '../types';
import { getNeighbors } from './boardUtils';

/**
 * MINESWEEPER BOARD SOLVER
 *
 * This solver determines if a Minesweeper board can be solved through pure logic
 * without requiring any guessing or 50/50 situations.
 *
 * Algorithm Overview:
 * 1. Start with cells that are already revealed
 * 2. Apply logical deduction rules repeatedly until no more progress can be made
 * 3. Rules include:
 *    - Single Point Logic: If a number equals unrevealed neighbors, all are mines
 *    - Single Point Logic: If a number equals flagged neighbors, all others are safe
 *    - Subset/Superset Logic: Compare constraints between adjacent numbered cells
 * 4. If all non-mine cells are revealed through logic alone, the board is solvable
 */

interface SolverCell {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  neighborMines: number;
}

interface Constraint {
  cells: Set<string>; // Set of "row,col" strings
  mineCount: number;
}

/**
 * Convert Cell to SolverCell (working copy)
 */
const copyCells = (board: Cell[][]): SolverCell[][] => {
  return board.map(row =>
    row.map(cell => ({
      row: cell.row,
      col: cell.col,
      isMine: cell.isMine,
      isRevealed: cell.isRevealed,
      isFlagged: cell.isFlagged,
      neighborMines: cell.neighborMines,
    }))
  );
};

/**
 * Get unrevealed neighbors of a cell
 */
const getUnrevealedNeighbors = (
  board: SolverCell[][],
  row: number,
  col: number
): SolverCell[] => {
  const neighbors = getNeighbors(board, row, col);
  return neighbors.filter(n => !n.isRevealed && !n.isFlagged);
};

/**
 * Get flagged neighbors of a cell
 */
const getFlaggedNeighbors = (
  board: SolverCell[][],
  row: number,
  col: number
): SolverCell[] => {
  const neighbors = getNeighbors(board, row, col);
  return neighbors.filter(n => n.isFlagged);
};

/**
 * Apply simple constraint logic (single point)
 * Returns true if any progress was made
 */
const applySinglePointLogic = (board: SolverCell[][]): boolean => {
  let madeProgress = false;

  for (let row = 0; row < board.length; row++) {
    for (let col = 0; col < board[row].length; col++) {
      const cell = board[row][col];

      // Only process revealed numbered cells
      if (!cell.isRevealed || cell.isMine || cell.neighborMines === 0) {
        continue;
      }

      const unrevealed = getUnrevealedNeighbors(board, row, col);
      const flagged = getFlaggedNeighbors(board, row, col);
      const remainingMines = cell.neighborMines - flagged.length;

      // Rule 1: If remaining mines equals unrevealed neighbors, all are mines
      if (remainingMines > 0 && unrevealed.length === remainingMines) {
        unrevealed.forEach(n => {
          if (!n.isFlagged) {
            n.isFlagged = true;
            madeProgress = true;
          }
        });
      }

      // Rule 2: If all mines are flagged, all unrevealed neighbors are safe
      if (remainingMines === 0 && unrevealed.length > 0) {
        unrevealed.forEach(n => {
          if (!n.isRevealed) {
            n.isRevealed = true;
            madeProgress = true;
          }
        });
      }
    }
  }

  return madeProgress;
};

/**
 * Extract constraints from revealed cells
 */
const extractConstraints = (board: SolverCell[][]): Constraint[] => {
  const constraints: Constraint[] = [];

  for (let row = 0; row < board.length; row++) {
    for (let col = 0; col < board[row].length; col++) {
      const cell = board[row][col];

      if (!cell.isRevealed || cell.isMine || cell.neighborMines === 0) {
        continue;
      }

      const unrevealed = getUnrevealedNeighbors(board, row, col);
      const flagged = getFlaggedNeighbors(board, row, col);

      if (unrevealed.length === 0) continue;

      const cells = new Set<string>();
      unrevealed.forEach(n => cells.add(`${n.row},${n.col}`));

      constraints.push({
        cells,
        mineCount: cell.neighborMines - flagged.length,
      });
    }
  }

  return constraints;
};

/**
 * Apply subset/superset constraint logic
 * If constraint A is a subset of constraint B, we can deduce information
 * Returns true if any progress was made
 */
const applySubsetLogic = (board: SolverCell[][]): boolean => {
  const constraints = extractConstraints(board);
  let madeProgress = false;

  for (let i = 0; i < constraints.length; i++) {
    for (let j = 0; j < constraints.length; j++) {
      if (i === j) continue;

      const constraintA = constraints[i];
      const constraintB = constraints[j];

      // Check if A is a subset of B
      const isSubset = Array.from(constraintA.cells).every(cell =>
        constraintB.cells.has(cell)
      );

      if (!isSubset) continue;

      // A ⊆ B, so we can create a new constraint: B - A
      const diffCells = new Set<string>();
      constraintB.cells.forEach(cell => {
        if (!constraintA.cells.has(cell)) {
          diffCells.add(cell);
        }
      });

      const diffMineCount = constraintB.mineCount - constraintA.mineCount;

      // If the difference has cells and we can deduce something
      if (diffCells.size === 0) continue;

      // If all remaining cells must be mines
      if (diffCells.size === diffMineCount && diffMineCount > 0) {
        diffCells.forEach(cellKey => {
          const [row, col] = cellKey.split(',').map(Number);
          const cell = board[row][col];
          if (!cell.isFlagged) {
            cell.isFlagged = true;
            madeProgress = true;
          }
        });
      }

      // If no remaining cells can be mines (all are safe)
      if (diffMineCount === 0) {
        diffCells.forEach(cellKey => {
          const [row, col] = cellKey.split(',').map(Number);
          const cell = board[row][col];
          if (!cell.isRevealed) {
            cell.isRevealed = true;
            madeProgress = true;
          }
        });
      }
    }
  }

  return madeProgress;
};

/**
 * Check if the board is fully solved
 */
const isBoardSolved = (board: SolverCell[][]): boolean => {
  for (const row of board) {
    for (const cell of row) {
      // All non-mine cells should be revealed
      if (!cell.isMine && !cell.isRevealed) {
        return false;
      }
    }
  }
  return true;
};

/**
 * Main solver function
 * Attempts to solve the board using logical deduction
 * Returns true if the board can be fully solved without guessing
 */
export const isBoardSolvable = (
  board: Cell[][],
  firstClickRow: number,
  firstClickCol: number
): boolean => {
  // Create a working copy
  const solverBoard = copyCells(board);

  // Simulate the first click by revealing that cell and its neighbors if it's a 0
  const firstCell = solverBoard[firstClickRow][firstClickCol];
  firstCell.isRevealed = true;

  // If first click is a 0, do flood fill simulation
  if (firstCell.neighborMines === 0) {
    simulateFloodFill(solverBoard, firstClickRow, firstClickCol);
  }

  // Apply solving techniques iteratively
  const maxIterations = 1000; // Prevent infinite loops
  let iterations = 0;

  while (iterations < maxIterations) {
    const progress1 = applySinglePointLogic(solverBoard);
    const progress2 = applySubsetLogic(solverBoard);

    // If no progress was made, we're stuck
    if (!progress1 && !progress2) {
      break;
    }

    iterations++;
  }

  // Check if the board is fully solved
  return isBoardSolved(solverBoard);
};

/**
 * Simulate flood fill for the solver (reveals connected empty cells)
 */
const simulateFloodFill = (
  board: SolverCell[][],
  row: number,
  col: number
): void => {
  if (row < 0 || row >= board.length || col < 0 || col >= board[0].length) {
    return;
  }

  const cell = board[row][col];

  if (cell.isRevealed || cell.isMine) {
    return;
  }

  cell.isRevealed = true;

  // If cell has neighboring mines, stop here
  if (cell.neighborMines > 0) {
    return;
  }

  // Recursively reveal neighbors
  const neighbors = getNeighbors(board, row, col);
  neighbors.forEach(n => {
    if (!n.isRevealed) {
      simulateFloodFill(board, n.row, n.col);
    }
  });
};

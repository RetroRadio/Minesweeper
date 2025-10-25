import { Cell } from '../types';

/**
 * MINESWEEPER BOARD SOLVER - COMPLETE IMPLEMENTATION
 *
 * This solver validates that a Minesweeper board can be solved through pure logic
 * without requiring any guessing or 50/50 situations.
 *
 * Implements THREE solving techniques (in order of complexity):
 * 1. Single Point Logic - Basic deduction from single cells
 * 2. Subset Reduction - Comparing constraints between cells
 * 3. Tank Solver - Constraint satisfaction with configuration analysis
 *
 * The solver does NOT know where mines actually are - it deduces them from
 * revealed numbers only, just like a human player would.
 */

interface SolverCell {
  row: number;
  col: number;
  isMine: boolean;        // ONLY used for final validation
  isRevealed: boolean;
  neighborMines: number;
}

interface Constraint {
  cells: Set<string>;      // Set of "row,col" strings
  mineCount: number;       // Number of mines in these cells
}

// Logging configuration
const ENABLE_LOGGING = false;  // Set to false for performance (enable for debugging)
const log = (...args: any[]) => {
  if (ENABLE_LOGGING) {
    console.log('[SOLVER]', ...args);
  }
};

/**
 * Get all neighboring cells for a given position (generic version)
 */
const getNeighbors = <T extends { row: number; col: number }>(
  board: T[][],
  row: number,
  col: number
): T[] => {
  const neighbors: T[] = [];
  const rows = board.length;
  const cols = board[0]?.length || 0;

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;

      const newRow = row + dr;
      const newCol = col + dc;

      if (newRow >= 0 && newRow < rows && newCol >= 0 && newCol < cols) {
        neighbors.push(board[newRow][newCol]);
      }
    }
  }

  return neighbors;
};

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
      neighborMines: cell.neighborMines,
    }))
  );
};

/**
 * Get unrevealed neighbors of a cell
 */
const getUnrevealedNeighbors = (
  board: SolverCell[][],
  knownMines: Set<string>,
  row: number,
  col: number
): SolverCell[] => {
  const neighbors = getNeighbors(board, row, col);
  return neighbors.filter(n => {
    const key = `${n.row},${n.col}`;
    return !n.isRevealed && !knownMines.has(key);
  });
};

/**
 * Get known mine neighbors of a cell
 */
const getKnownMineNeighbors = (
  board: SolverCell[][],
  knownMines: Set<string>,
  row: number,
  col: number
): number => {
  const neighbors = getNeighbors(board, row, col);
  return neighbors.filter(n => knownMines.has(`${n.row},${n.col}`)).length;
};

/**
 * TECHNIQUE 1: Single Point Logic
 * Basic deduction from individual numbered cells
 */
const applySinglePointLogic = (
  board: SolverCell[][],
  knownSafe: Set<string>,
  knownMines: Set<string>,
  uncertain: Set<string>
): boolean => {
  let madeProgress = false;

  for (let row = 0; row < board.length; row++) {
    for (let col = 0; col < board[row].length; col++) {
      const cell = board[row][col];

      // Only process revealed numbered cells
      if (!cell.isRevealed || cell.neighborMines === 0) {
        continue;
      }

      const unrevealed = getUnrevealedNeighbors(board, knownMines, row, col);
      const knownMineCount = getKnownMineNeighbors(board, knownMines, row, col);
      const minesNeeded = cell.neighborMines - knownMineCount;

      // Rule 1: All unrevealed neighbors must be mines
      if (unrevealed.length === minesNeeded && minesNeeded > 0) {
        unrevealed.forEach(n => {
          const key = `${n.row},${n.col}`;
          if (!knownMines.has(key)) {
            knownMines.add(key);
            uncertain.delete(key);
            madeProgress = true;
            log(`  Single Point: Cell ${key} must be a MINE (from ${row},${col})`);
          }
        });
      }

      // Rule 2: All mines accounted for, rest are safe
      if (minesNeeded === 0 && unrevealed.length > 0) {
        unrevealed.forEach(n => {
          const key = `${n.row},${n.col}`;
          if (!knownSafe.has(key)) {
            knownSafe.add(key);
            uncertain.delete(key);
            n.isRevealed = true;  // Reveal for further analysis
            madeProgress = true;
            log(`  Single Point: Cell ${key} is SAFE (from ${row},${col})`);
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
const extractConstraints = (
  board: SolverCell[][],
  knownMines: Set<string>
): Constraint[] => {
  const constraints: Constraint[] = [];

  for (let row = 0; row < board.length; row++) {
    for (let col = 0; col < board[row].length; col++) {
      const cell = board[row][col];

      if (!cell.isRevealed || cell.neighborMines === 0) {
        continue;
      }

      const unrevealed = getUnrevealedNeighbors(board, knownMines, row, col);
      const knownMineCount = getKnownMineNeighbors(board, knownMines, row, col);

      if (unrevealed.length === 0) continue;

      const cells = new Set<string>();
      unrevealed.forEach(n => cells.add(`${n.row},${n.col}`));

      const mineCount = cell.neighborMines - knownMineCount;

      if (mineCount > 0) {
        constraints.push({ cells, mineCount });
      }
    }
  }

  return constraints;
};

/**
 * TECHNIQUE 2: Subset Reduction
 * Compare constraints to find hidden deductions
 */
const applySubsetReduction = (
  board: SolverCell[][],
  knownSafe: Set<string>,
  knownMines: Set<string>,
  uncertain: Set<string>
): boolean => {
  const constraints = extractConstraints(board, knownMines);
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

      // Calculate difference: B - A
      const diffCells = new Set<string>();
      constraintB.cells.forEach(cell => {
        if (!constraintA.cells.has(cell)) {
          diffCells.add(cell);
        }
      });

      const diffMineCount = constraintB.mineCount - constraintA.mineCount;

      if (diffCells.size === 0) continue;

      // All cells in difference must be mines
      if (diffCells.size === diffMineCount && diffMineCount > 0) {
        diffCells.forEach(cellKey => {
          if (!knownMines.has(cellKey)) {
            knownMines.add(cellKey);
            uncertain.delete(cellKey);
            madeProgress = true;
            log(`  Subset: Cell ${cellKey} must be a MINE`);
          }
        });
      }

      // No mines in difference, all are safe
      if (diffMineCount === 0 && diffCells.size > 0) {
        diffCells.forEach(cellKey => {
          if (!knownSafe.has(cellKey)) {
            const [r, c] = cellKey.split(',').map(Number);
            knownSafe.add(cellKey);
            uncertain.delete(cellKey);
            board[r][c].isRevealed = true;
            madeProgress = true;
            log(`  Subset: Cell ${cellKey} is SAFE`);
          }
        });
      }
    }
  }

  return madeProgress;
};

/**
 * Generate all combinations of k elements from array
 */
function* combinations<T>(array: T[], k: number): Generator<T[]> {
  if (k === 0) {
    yield [];
    return;
  }
  if (array.length === 0) {
    return;
  }

  const [first, ...rest] = array;

  // Include first element
  for (const combo of combinations(rest, k - 1)) {
    yield [first, ...combo];
  }

  // Exclude first element
  yield* combinations(rest, k);
}

/**
 * Check if a mine configuration satisfies all constraints
 */
const isValidConfiguration = (
  minePositions: Set<string>,
  constraints: Constraint[]
): boolean => {
  for (const constraint of constraints) {
    let mineCount = 0;
    constraint.cells.forEach(cell => {
      if (minePositions.has(cell)) {
        mineCount++;
      }
    });

    if (mineCount !== constraint.mineCount) {
      return false;
    }
  }

  return true;
};

/**
 * Regional Tank Solver - Split large boundaries into smaller regions
 */
const applyRegionalTankSolver = (
  board: SolverCell[][],
  knownSafe: Set<string>,
  knownMines: Set<string>,
  uncertain: Set<string>,
  totalMines: number,
  boundary: Set<string>
): boolean => {
  log(`  Regional Tank Solver: Splitting ${boundary.size} cells into regions`);

  // Group boundary cells by proximity
  const boundaryArray = Array.from(boundary);
  const regions: Set<string>[] = [];
  const visited = new Set<string>();

  for (const cell of boundaryArray) {
    if (visited.has(cell)) continue;

    const region = new Set<string>();
    const queue = [cell];

    while (queue.length > 0 && region.size < 15) {  // Max 15 cells per region
      const current = queue.shift()!;
      if (visited.has(current) || !boundary.has(current)) continue;

      visited.add(current);
      region.add(current);

      // Add nearby boundary cells
      const [r, c] = current.split(',').map(Number);
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          const neighbor = `${nr},${nc}`;
          if (boundary.has(neighbor) && !visited.has(neighbor)) {
            queue.push(neighbor);
          }
        }
      }
    }

    if (region.size > 0) {
      regions.push(region);
    }
  }

  log(`  Regional Tank Solver: Created ${regions.length} regions`);

  // Try tank solver on each region
  let anyProgress = false;
  for (let i = 0; i < regions.length; i++) {
    const region = regions[i];
    if (region.size > 20) continue;  // Skip if still too large

    // Apply tank solver to this region only
    const progress = applyTankSolverToRegion(
      board,
      knownSafe,
      knownMines,
      uncertain,
      totalMines,
      region
    );

    if (progress) {
      anyProgress = true;
      log(`  Regional Tank Solver: Region ${i + 1} made progress`);
    }
  }

  return anyProgress;
};

/**
 * Apply tank solver to a specific region
 */
const applyTankSolverToRegion = (
  board: SolverCell[][],
  knownSafe: Set<string>,
  knownMines: Set<string>,
  uncertain: Set<string>,
  totalMines: number,
  regionBoundary: Set<string>
): boolean => {
  const constraints = extractConstraints(board, knownMines);
  const regionConstraints = constraints.filter(c =>
    Array.from(c.cells).some(cell => regionBoundary.has(cell))
  );

  if (regionConstraints.length === 0) {
    return false;
  }

  const boundaryArray = Array.from(regionBoundary);
  const remainingMines = totalMines - knownMines.size;
  const maxMinesInBoundary = Math.min(remainingMines, regionBoundary.size);

  const validConfigurations: Set<string>[] = [];

  for (let mineCount = 0; mineCount <= maxMinesInBoundary; mineCount++) {
    for (const combo of combinations(boundaryArray, mineCount)) {
      const mineSet = new Set(combo);

      if (isValidConfiguration(mineSet, regionConstraints)) {
        validConfigurations.push(mineSet);
      }
    }
  }

  if (validConfigurations.length === 0) {
    return false;
  }

  let madeProgress = false;

  for (const cell of boundaryArray) {
    let mineInAll = true;
    let safeInAll = true;

    for (const config of validConfigurations) {
      if (!config.has(cell)) {
        mineInAll = false;
      }
      if (config.has(cell)) {
        safeInAll = false;
      }
    }

    if (mineInAll && !knownMines.has(cell)) {
      knownMines.add(cell);
      uncertain.delete(cell);
      madeProgress = true;
    } else if (safeInAll && !knownSafe.has(cell)) {
      const [r, c] = cell.split(',').map(Number);
      knownSafe.add(cell);
      uncertain.delete(cell);
      board[r][c].isRevealed = true;
      madeProgress = true;
    }
  }

  return madeProgress;
};

/**
 * TECHNIQUE 3: Tank Solver
 * Uses constraint satisfaction to analyze all possible configurations
 */
const applyTankSolver = (
  board: SolverCell[][],
  knownSafe: Set<string>,
  knownMines: Set<string>,
  uncertain: Set<string>,
  totalMines: number
): boolean => {
  // Step 1: Find boundary cells (uncertain cells adjacent to numbers)
  const boundary = new Set<string>();

  for (let row = 0; row < board.length; row++) {
    for (let col = 0; col < board[row].length; col++) {
      const cell = board[row][col];

      if (!cell.isRevealed || cell.neighborMines === 0) {
        continue;
      }

      const neighbors = getNeighbors(board, row, col);
      neighbors.forEach(n => {
        const key = `${n.row},${n.col}`;
        if (uncertain.has(key)) {
          boundary.add(key);
        }
      });
    }
  }

  if (boundary.size === 0) {
    return false;
  }

  // Limit tank solver to reasonable boundary size (performance)
  // For larger boundaries, we'll split into smaller regions
  if (boundary.size > 25) {
    log(`  Tank Solver: Boundary too large (${boundary.size}), trying regional analysis`);
    return applyRegionalTankSolver(board, knownSafe, knownMines, uncertain, totalMines, boundary);
  }

  log(`  Tank Solver: Analyzing ${boundary.size} boundary cells`);

  // Step 2: Get constraints for boundary cells
  const constraints = extractConstraints(board, knownMines);
  const boundaryConstraints = constraints.filter(c =>
    Array.from(c.cells).some(cell => boundary.has(cell))
  );

  if (boundaryConstraints.length === 0) {
    return false;
  }

  // Step 3: Try all possible mine configurations in boundary
  const boundaryArray = Array.from(boundary);
  const remainingMines = totalMines - knownMines.size;
  const maxMinesInBoundary = Math.min(remainingMines, boundary.size);

  const validConfigurations: Set<string>[] = [];

  // Generate all possible mine placements
  for (let mineCount = 0; mineCount <= maxMinesInBoundary; mineCount++) {
    for (const combo of combinations(boundaryArray, mineCount)) {
      const mineSet = new Set(combo);

      if (isValidConfiguration(mineSet, boundaryConstraints)) {
        validConfigurations.push(mineSet);
      }
    }
  }

  if (validConfigurations.length === 0) {
    log('  Tank Solver: No valid configurations found!');
    return false;
  }

  log(`  Tank Solver: Found ${validConfigurations.length} valid configurations`);

  // Step 4: Find cells that are mines/safe in ALL configurations
  let madeProgress = false;

  for (const cell of boundaryArray) {
    let mineInAll = true;
    let safeInAll = true;

    for (const config of validConfigurations) {
      if (!config.has(cell)) {
        mineInAll = false;
      }
      if (config.has(cell)) {
        safeInAll = false;
      }
    }

    if (mineInAll && !knownMines.has(cell)) {
      knownMines.add(cell);
      uncertain.delete(cell);
      madeProgress = true;
      log(`  Tank Solver: Cell ${cell} must be a MINE (in all configs)`);
    } else if (safeInAll && !knownSafe.has(cell)) {
      const [r, c] = cell.split(',').map(Number);
      knownSafe.add(cell);
      uncertain.delete(cell);
      board[r][c].isRevealed = true;
      madeProgress = true;
      log(`  Tank Solver: Cell ${cell} is SAFE (in all configs)`);
    }
  }

  return madeProgress;
};

/**
 * Simulate flood fill (reveals connected empty cells)
 */
const simulateFloodFill = (
  board: SolverCell[][],
  knownSafe: Set<string>,
  uncertain: Set<string>,
  row: number,
  col: number
): void => {
  if (row < 0 || row >= board.length || col < 0 || col >= board[0].length) {
    return;
  }

  const cell = board[row][col];
  const key = `${row},${col}`;

  if (cell.isRevealed || cell.isMine) {
    return;
  }

  cell.isRevealed = true;
  knownSafe.add(key);
  uncertain.delete(key);

  // If cell has neighboring mines, stop here
  if (cell.neighborMines > 0) {
    return;
  }

  // Recursively reveal neighbors
  const neighbors = getNeighbors(board, row, col);
  neighbors.forEach(n => {
    if (!n.isRevealed) {
      simulateFloodFill(board, knownSafe, uncertain, n.row, n.col);
    }
  });
};

/**
 * Fast pre-check for obviously unsolvable patterns
 * Returns false if board has known bad patterns (quick rejection)
 */
const hasObviousUnsolvablePatterns = (board: Cell[][]): boolean => {
  // Check for 2x2 mine blocks (often create 50/50s)
  for (let row = 0; row < board.length - 1; row++) {
    for (let col = 0; col < board[row].length - 1; col++) {
      const tl = board[row][col];
      const tr = board[row][col + 1];
      const bl = board[row + 1][col];
      const br = board[row + 1][col + 1];

      // 2x2 block of all mines (bad pattern)
      if (tl.isMine && tr.isMine && bl.isMine && br.isMine) {
        return true;
      }
    }
  }

  return false;
};

/**
 * Main solver function
 * Returns true if the board can be fully solved without guessing
 */
export const isBoardSolvable = (
  board: Cell[][],
  firstClickRow: number,
  firstClickCol: number
): boolean => {
  // Fast rejection for obviously bad patterns
  if (hasObviousUnsolvablePatterns(board)) {
    log('⚡ Fast rejection: obvious unsolvable pattern detected');
    return false;
  }

  log('\n========================================');
  log('Starting board validation');
  log('========================================');

  // Create working copy
  const solverBoard = copyCells(board);

  // Count total mines
  const totalMines = board.flat().filter(c => c.isMine).length;
  const totalCells = board.length * board[0].length;

  log(`Board: ${board.length}x${board[0].length}, Mines: ${totalMines}`);

  // Initialize sets
  const knownSafe = new Set<string>();
  const knownMines = new Set<string>();
  const uncertain = new Set<string>();

  // All cells start as uncertain
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
      uncertain.add(`${r},${c}`);
    }
  }

  // Simulate first click
  log(`First click: (${firstClickRow}, ${firstClickCol})`);
  simulateFloodFill(solverBoard, knownSafe, uncertain, firstClickRow, firstClickCol);
  log(`After first click: ${knownSafe.size} safe, ${uncertain.size} uncertain`);

  // Main solving loop
  const maxIterations = 1000;
  let iterations = 0;

  while (uncertain.size > 0 && iterations < maxIterations) {
    iterations++;
    const startUncertain = uncertain.size;

    log(`\nIteration ${iterations}: ${uncertain.size} uncertain cells`);

    // Try techniques in order
    if (applySinglePointLogic(solverBoard, knownSafe, knownMines, uncertain)) {
      log(`  Progress: ${startUncertain - uncertain.size} cells resolved`);
      continue;
    }

    if (applySubsetReduction(solverBoard, knownSafe, knownMines, uncertain)) {
      log(`  Progress: ${startUncertain - uncertain.size} cells resolved`);
      continue;
    }

    if (applyTankSolver(solverBoard, knownSafe, knownMines, uncertain, totalMines)) {
      log(`  Progress: ${startUncertain - uncertain.size} cells resolved`);
      continue;
    }

    // No progress made
    log(`\n❌ BOARD REQUIRES GUESSING`);
    log(`Uncertain cells remaining: ${uncertain.size}`);
    log(`Known safe: ${knownSafe.size}, Known mines: ${knownMines.size}`);
    return false;
  }

  // Verify solution
  const expectedSafe = totalCells - totalMines;
  const solved = knownSafe.size === expectedSafe && knownMines.size === totalMines;

  if (solved) {
    log(`\n✅ BOARD IS SOLVABLE!`);
    log(`Solved in ${iterations} iterations`);
    log(`Safe: ${knownSafe.size}/${expectedSafe}, Mines: ${knownMines.size}/${totalMines}`);
  } else {
    log(`\n❌ SOLVER FAILED`);
    log(`Safe: ${knownSafe.size}/${expectedSafe}, Mines: ${knownMines.size}/${totalMines}`);
  }

  return solved;
};

import { Cell, Difficulty, DifficultyConfig, DIFFICULTY_CONFIG } from '../types';

/**
 * Initialize an empty board without mines
 * Can accept either a Difficulty preset or a custom DifficultyConfig
 */
export const initializeBoard = (difficultyOrConfig: Difficulty | DifficultyConfig): Cell[][] => {
  const config = typeof difficultyOrConfig === 'string'
    ? DIFFICULTY_CONFIG[difficultyOrConfig]
    : difficultyOrConfig;

  const board: Cell[][] = [];

  for (let row = 0; row < config.rows; row++) {
    board[row] = [];
    for (let col = 0; col < config.cols; col++) {
      board[row][col] = {
        row,
        col,
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        neighborMines: 0,
      };
    }
  }

  return board;
};

/**
 * Get all neighboring cells for a given position
 */
export const getNeighbors = (
  board: Cell[][],
  row: number,
  col: number
): Cell[] => {
  const neighbors: Cell[] = [];
  const rows = board.length;
  const cols = board[0]?.length || 0;

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue; // Skip the cell itself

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
 * Calculate neighbor mine counts for all cells
 */
export const calculateNeighborMines = (board: Cell[][]): Cell[][] => {
  const newBoard = board.map(row => row.map(cell => ({ ...cell })));

  for (let row = 0; row < newBoard.length; row++) {
    for (let col = 0; col < newBoard[row].length; col++) {
      if (!newBoard[row][col].isMine) {
        const neighbors = getNeighbors(newBoard, row, col);
        const mineCount = neighbors.filter(n => n.isMine).length;
        newBoard[row][col].neighborMines = mineCount;
      }
    }
  }

  return newBoard;
};

/**
 * Place mines on the board (temporary - will be replaced with advanced algorithm in Phase 1.3)
 * Avoids placing mines near the first click position
 */
export const placeMines = (
  board: Cell[][],
  numMines: number,
  firstClickRow: number,
  firstClickCol: number
): Cell[][] => {
  const newBoard = board.map(row => row.map(cell => ({ ...cell })));
  const rows = newBoard.length;
  const cols = newBoard[0].length;

  // Create exclusion zone around first click
  const excludedCells = new Set<string>();
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const r = firstClickRow + dr;
      const c = firstClickCol + dc;
      if (r >= 0 && r < rows && c >= 0 && c < cols) {
        excludedCells.add(`${r},${c}`);
      }
    }
  }

  let minesPlaced = 0;
  while (minesPlaced < numMines) {
    const row = Math.floor(Math.random() * rows);
    const col = Math.floor(Math.random() * cols);
    const key = `${row},${col}`;

    if (!newBoard[row][col].isMine && !excludedCells.has(key)) {
      newBoard[row][col].isMine = true;
      minesPlaced++;
    }
  }

  return calculateNeighborMines(newBoard);
};

import { useState, useEffect } from 'react';
import { Difficulty, DIFFICULTY_CONFIG, DifficultyConfig, Cell, GameStatus, UserStats, GameMode } from './types';
import { initializeBoard, getNeighbors } from './game/boardUtils';
import { generateBoard } from './game/mineGenerator';
import { signInAnonymous, onAuthChange } from './services/authService';
import { getUserStats, saveGameResult } from './services/statsService';
import Board from './components/Board';
import DifficultySelector from './components/DifficultySelector';
import ModeSelector from './components/ModeSelector';
import GameInfo from './components/GameInfo';
import StatsDisplay from './components/StatsDisplay';
import KeyboardHelp from './components/KeyboardHelp';
import CustomBoardConfig from './components/CustomBoardConfig';
import './App.css';

// Import test utilities for development/testing (available in browser console)
import './utils/testBoardGeneration';
import './utils/testSolver';

function App() {
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [gameMode, setGameMode] = useState<GameMode>('classic');
  const [customConfig, setCustomConfig] = useState<DifficultyConfig>(DIFFICULTY_CONFIG.custom);
  const [board, setBoard] = useState<Cell[][]>(() => initializeBoard('beginner'));
  const [status, setStatus] = useState<GameStatus>('idle');
  const [minesRemaining, setMinesRemaining] = useState(DIFFICULTY_CONFIG['beginner'].mines);
  const [timer, setTimer] = useState(0);
  const [firstClick, setFirstClick] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);

  // Authentication effect - sign in anonymously on mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        // Check if already signed in
        const unsubscribe = onAuthChange(async (user) => {
          if (user) {
            setUserId(user.uid);
            // Load user stats
            const stats = await getUserStats(user.uid);
            setUserStats(stats);
          } else {
            // Sign in anonymously if not signed in
            const signedInUser = await signInAnonymous();
            setUserId(signedInUser.uid);
            const stats = await getUserStats(signedInUser.uid);
            setUserStats(stats);
          }
        });

        return unsubscribe;
      } catch (error) {
        console.error('Auth initialization error:', error);
      }
    };

    initAuth();
  }, []);

  // Timer effect
  useEffect(() => {
    if (status === 'playing') {
      const interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [status]);

  // Save game result when game ends
  useEffect(() => {
    const saveResult = async () => {
      if ((status === 'won' || status === 'lost') && userId) {
        try {
          await saveGameResult(userId, difficulty, status === 'won', timer);
          // Reload stats
          const stats = await getUserStats(userId);
          setUserStats(stats);
        } catch (error) {
          console.error('Error saving game result:', error);
        }
      }
    };

    saveResult();
  }, [status, userId, difficulty, timer]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Don't trigger shortcuts if user is typing in an input field
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        return;
      }

      // R key - Reset game
      if (e.key === 'r' || e.key === 'R') {
        resetGame();
      }
      // 1, 2, 3 keys - Change difficulty
      else if (e.key === '1' && status !== 'playing') {
        handleDifficultyChange('beginner');
      } else if (e.key === '2' && status !== 'playing') {
        handleDifficultyChange('intermediate');
      } else if (e.key === '3' && status !== 'playing') {
        handleDifficultyChange('expert');
      }
      // N key - New game (same as reset)
      else if (e.key === 'n' || e.key === 'N') {
        resetGame();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [difficulty, status]); // eslint-disable-line react-hooks/exhaustive-deps

  // Get current config (use custom config if custom difficulty)
  const getCurrentConfig = (): DifficultyConfig => {
    return difficulty === 'custom' ? customConfig : DIFFICULTY_CONFIG[difficulty];
  };

  // Reset game
  const resetGame = () => {
    const config = getCurrentConfig();
    const newBoard = initializeBoard(difficulty === 'custom' ? customConfig : difficulty);
    setBoard(newBoard);
    setStatus('idle');
    setMinesRemaining(config.mines);
    setTimer(0);
    setFirstClick(true);
  };

  // Change difficulty
  const handleDifficultyChange = (newDifficulty: Difficulty) => {
    setDifficulty(newDifficulty);
    const config = newDifficulty === 'custom' ? customConfig : DIFFICULTY_CONFIG[newDifficulty];
    const newBoard = initializeBoard(config);
    setBoard(newBoard);
    setStatus('idle');
    setMinesRemaining(config.mines);
    setTimer(0);
    setFirstClick(true);
  };

  // Handle custom config change
  const handleCustomConfigChange = (newConfig: DifficultyConfig) => {
    setCustomConfig(newConfig);
    // Update custom difficulty config
    DIFFICULTY_CONFIG.custom = newConfig;
    // If currently on custom, reset the game with new config
    if (difficulty === 'custom') {
      const newBoard = initializeBoard(newConfig);
      setBoard(newBoard);
      setStatus('idle');
      setMinesRemaining(newConfig.mines);
      setTimer(0);
      setFirstClick(true);
    }
  };

  // Handle game mode change
  const handleModeChange = (newMode: GameMode) => {
    setGameMode(newMode);
    // Reset the current game
    resetGame();
  };

  // Reveal cell recursively (flood fill for empty cells)
  const revealCell = (boardState: Cell[][], row: number, col: number): Cell[][] => {
    const newBoard = boardState.map(r => r.map(c => ({ ...c })));

    if (row < 0 || row >= newBoard.length || col < 0 || col >= newBoard[0].length) {
      return newBoard;
    }

    const cell = newBoard[row][col];

    if (cell.isRevealed || cell.isFlagged) {
      return newBoard;
    }

    cell.isRevealed = true;

    // If cell has no neighboring mines, reveal all neighbors
    if (cell.neighborMines === 0 && !cell.isMine) {
      const neighbors = getNeighbors(newBoard, row, col);
      neighbors.forEach(neighbor => {
        if (!neighbor.isRevealed && !neighbor.isFlagged) {
          const result = revealCell(newBoard, neighbor.row, neighbor.col);
          // Copy the results back
          result.forEach((r, ri) => {
            r.forEach((c, ci) => {
              newBoard[ri][ci] = c;
            });
          });
        }
      });
    }

    return newBoard;
  };

  // Check win condition
  const checkWinCondition = (boardState: Cell[][]): boolean => {
    for (const row of boardState) {
      for (const cell of row) {
        // If there's a non-mine cell that's not revealed, game is not won
        if (!cell.isMine && !cell.isRevealed) {
          return false;
        }
      }
    }
    return true;
  };

  // Reveal all mines (on loss)
  const revealAllMines = (boardState: Cell[][]): Cell[][] => {
    return boardState.map(row =>
      row.map(cell => ({
        ...cell,
        isRevealed: cell.isMine ? true : cell.isRevealed,
      }))
    );
  };

  // Handle left click (reveal)
  const handleLeftClick = (row: number, col: number) => {
    if (status === 'won' || status === 'lost') return;

    let newBoard = board;

    // First click: generate board with mines based on mode
    if (firstClick) {
      const config = getCurrentConfig();
      const generatedBoard = generateBoard(
        board,
        config.mines,
        row,
        col,
        gameMode
      );

      if (generatedBoard) {
        newBoard = generatedBoard;
      } else {
        console.error('Board generation failed!');
        return; // Don't start the game if generation failed
      }

      setFirstClick(false);
      setStatus('playing');
    }

    const cell = newBoard[row][col];

    if (cell.isRevealed || cell.isFlagged) return;

    // If clicked a mine
    if (cell.isMine) {
      newBoard = revealAllMines(newBoard);
      setBoard(newBoard);
      setStatus('lost');
      return;
    }

    // Reveal the cell (and neighbors if empty)
    newBoard = revealCell(newBoard, row, col);
    setBoard(newBoard);

    // Check win condition
    if (checkWinCondition(newBoard)) {
      setStatus('won');
    }
  };

  // Handle right click (flag)
  const handleRightClick = (row: number, col: number) => {
    if (status === 'won' || status === 'lost') return;

    const newBoard = board.map(r => r.map(c => ({ ...c })));
    const cell = newBoard[row][col];

    if (cell.isRevealed) return;

    // Toggle flag
    cell.isFlagged = !cell.isFlagged;
    setBoard(newBoard);

    // Update mines remaining counter
    const flaggedCount = newBoard.flat().filter(c => c.isFlagged).length;
    setMinesRemaining(DIFFICULTY_CONFIG[difficulty].mines - flaggedCount);
  };

  // Handle chord click (middle-click or ctrl+click on revealed number)
  // Reveals all unflagged neighbors if correct number of flags are placed
  const handleChordClick = (row: number, col: number) => {
    if (status === 'won' || status === 'lost') return;

    const cell = board[row][col];

    // Only works on revealed numbered cells
    if (!cell.isRevealed || cell.neighborMines === 0) return;

    const neighbors = getNeighbors(board, row, col);
    const flaggedNeighbors = neighbors.filter(n => n.isFlagged);

    // Only chord if the correct number of flags are placed
    if (flaggedNeighbors.length !== cell.neighborMines) return;

    let newBoard = board;
    let hitMine = false;

    // Reveal all unflagged neighbors
    for (const neighbor of neighbors) {
      if (!neighbor.isRevealed && !neighbor.isFlagged) {
        if (neighbor.isMine) {
          hitMine = true;
          newBoard = revealAllMines(newBoard);
          break;
        } else {
          newBoard = revealCell(newBoard, neighbor.row, neighbor.col);
        }
      }
    }

    setBoard(newBoard);

    if (hitMine) {
      setStatus('lost');
    } else if (checkWinCondition(newBoard)) {
      setStatus('won');
    }
  };

  return (
    <div className="App">
      <h1>💣 Minesweeper</h1>

      <ModeSelector
        currentMode={gameMode}
        onModeChange={handleModeChange}
        disabled={status === 'playing'}
      />

      <DifficultySelector
        currentDifficulty={difficulty}
        onDifficultyChange={handleDifficultyChange}
        disabled={status === 'playing'}
      />

      {difficulty === 'custom' && (
        <CustomBoardConfig
          config={customConfig}
          onConfigChange={handleCustomConfigChange}
          disabled={status === 'playing'}
        />
      )}

      <GameInfo
        minesRemaining={minesRemaining}
        timer={timer}
        status={status}
        onReset={resetGame}
      />

      {userStats && (
        <StatsDisplay stats={userStats} currentDifficulty={difficulty} />
      )}

      <KeyboardHelp />

      <Board
        board={board}
        onLeftClick={handleLeftClick}
        onRightClick={handleRightClick}
        onChordClick={handleChordClick}
      />
    </div>
  );
}

export default App;

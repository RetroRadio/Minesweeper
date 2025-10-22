import { GameStatus } from '../types';
import './GameInfo.css';

interface GameInfoProps {
  minesRemaining: number;
  timer: number;
  status: GameStatus;
  onReset: () => void;
}

const GameInfo = ({ minesRemaining, timer, status, onReset }: GameInfoProps) => {
  const getStatusEmoji = () => {
    switch (status) {
      case 'won':
        return '😎';
      case 'lost':
        return '😵';
      case 'playing':
        return '😮';
      default:
        return '🙂';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'won':
        return 'You Won!';
      case 'lost':
        return 'Game Over';
      default:
        return '';
    }
  };

  return (
    <div className="game-info">
      <div className="info-panel">
        <div className="counter">
          <span className="label">💣 Mines:</span>
          <span className="value">{minesRemaining}</span>
        </div>

        <button className="reset-btn" onClick={onReset}>
          {getStatusEmoji()}
        </button>

        <div className="counter">
          <span className="label">⏱️ Time:</span>
          <span className="value">{timer}s</span>
        </div>
      </div>

      {status !== 'idle' && status !== 'playing' && (
        <div className={`status-message ${status}`}>
          {getStatusText()}
        </div>
      )}
    </div>
  );
};

export default GameInfo;

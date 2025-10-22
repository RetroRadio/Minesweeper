import { UserStats, Difficulty } from '../types';
import './StatsDisplay.css';

interface StatsDisplayProps {
  stats: UserStats;
  currentDifficulty: Difficulty;
}

const StatsDisplay = ({ stats, currentDifficulty }: StatsDisplayProps) => {
  const difficultyStats = stats[currentDifficulty];

  const formatTime = (seconds: number | null): string => {
    if (seconds === null) return '--';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}:${secs.toString().padStart(2, '0')}` : `${secs}s`;
  };

  const getWinRate = (): string => {
    if (difficultyStats.gamesPlayed === 0) return '0%';
    return `${Math.round((difficultyStats.gamesWon / difficultyStats.gamesPlayed) * 100)}%`;
  };

  return (
    <div className="stats-display">
      <h3>Your Stats ({currentDifficulty})</h3>
      <div className="stats-grid">
        <div className="stat-item">
          <span className="stat-label">Games Played:</span>
          <span className="stat-value">{difficultyStats.gamesPlayed}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Games Won:</span>
          <span className="stat-value">{difficultyStats.gamesWon}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Win Rate:</span>
          <span className="stat-value">{getWinRate()}</span>
        </div>
        <div className="stat-item highlight">
          <span className="stat-label">🏆 Best Time:</span>
          <span className="stat-value">{formatTime(difficultyStats.bestTime)}</span>
        </div>
      </div>
    </div>
  );
};

export default StatsDisplay;

import { GameMode } from '../types';
import './ModeSelector.css';

interface ModeSelectorProps {
  currentMode: GameMode;
  onModeChange: (mode: GameMode) => void;
  disabled?: boolean;
}

const ModeSelector = ({ currentMode, onModeChange, disabled }: ModeSelectorProps) => {
  return (
    <div className="mode-selector">
      <label className="mode-label">Game Mode:</label>
      <div className="mode-buttons">
        <button
          className={`mode-button ${currentMode === 'classic' ? 'active' : ''}`}
          onClick={() => onModeChange('classic')}
          disabled={disabled}
        >
          ⚡ Classic
          <span className="mode-description">Fast • May require guessing</span>
        </button>
        <button
          className={`mode-button ${currentMode === 'noGuess' ? 'active' : ''}`}
          onClick={() => onModeChange('noGuess')}
          disabled={disabled}
        >
          🧠 No Guess
          <span className="mode-description">Slower • Solvable by logic</span>
        </button>
      </div>
    </div>
  );
};

export default ModeSelector;

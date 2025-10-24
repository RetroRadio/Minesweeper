import { Difficulty } from '../types';
import './DifficultySelector.css';

interface DifficultySelectorProps {
  currentDifficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  disabled?: boolean;
}

const DifficultySelector = ({
  currentDifficulty,
  onDifficultyChange,
  disabled = false,
}: DifficultySelectorProps) => {
  const difficulties: { value: Difficulty; label: string }[] = [
    { value: 'beginner', label: 'Beginner (9×9)' },
    { value: 'intermediate', label: 'Intermediate (16×16)' },
    { value: 'expert', label: 'Expert (30×16)' },
    { value: 'custom', label: 'Custom' },
  ];

  return (
    <div className="difficulty-selector">
      <label>Difficulty: </label>
      {difficulties.map(({ value, label }) => (
        <button
          key={value}
          className={`difficulty-btn ${currentDifficulty === value ? 'active' : ''} ${value === 'custom' ? 'custom-btn' : ''}`}
          onClick={() => onDifficultyChange(value)}
          disabled={disabled}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

export default DifficultySelector;

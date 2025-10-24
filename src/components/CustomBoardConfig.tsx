import { useState, useEffect } from 'react';
import { CUSTOM_BOARD_LIMITS, DifficultyConfig } from '../types';
import './CustomBoardConfig.css';

interface CustomBoardConfigProps {
  config: DifficultyConfig;
  onConfigChange: (config: DifficultyConfig) => void;
  disabled?: boolean;
}

const CustomBoardConfig = ({ config, onConfigChange, disabled }: CustomBoardConfigProps) => {
  const [rows, setRows] = useState(config.rows);
  const [cols, setCols] = useState(config.cols);
  const [mines, setMines] = useState(config.mines);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setRows(config.rows);
    setCols(config.cols);
    setMines(config.mines);
  }, [config]);

  const handleRowsChange = (value: string) => {
    // Allow empty or partial input during typing
    if (value === '' || value === '0') {
      setRows(CUSTOM_BOARD_LIMITS.MIN_ROWS);
      return;
    }

    const numValue = Number(value);
    if (isNaN(numValue)) return;

    const newRows = Math.max(CUSTOM_BOARD_LIMITS.MIN_ROWS, Math.min(CUSTOM_BOARD_LIMITS.MAX_ROWS, numValue));
    setRows(newRows);

    // Adjust mines if needed
    const maxMines = CUSTOM_BOARD_LIMITS.getMaxMines(newRows, cols);
    if (mines > maxMines) {
      setMines(maxMines);
    }
  };

  const handleColsChange = (value: string) => {
    // Allow empty or partial input during typing
    if (value === '' || value === '0') {
      setCols(CUSTOM_BOARD_LIMITS.MIN_COLS);
      return;
    }

    const numValue = Number(value);
    if (isNaN(numValue)) return;

    const newCols = Math.max(CUSTOM_BOARD_LIMITS.MIN_COLS, Math.min(CUSTOM_BOARD_LIMITS.MAX_COLS, numValue));
    setCols(newCols);

    // Adjust mines if needed
    const maxMines = CUSTOM_BOARD_LIMITS.getMaxMines(rows, newCols);
    if (mines > maxMines) {
      setMines(maxMines);
    }
  };

  const handleMinesChange = (value: string) => {
    // Allow empty or partial input during typing
    if (value === '' || value === '0') {
      setMines(CUSTOM_BOARD_LIMITS.MIN_MINES);
      return;
    }

    const numValue = Number(value);
    if (isNaN(numValue)) return;

    const maxMines = CUSTOM_BOARD_LIMITS.getMaxMines(rows, cols);
    const newMines = Math.max(CUSTOM_BOARD_LIMITS.MIN_MINES, Math.min(maxMines, numValue));
    setMines(newMines);
  };

  const handleApply = () => {
    onConfigChange({ rows, cols, mines });
    setIsOpen(false);
  };

  const maxMines = CUSTOM_BOARD_LIMITS.getMaxMines(rows, cols);
  const totalCells = rows * cols;

  return (
    <div className="custom-board-config">
      <button
        className="custom-config-toggle"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
      >
        ⚙️ Custom Board Settings
      </button>

      {isOpen && (
        <div className="custom-config-panel" onClick={(e) => e.stopPropagation()}>
          <h3>Custom Board Configuration</h3>

          <div className="config-grid">
            <div className="config-field">
              <label htmlFor="rows">Rows</label>
              <input
                id="rows"
                type="number"
                min={CUSTOM_BOARD_LIMITS.MIN_ROWS}
                max={CUSTOM_BOARD_LIMITS.MAX_ROWS}
                value={rows}
                onChange={(e) => handleRowsChange(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                disabled={disabled}
              />
              <span className="field-hint">
                {CUSTOM_BOARD_LIMITS.MIN_ROWS}-{CUSTOM_BOARD_LIMITS.MAX_ROWS}
              </span>
            </div>

            <div className="config-field">
              <label htmlFor="cols">Columns</label>
              <input
                id="cols"
                type="number"
                min={CUSTOM_BOARD_LIMITS.MIN_COLS}
                max={CUSTOM_BOARD_LIMITS.MAX_COLS}
                value={cols}
                onChange={(e) => handleColsChange(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                disabled={disabled}
              />
              <span className="field-hint">
                {CUSTOM_BOARD_LIMITS.MIN_COLS}-{CUSTOM_BOARD_LIMITS.MAX_COLS}
              </span>
            </div>

            <div className="config-field">
              <label htmlFor="mines">Mines</label>
              <input
                id="mines"
                type="number"
                min={CUSTOM_BOARD_LIMITS.MIN_MINES}
                max={maxMines}
                value={mines}
                onChange={(e) => handleMinesChange(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                disabled={disabled}
              />
              <span className="field-hint">1-{maxMines}</span>
            </div>
          </div>

          <div className="config-info">
            <p>
              <strong>Total Cells:</strong> {totalCells.toLocaleString()}
            </p>
            <p>
              <strong>Mine Density:</strong> {((mines / totalCells) * 100).toFixed(1)}%
            </p>
          </div>

          {totalCells > 10000 && (
            <div className="warning-message">
              ⚠️ Large boards may take longer to generate and could impact performance.
            </div>
          )}

          <div className="config-actions">
            <button onClick={handleApply} disabled={disabled}>
              Apply Configuration
            </button>
            <button onClick={() => setIsOpen(false)} disabled={disabled}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomBoardConfig;

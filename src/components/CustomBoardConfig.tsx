import { useState, useEffect } from 'react';
import { CUSTOM_BOARD_LIMITS, DifficultyConfig } from '../types';
import './CustomBoardConfig.css';

interface CustomBoardConfigProps {
  config: DifficultyConfig;
  onConfigChange: (config: DifficultyConfig) => void;
  disabled?: boolean;
}

const CustomBoardConfig = ({ config, onConfigChange, disabled }: CustomBoardConfigProps) => {
  const [rows, setRows] = useState<number | string>(config.rows);
  const [cols, setCols] = useState<number | string>(config.cols);
  const [mines, setMines] = useState<number | string>(config.mines);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setRows(config.rows);
    setCols(config.cols);
    setMines(config.mines);
  }, [config]);

  const handleRowsChange = (value: string) => {
    // Allow empty string for clearing
    if (value === '') {
      setRows('');
      return;
    }

    const numValue = Number(value);
    if (isNaN(numValue)) return;

    // Allow any number while typing, clamp later on apply
    setRows(numValue);

    // Adjust mines if needed based on valid number
    const rowsNum = typeof rows === 'string' ? CUSTOM_BOARD_LIMITS.MIN_ROWS : rows;
    const colsNum = typeof cols === 'string' ? CUSTOM_BOARD_LIMITS.MIN_COLS : cols;
    const minesNum = typeof mines === 'string' ? CUSTOM_BOARD_LIMITS.MIN_MINES : mines;
    const maxMines = CUSTOM_BOARD_LIMITS.getMaxMines(numValue || rowsNum, colsNum);
    if (minesNum > maxMines) {
      setMines(maxMines);
    }
  };

  const handleColsChange = (value: string) => {
    // Allow empty string for clearing
    if (value === '') {
      setCols('');
      return;
    }

    const numValue = Number(value);
    if (isNaN(numValue)) return;

    // Allow any number while typing, clamp later on apply
    setCols(numValue);

    // Adjust mines if needed based on valid number
    const rowsNum = typeof rows === 'string' ? CUSTOM_BOARD_LIMITS.MIN_ROWS : rows;
    const colsNum = typeof cols === 'string' ? CUSTOM_BOARD_LIMITS.MIN_COLS : cols;
    const minesNum = typeof mines === 'string' ? CUSTOM_BOARD_LIMITS.MIN_MINES : mines;
    const maxMines = CUSTOM_BOARD_LIMITS.getMaxMines(rowsNum, numValue || colsNum);
    if (minesNum > maxMines) {
      setMines(maxMines);
    }
  };

  const handleMinesChange = (value: string) => {
    // Allow empty string for clearing
    if (value === '') {
      setMines('');
      return;
    }

    const numValue = Number(value);
    if (isNaN(numValue)) return;

    // Allow any number while typing, clamp later on apply
    setMines(numValue);
  };

  const handleApply = () => {
    // Ensure valid numbers, default to minimum if empty or less than minimum
    let validRows: number;
    if (typeof rows === 'string' || rows < CUSTOM_BOARD_LIMITS.MIN_ROWS) {
      validRows = CUSTOM_BOARD_LIMITS.MIN_ROWS;
    } else if (rows > CUSTOM_BOARD_LIMITS.MAX_ROWS) {
      validRows = CUSTOM_BOARD_LIMITS.MAX_ROWS;
    } else {
      validRows = rows;
    }

    let validCols: number;
    if (typeof cols === 'string' || cols < CUSTOM_BOARD_LIMITS.MIN_COLS) {
      validCols = CUSTOM_BOARD_LIMITS.MIN_COLS;
    } else if (cols > CUSTOM_BOARD_LIMITS.MAX_COLS) {
      validCols = CUSTOM_BOARD_LIMITS.MAX_COLS;
    } else {
      validCols = cols;
    }

    const maxMines = CUSTOM_BOARD_LIMITS.getMaxMines(validRows, validCols);
    let validMines: number;
    if (typeof mines === 'string' || mines < CUSTOM_BOARD_LIMITS.MIN_MINES) {
      validMines = CUSTOM_BOARD_LIMITS.MIN_MINES;
    } else if (mines > maxMines) {
      validMines = maxMines;
    } else {
      validMines = mines;
    }

    onConfigChange({ rows: validRows, cols: validCols, mines: validMines });
    setIsOpen(false);
  };

  const rowsNum = typeof rows === 'number' && rows >= CUSTOM_BOARD_LIMITS.MIN_ROWS ? rows : CUSTOM_BOARD_LIMITS.MIN_ROWS;
  const colsNum = typeof cols === 'number' && cols >= CUSTOM_BOARD_LIMITS.MIN_COLS ? cols : CUSTOM_BOARD_LIMITS.MIN_COLS;
  const maxMines = CUSTOM_BOARD_LIMITS.getMaxMines(rowsNum, colsNum);
  const totalCells = rowsNum * colsNum;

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
              <strong>Mine Density:</strong> {((Number(mines) || 0) / totalCells * 100).toFixed(1)}%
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

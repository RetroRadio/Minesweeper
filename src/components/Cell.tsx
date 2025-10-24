import { Cell as CellType } from '../types';
import './Cell.css';

interface CellProps {
  cell: CellType;
  onLeftClick: (row: number, col: number) => void;
  onRightClick: (row: number, col: number) => void;
  onChordClick?: (row: number, col: number) => void;
}

const Cell = ({ cell, onLeftClick, onRightClick, onChordClick }: CellProps) => {
  const handleClick = (e: React.MouseEvent) => {
    // Ctrl+Click on revealed cell = chord click
    if (e.button === 0 && e.ctrlKey && cell.isRevealed && cell.neighborMines > 0) {
      e.preventDefault();
      if (onChordClick) {
        onChordClick(cell.row, cell.col);
      }
    } else if (e.button === 0 && !e.ctrlKey && !cell.isRevealed && !cell.isFlagged) {
      // Regular left click on unrevealed cell
      onLeftClick(cell.row, cell.col);
    }
  };

  const handleRightClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!cell.isRevealed) {
      onRightClick(cell.row, cell.col);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    // Middle click on revealed cell = chord click
    if (e.button === 1 && cell.isRevealed && cell.neighborMines > 0) {
      e.preventDefault();
      if (onChordClick) {
        onChordClick(cell.row, cell.col);
      }
    } else if (e.button === 1) {
      e.preventDefault(); // Prevent default middle-click behavior
    }
  };

  const getCellContent = () => {
    if (cell.isFlagged) {
      return '🚩';
    }

    if (!cell.isRevealed) {
      return '';
    }

    if (cell.isMine) {
      return '💣';
    }

    if (cell.neighborMines === 0) {
      return '';
    }

    return cell.neighborMines;
  };

  const getCellClassName = () => {
    let className = 'cell';

    if (cell.isRevealed) {
      className += ' revealed';
      if (cell.isMine) {
        className += ' mine';
      } else if (cell.neighborMines > 0) {
        className += ` number-${cell.neighborMines}`;
      }
    } else {
      className += ' hidden';
    }

    if (cell.isFlagged) {
      className += ' flagged';
    }

    return className;
  };

  return (
    <div
      className={getCellClassName()}
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onContextMenu={handleRightClick}
    >
      {getCellContent()}
    </div>
  );
};

export default Cell;

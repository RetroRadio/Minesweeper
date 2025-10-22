import { Cell as CellType } from '../types';
import './Cell.css';

interface CellProps {
  cell: CellType;
  onLeftClick: (row: number, col: number) => void;
  onRightClick: (row: number, col: number) => void;
}

const Cell = ({ cell, onLeftClick, onRightClick }: CellProps) => {
  const handleClick = () => {
    if (!cell.isRevealed && !cell.isFlagged) {
      onLeftClick(cell.row, cell.col);
    }
  };

  const handleRightClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!cell.isRevealed) {
      onRightClick(cell.row, cell.col);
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
      onContextMenu={handleRightClick}
    >
      {getCellContent()}
    </div>
  );
};

export default Cell;

import { Cell as CellType } from '../types';
import Cell from './Cell';
import './Board.css';

interface BoardProps {
  board: CellType[][];
  onLeftClick: (row: number, col: number) => void;
  onRightClick: (row: number, col: number) => void;
  onChordClick?: (row: number, col: number) => void;
}

const Board = ({ board, onLeftClick, onRightClick, onChordClick }: BoardProps) => {
  return (
    <div className="board-container">
      <div
        className="board"
        style={{
          gridTemplateColumns: `repeat(${board[0]?.length || 0}, 30px)`,
          gridTemplateRows: `repeat(${board.length}, 30px)`,
        }}
      >
        {board.map((row, rowIndex) =>
          row.map((cell, colIndex) => (
            <Cell
              key={`${rowIndex}-${colIndex}`}
              cell={cell}
              onLeftClick={onLeftClick}
              onRightClick={onRightClick}
              onChordClick={onChordClick}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default Board;

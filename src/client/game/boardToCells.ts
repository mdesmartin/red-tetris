import { Piece, type Board } from './types.ts';
import { SHAPES, TETROMINO_SIZE } from './constants.ts';

export function boardToCells(board: Board, activePiece: Piece): Board {
  const renderGrid = board.map((boardRow) => [...boardRow]);
  const rotatedShape = SHAPES[activePiece.kind][activePiece.rotation];
  for (let pieceRow = 0; pieceRow < TETROMINO_SIZE; pieceRow++) {
    for (let pieceCol = 0; pieceCol < TETROMINO_SIZE; pieceCol++) {
      if (!rotatedShape[pieceRow][pieceCol]) continue;
      const boardRow = activePiece.y + pieceRow;
      const boardCol = activePiece.x + pieceCol;
      if (
        boardRow >= 0 &&
        boardRow < renderGrid.length &&
        boardCol >= 0 &&
        boardCol < renderGrid[0].length
      ) {
        renderGrid[boardRow][boardCol] = activePiece.kind;
      }
    }
  }
  return renderGrid;
}


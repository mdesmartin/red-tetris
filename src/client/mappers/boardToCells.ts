// Project board + active piece onto a renderable cell grid
import type { Board, Piece } from '../game/types.ts';
import { getRotatedShape } from '../game/geometry.ts';

export function boardToCells(board: Board, activePiece: Piece): Board {
  const renderGrid = board.map((boardRow) => [...boardRow]);
  const rotatedShape = getRotatedShape(activePiece.kind, activePiece.rotation);
  for (let pieceRow = 0; pieceRow < 4; pieceRow++) {
    for (let pieceCol = 0; pieceCol < 4; pieceCol++) {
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



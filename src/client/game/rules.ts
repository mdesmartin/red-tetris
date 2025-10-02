// Pure gameplay rules using geometry helpers
import { BOARD_COLS, BOARD_ROWS } from './constants.ts';
import { getRotatedShape } from './geometry.ts';
import type { Board, Piece } from './types.ts';

export function collides(board: Board, piece: Piece): boolean {
  const rotatedShapeMatrix = getRotatedShape(piece.kind, piece.rotation);
  for (let pieceRow = 0; pieceRow < 4; pieceRow++) {
    for (let pieceCol = 0; pieceCol < 4; pieceCol++) {
      if (!rotatedShapeMatrix[pieceRow][pieceCol]) continue;
      const boardRow = piece.y + pieceRow;
      const boardCol = piece.x + pieceCol;
      if (boardCol < 0 || boardCol >= BOARD_COLS || boardRow >= BOARD_ROWS) return true;
      if (boardRow < 0) continue;
      if (board[boardRow][boardCol]) return true;
    }
  }
  return false;
}

export function move(board: Board, piece: Piece, direction: 'left'|'right'|'down'): Piece {
  const deltaX = direction === 'left' ? -1 : direction === 'right' ? 1 : 0;
  const deltaY = direction === 'down' ? 1 : 0;
  const movedPiece: Piece = { ...piece, x: piece.x + deltaX, y: piece.y + deltaY };
  return collides(board, movedPiece) ? piece : movedPiece;
}

export function rotate(board: Board, piece: Piece, direction: 'cw'|'ccw' = 'cw'): Piece {
  const clockwiseSteps = direction === 'cw' ? 1 : 3;
  const rotatedCandidate: Piece = { ...piece, rotation: ((piece.rotation + clockwiseSteps) % 4) as 0|1|2|3 };
  return collides(board, rotatedCandidate) ? piece : rotatedCandidate;
}

export function merge(board: Board, piece: Piece): Board {
  const rotatedShapeMatrix = getRotatedShape(piece.kind, piece.rotation);
  const nextBoard = board.map((boardRow) => [...boardRow]);
  for (let pieceRow = 0; pieceRow < 4; pieceRow++) {
    for (let pieceCol = 0; pieceCol < 4; pieceCol++) {
      if (!rotatedShapeMatrix[pieceRow][pieceCol]) continue;
      const boardRow = piece.y + pieceRow;
      const boardCol = piece.x + pieceCol;
      if (boardRow >= 0 && boardRow < BOARD_ROWS && boardCol >= 0 && boardCol < BOARD_COLS) {
        nextBoard[boardRow][boardCol] = piece.kind;
      }
    }
  }
  return nextBoard;
}

export function clearLines(board: Board): { newBoard: Board; cleared: number } {
  const remainingRows: Board = [];
  let clearedCount = 0;
  for (let boardRow = 0; boardRow < BOARD_ROWS; boardRow++) {
    if (board[boardRow].every((cell) => cell !== 0)) clearedCount++;
    else remainingRows.push(board[boardRow]);
  }
  while (remainingRows.length < BOARD_ROWS) {
    remainingRows.unshift(Array.from({ length: BOARD_COLS }, () => 0));
  }
  return { newBoard: remainingRows, cleared: clearedCount };
}

import { BOARD_COLS } from './constants.ts';
import type { Piece, TetrominoKind } from './types.ts';

export function spawnPiece(kind: TetrominoKind): Piece {
  const startX = Math.floor((BOARD_COLS - 4) / 2);
  return { kind, rotation: 0, x: startX, y: 0 };
}



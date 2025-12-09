import { BOARD_COLS } from './constants.ts';
import { Piece } from './types.ts';
import type { TetrominoKind } from './types.ts';

export function spawnPiece(kind: TetrominoKind): Piece {
  const startX = Math.floor((BOARD_COLS - 4) / 2);
  return new Piece(kind, 0, startX, 0);
}

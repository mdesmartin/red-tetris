import type { Board, TetrominoKind } from './types.ts';

export const BOARD_ROWS = 20;
export const BOARD_COLS = 10;

export const EMPTY_ROW: 0[] = Array.from({ length: BOARD_COLS }, () => 0 as const);
export const EMPTY_BOARD: Board = Array.from({ length: BOARD_ROWS }, () => [...EMPTY_ROW]);

// 4x4 shape matrices for rotation=0 (top-left anchored). Other rotations can be derived later.
export const SHAPES: Record<TetrominoKind, number[][]> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [0, 1, 1, 0],
    [0, 1, 1, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  T: [
    [0, 1, 0, 0],
    [1, 1, 1, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  S: [
    [0, 1, 1, 0],
    [1, 1, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  Z: [
    [1, 1, 0, 0],
    [0, 1, 1, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  J: [
    [1, 0, 0, 0],
    [1, 1, 1, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  L: [
    [0, 0, 1, 0],
    [1, 1, 1, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
};

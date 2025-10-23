export type TetrominoKind = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';
export type Cell = 0 | TetrominoKind | 'G';

export type Board = Cell[][];

export type Rotation = 0 | 1 | 2 | 3;

export type Piece = {
  kind: TetrominoKind;
  rotation: Rotation;
  x: number;
  y: number;
};

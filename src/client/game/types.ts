export type TetrominoKind = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';
export type Cell = 0 | TetrominoKind | 'G';

export type Board = Cell[][]; // [rows][cols] => 20x10

export type Rotation = 0 | 1 | 2 | 3;

export type Piece = {
  kind: TetrominoKind;
  rotation: Rotation;
  x: number; // column (left = 0)
  y: number; // row (top = 0)
};



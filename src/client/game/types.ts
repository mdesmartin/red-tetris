export type TetrominoKind = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';
export type Cell = 0 | TetrominoKind | 'G';

export type Board = Cell[][];

export type Rotation = 0 | 1 | 2 | 3;

export class Piece {
  kind: TetrominoKind;
  rotation: Rotation;
  x: number;
  y: number;

  constructor(kind: TetrominoKind, rotation: Rotation, x: number, y: number) {
    this.kind = kind;
    this.rotation = rotation;
    this.x = x;
    this.y = y;
  }
}

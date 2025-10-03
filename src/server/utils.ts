import type { TetrominoKind } from "../client/game/types.ts";

function randomIntFromInterval(min:number, max:number) { // min and max included 
  return Math.floor(Math.random() * (max - min + 1) + min);
}

export function getRandomPiece() {
    let tetrominoKindList: TetrominoKind[] = ['I' , 'O' , 'T' , 'S' , 'Z' , 'J' , 'L'];

    return (tetrominoKindList[randomIntFromInterval(0, 6)])
}

export function getRandomPieceArray() {
  let array: TetrominoKind[] = [];

  for(let i = 0;i < 500; i++) {
    array.push(getRandomPiece());
  }
  return (array)
}
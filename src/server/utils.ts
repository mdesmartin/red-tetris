import type { TetrominoKind } from "../client/game/types.ts";

function randomIntFromInterval(min:number, max:number) { // min and max included 
  return Math.floor(Math.random() * (max - min + 1) + min);
}

export function getRandomPieceArray() {
    let TetrominoKindList: TetrominoKind[] = ['I' , 'O' , 'T' , 'S' , 'Z' , 'J' , 'L'];

    let array: TetrominoKind[] = [];

    for(let i = 0; i< 30; i++) {
        array.push(TetrominoKindList[randomIntFromInterval(0, 6)])  
    }
    return (array);
}   
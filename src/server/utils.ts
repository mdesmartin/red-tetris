import type { TetrominoKind } from "../client/game/types.ts";

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  
  for (let currentIndex = shuffled.length - 1; currentIndex > 0; currentIndex--) {
    const randomIndex = Math.floor(Math.random() * (currentIndex + 1));
    
    const swapValue = shuffled[currentIndex];
    shuffled[currentIndex] = shuffled[randomIndex];
    shuffled[randomIndex] = swapValue;
  }
  
  return shuffled;
}

function createBag(): TetrominoKind[] {
  const bag: TetrominoKind[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
  return shuffleArray(bag);
}

export function getRandomPieceArray(): TetrominoKind[] {
  let array: TetrominoKind[] = [];
  let numberOfBags = 30;

  for (let i = 0; i < numberOfBags; i++) {
    array.push(...createBag());
  }
  
  console.log('[SERVER] Generated piece bags. First 20 pieces:', array.slice(0, 20));
  return array;
}
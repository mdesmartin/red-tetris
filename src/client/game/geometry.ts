// Geometry helpers for 4x4 tetromino matrices
import { SHAPES } from './constants.ts';
import type { Piece } from './types.ts';

export function rotateMatrix(matrixToRotate: number[][]): number[][] {
  const matrixSize = 4;
  const rotatedMatrix = Array.from({ length: matrixSize }, () => Array(matrixSize).fill(0));
  for (let sourceRow = 0; sourceRow < matrixSize; sourceRow++) {
    for (let sourceCol = 0; sourceCol < matrixSize; sourceCol++) {
      rotatedMatrix[sourceCol][matrixSize - 1 - sourceRow] = matrixToRotate[sourceRow][sourceCol];
    }
  }
  return rotatedMatrix;
}

export function getRotatedShape(kind: Piece['kind'], rotation: Piece['rotation']): number[][] {
  let rotatedShapeMatrix = SHAPES[kind];
  for (let clockwiseSteps = 0; clockwiseSteps < rotation; clockwiseSteps++) {
    rotatedShapeMatrix = rotateMatrix(rotatedShapeMatrix);
  }
  return rotatedShapeMatrix;
}

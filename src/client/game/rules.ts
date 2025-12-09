import { BOARD_COLS, BOARD_ROWS, SHAPES, WALL_KICKS, TETROMINO_SIZE, NUM_ROTATIONS } from './constants.ts';
import { Piece, type Board, type Rotation } from './types.ts';

export function collides(board: Board, piece: Piece): boolean {
  const rotatedShapeMatrix = SHAPES[piece.kind][piece.rotation];
  for (let pieceRow = 0; pieceRow < TETROMINO_SIZE; pieceRow++) {
    for (let pieceCol = 0; pieceCol < TETROMINO_SIZE; pieceCol++) {
      if (!rotatedShapeMatrix[pieceRow][pieceCol]) continue;
      const boardRow = piece.y + pieceRow;
      const boardCol = piece.x + pieceCol;
      if (boardCol < 0 || boardCol >= BOARD_COLS || boardRow >= BOARD_ROWS) return true;
      if (boardRow < 0) continue;
      if (board[boardRow][boardCol]) return true;
    }
  }
  return false;
}

export function move(board: Board, piece: Piece, direction: 'left'|'right'|'down'): Piece {
  const deltaX = direction === 'left' ? -1 : direction === 'right' ? 1 : 0;
  const deltaY = direction === 'down' ? 1 : 0;
  const movedPiece = new Piece(piece.kind, piece.rotation, piece.x + deltaX, piece.y + deltaY);
  return collides(board, movedPiece) ? piece : movedPiece;
}

export function rotate(board: Board, piece: Piece, direction: 'cw'|'ccw' = 'cw'): Piece {
  if (piece.kind === 'O') return piece;

  const clockwiseSteps = direction === 'cw' ? 1 : 3;
  const newRotation = ((piece.rotation + clockwiseSteps) % NUM_ROTATIONS) as Rotation;

  const kickKey = `${piece.rotation}->${newRotation}`;
  const kicks = WALL_KICKS[piece.kind][kickKey] || [[0, 0]];

  for (const [kickX, kickY] of kicks) {
    const candidate = new Piece(
      piece.kind,
      newRotation,
      piece.x + kickX,
      piece.y + kickY
    );

    if (!collides(board, candidate)) {
      return candidate;
    }
  }

  return piece;
}

export function merge(board: Board, piece: Piece): Board {
  const rotatedShapeMatrix = SHAPES[piece.kind][piece.rotation];
  const nextBoard = board.map((boardRow) => [...boardRow]);
  for (let pieceRow = 0; pieceRow < TETROMINO_SIZE; pieceRow++) {
    for (let pieceCol = 0; pieceCol < TETROMINO_SIZE; pieceCol++) {
      if (!rotatedShapeMatrix[pieceRow][pieceCol]) continue;
      const boardRow = piece.y + pieceRow;
      const boardCol = piece.x + pieceCol;
      if (boardRow >= 0 && boardRow < BOARD_ROWS && boardCol >= 0 && boardCol < BOARD_COLS) {
        nextBoard[boardRow][boardCol] = piece.kind;
      }
    }
  }
  return nextBoard;
}

export function clearLines(board: Board): { newBoard: Board; cleared: number } {
  const remainingRows: Board = [];
  let clearedCount = 0;
  for (let boardRow = 0; boardRow < BOARD_ROWS; boardRow++) {
    const hasGarbage = board[boardRow].some((cell) => cell === 'G');
    const isFull = board[boardRow].every((cell) => cell !== 0);
    
    if (isFull && !hasGarbage) {
      clearedCount++;
    } else {
      remainingRows.push(board[boardRow]);
    }
  }
  while (remainingRows.length < BOARD_ROWS) {
    remainingRows.unshift(Array.from({ length: BOARD_COLS }, () => 0));
  }
  return { newBoard: remainingRows, cleared: clearedCount };
}

export function addPenaltyLines(board: Board, amount: number): Board {
  if (amount <= 0) return board;

  const penaltyLines: Board = [];
  for (let i = 0; i < amount; i++) {
    penaltyLines.push(Array.from({ length: BOARD_COLS }, () => 'G' as const));
  }

  const newBoard = board.slice(amount);
  newBoard.push(...penaltyLines);
  
  return newBoard;
}

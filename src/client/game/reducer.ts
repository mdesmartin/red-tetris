// Game reducer orchestrating rules; no side effects
import { EMPTY_BOARD } from './constants.ts';
import { clearLines, collides, merge, move, rotate, addPenaltyLines } from './rules.ts';
import { spawnPiece } from './spawn.ts';
import type { Board, Piece, TetrominoKind } from './types.ts';

export type GameStatus = 'playing' | 'gameover';

export type GameState = {
  board: Board;
  active: Piece;
  queue: ReadonlyArray<TetrominoKind>;
  queueIndex: number;
  status: GameStatus;
  lastClearedLines: number;
  score: number;
};

export type GameAction =
  | { type: 'INIT' }
  | { type: 'MOVE'; direction: 'left'|'right'|'down' }
  | { type: 'ROTATE'; direction: 'cw'|'ccw' }
  | { type: 'HARD_DROP' }
  | { type: 'TICK' }
  | { type: 'SET_BOARD'; board: Board }
  | { type: 'UPDATE_QUEUE'; queue: ReadonlyArray<TetrominoKind> }
  | { type: 'ADD_PENALTY'; amount: number };

function calculateScore(linesCleared: number): number {
  const scoreMap: Record<number, number> = {
    0: 0,
    1: 100,
    2: 400,
    3: 900,
    4: 1600,
  };
  return scoreMap[linesCleared] || 0;
}

export function createInitialState(queue: ReadonlyArray<TetrominoKind>): GameState {
  return {
    board: EMPTY_BOARD.map((r) => [...r]),
    active: spawnPiece(queue[0]),
    queue,
    queueIndex: 0,
    status: 'playing',
    lastClearedLines: 0,
    score: 0,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'INIT':
      return createInitialState(state.queue);
    case 'MOVE': {
      if (state.status !== 'playing') return state;
      const next = move(state.board, state.active, action.direction);
      return { ...state, active: next };
    }
    case 'ROTATE': {
      if (state.status !== 'playing') return state;
      const next = rotate(state.board, state.active, action.direction);
      return { ...state, active: next };
    }
    case 'HARD_DROP': {
      if (state.status !== 'playing') return state;
      let falling = state.active;
      while (true) {
        const down = move(state.board, falling, 'down');
        if (down === falling) break;
        falling = down;
      }
      const merged = merge(state.board, falling);
      const { newBoard, cleared } = clearLines(merged);
      const earnedScore = calculateScore(cleared);
      const nextIdx = state.queueIndex + 1;
      console.log('[REDUCER HARD_DROP] Current index:', state.queueIndex, 'Next index:', nextIdx, 'Queue length:', state.queue.length, 'Next piece:', state.queue[nextIdx]);
      
      if (!state.queue[nextIdx]) {
        console.log('[REDUCER HARD_DROP] No next piece available! Waiting...');
        return { ...state, board: newBoard, lastClearedLines: cleared, score: state.score + earnedScore };
      }
      
      const nextPiece = spawnPiece(state.queue[nextIdx]);
      const gameover = collides(newBoard, nextPiece);
      return { board: newBoard, active: nextPiece, queue: state.queue, queueIndex: nextIdx, status: gameover ? 'gameover' : 'playing', lastClearedLines: cleared, score: state.score + earnedScore };
    }
    case 'TICK': {
      if (state.status !== 'playing') return state;
      const down = move(state.board, state.active, 'down');
      if (down !== state.active) return { ...state, active: down };
      const merged = merge(state.board, state.active);
      const { newBoard, cleared } = clearLines(merged);
      const earnedScore = calculateScore(cleared);
      const nextIdx = state.queueIndex + 1;
      console.log('[REDUCER TICK] Current index:', state.queueIndex, 'Next index:', nextIdx, 'Queue length:', state.queue.length, 'Next piece:', state.queue[nextIdx]);
      
      if (!state.queue[nextIdx]) {
        console.log('[REDUCER TICK] No next piece available! Waiting...');
        return { ...state, board: newBoard, lastClearedLines: cleared, score: state.score + earnedScore };
      }
      
      const nextPiece = spawnPiece(state.queue[nextIdx]);
      const gameover = collides(newBoard, nextPiece);
      return { board: newBoard, active: nextPiece, queue: state.queue, queueIndex: nextIdx, status: gameover ? 'gameover' : 'playing', lastClearedLines: cleared, score: state.score + earnedScore };
    }
    case 'SET_BOARD': {
      return { ...state, board: action.board };
    }
    case 'UPDATE_QUEUE': {
      const nextIdx = state.queueIndex + 1;
      const wasWaiting = !state.queue[nextIdx] && action.queue[nextIdx];
      
      if (wasWaiting) {
        const nextPiece = spawnPiece(action.queue[nextIdx]);
        const gameover = collides(state.board, nextPiece);
        return { 
          ...state, 
          queue: action.queue, 
          active: nextPiece, 
          queueIndex: nextIdx,
          status: gameover ? 'gameover' : 'playing'
        };
      }
      
      return { ...state, queue: action.queue };
    }
    case 'ADD_PENALTY': {
      if (state.status !== 'playing') return state;
      
      const boardWithPenalty = addPenaltyLines(state.board, action.amount);
      const adjustedPiece: Piece = {
        ...state.active,
        y: Math.max(0, state.active.y - action.amount)
      };
      const gameover = collides(boardWithPenalty, adjustedPiece);

      return { 
        ...state, 
        board: boardWithPenalty,
        active: adjustedPiece,
        status: gameover ? 'gameover' : 'playing'
      };
    }
  }
}



import '@testing-library/jest-dom';

// mock spawn and rules so we can control side effects inside the reducer
jest.mock('../spawn', () => ({
  spawnPiece: jest.fn(),
}));

jest.mock('../rules', () => ({
  move: jest.fn(),
  rotate: jest.fn(),
  merge: jest.fn(),
  clearLines: jest.fn(),
  collides: jest.fn(),
  addPenaltyLines: jest.fn(),
}));

import { createInitialState, gameReducer } from '../reducer';
import { spawnPiece } from '../spawn';
import { move, merge, clearLines, collides, addPenaltyLines } from '../rules';
import { EMPTY_BOARD } from '../constants';
import { Piece } from '../types';

const mockPiece = new Piece('I', 0, 0, 0);

describe('gameReducer', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  test('createInitialState returns expected shape and uses spawnPiece', () => {
    (spawnPiece as jest.Mock).mockReturnValue(mockPiece);

    const state = createInitialState(['T']);
    expect(state.queue[0]).toBe('T');
    expect(state.active).toBe(mockPiece);
    expect(state.board).not.toBe(EMPTY_BOARD); // should be a copy
    expect(state.board.length).toBe(EMPTY_BOARD.length);
  });

  test('INIT action recreates initial state', () => {
    (spawnPiece as jest.Mock).mockReturnValue(mockPiece);
    const base = createInitialState(['O']);
    // modify base so INIT will change it
    const mutated = { ...base, score: 999 } as any;

    const next = gameReducer(mutated, { type: 'INIT' });
    expect(next.score).toBe(0);
    expect(next.active).toBe(mockPiece);
  });

  test('UPDATE_QUEUE when waiting spawns next piece and advances index (no gameover)', () => {
    const state = {
      board: EMPTY_BOARD.map((r) => [...r]),
      active: mockPiece,
      queue: ['T'],
      queueIndex: 0,
      status: 'playing',
      lastClearedLines: 0,
      score: 0,
    } as any;

    const nextPiece = new Piece('L', mockPiece.rotation, mockPiece.x, mockPiece.y);
    (spawnPiece as jest.Mock).mockReturnValue(nextPiece);
    (collides as jest.Mock).mockReturnValue(false);

    const action = { type: 'UPDATE_QUEUE' as const, queue: ['T', 'L'] };
    const out = gameReducer(state, action as any);

    expect(out.queue).toEqual(action.queue);
    expect(out.active).toBe(nextPiece);
    expect(out.queueIndex).toBe(1);
    expect(out.status).toBe('playing');
  });

  test('UPDATE_QUEUE when spawn collides sets gameover', () => {
    const state = {
      board: EMPTY_BOARD.map((r) => [...r]),
      active: mockPiece,
      queue: ['T'],
      queueIndex: 0,
      status: 'playing',
      lastClearedLines: 0,
      score: 0,
    } as any;

    const nextPiece = new Piece('L', mockPiece.rotation, mockPiece.x, mockPiece.y);
    (spawnPiece as jest.Mock).mockReturnValue(nextPiece);
    (collides as jest.Mock).mockReturnValue(true);

    const action = { type: 'UPDATE_QUEUE' as const, queue: ['T', 'L'] };
    const out = gameReducer(state, action as any);

    expect(out.status).toBe('gameover');
  });

  test('TICK: when piece cannot move down merges, clears lines, scores and spawns next piece', () => {
    const baseBoard = EMPTY_BOARD.map((r) => [...r]);
    const state = {
      board: baseBoard,
      active: mockPiece,
      queue: ['T', 'L'],
      queueIndex: 0,
      status: 'playing',
      lastClearedLines: 0,
      score: 0,
    } as any;

    // move returns same piece -> trigger merge branch
  (move as jest.Mock).mockImplementation((_b: any, p: any, _dir: any) => p);
    const mergedBoard = baseBoard.map((r) => [...r]);
    (merge as jest.Mock).mockReturnValue(mergedBoard);
    (clearLines as jest.Mock).mockReturnValue({ newBoard: mergedBoard, cleared: 2 });
    const spawned = new Piece('L', mockPiece.rotation, mockPiece.x, mockPiece.y);
    (spawnPiece as jest.Mock).mockReturnValue(spawned);
    (collides as jest.Mock).mockReturnValue(false);

    const out = gameReducer(state, { type: 'TICK' });

    expect(out.board).toBe(mergedBoard);
    expect(out.lastClearedLines).toBe(2);
    // 2 lines -> score 400 per calculateScore
    expect(out.score).toBe(400);
    expect(out.active).toBe(spawned);
    expect(out.queueIndex).toBe(1);
  });

  test('TICK: when no next piece available only updates board and score', () => {
    const baseBoard = EMPTY_BOARD.map((r) => [...r]);
    const state = {
      board: baseBoard,
      active: mockPiece,
      queue: ['T'],
      queueIndex: 0,
      status: 'playing',
      lastClearedLines: 0,
      score: 0,
    } as any;

  (move as jest.Mock).mockImplementation((_b: any, p: any, _dir: any) => p);
    const mergedBoard = baseBoard.map((r) => [...r]);
    (merge as jest.Mock).mockReturnValue(mergedBoard);
    (clearLines as jest.Mock).mockReturnValue({ newBoard: mergedBoard, cleared: 1 });

    const out = gameReducer(state, { type: 'TICK' });

    expect(out.board).toBe(mergedBoard);
    expect(out.score).toBe(100); // 1 line = 100
    // queueIndex should remain 0 because there was no next piece
    expect(out.queueIndex).toBe(0);
  });

  test('ADD_PENALTY applies penalty lines and may set gameover', () => {
    const baseBoard = EMPTY_BOARD.map((r) => [...r]);
    const state = {
      board: baseBoard,
      active: new Piece(mockPiece.kind, mockPiece.rotation, mockPiece.x, 2),
      queue: ['T'],
      queueIndex: 0,
      status: 'playing',
      lastClearedLines: 0,
      score: 0,
    } as any;

    const penalizedBoard = baseBoard.map((r) => [...r]);
    (addPenaltyLines as jest.Mock).mockReturnValue(penalizedBoard);
    (collides as jest.Mock).mockReturnValue(true);

    const out = gameReducer(state, { type: 'ADD_PENALTY', amount: 3 } as any);

    expect(out.board).toBe(penalizedBoard);
    // active.y should be reduced by amount but not below 0
    expect(out.active.y).toBeGreaterThanOrEqual(0);
    expect(out.status).toBe('gameover');
  });
});

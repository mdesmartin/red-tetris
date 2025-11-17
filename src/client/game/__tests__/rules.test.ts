import { BOARD_COLS, BOARD_ROWS } from '../constants';
import * as rules from '../rules';

describe('game rules', () => {
  const emptyBoard = () => Array.from({ length: BOARD_ROWS }, () => Array.from({ length: BOARD_COLS }, () => 0 as any));

  test('collides returns true for out-of-bounds and overlaps', () => {
    const board = emptyBoard();
    // piece positioned so part of it is left of board => collides
    const pieceLeft = { x: -1, y: 0, rotation: 0, kind: 'I' } as any;
    expect(rules.collides(board, pieceLeft)).toBe(true);

    // piece positioned so it would overlap an occupied cell
    const piece = { x: 0, y: 0, rotation: 0, kind: 'O' } as any;
    // mark target cell occupied
    board[0][1] = 'X';
    expect(rules.collides(board, piece)).toBe(true);

    // piece positioned high above board (negative y) should not necessarily collide
    const pieceHigh = { x: 0, y: -4, rotation: 0, kind: 'I' } as any;
    expect(rules.collides(board, pieceHigh)).toBe(false);
  });

  test('move respects collisions and moves when possible', () => {
    const board = emptyBoard();
    const p = { x: 0, y: 0, rotation: 0, kind: 'I' } as any;

    // move left should be blocked (out of bounds)
    const left = rules.move(board, p, 'left');
    expect(left).toEqual(p);

    // move right should succeed
    const right = rules.move(board, p, 'right');
    expect(right.x).toBe(p.x + 1);

    // move down should succeed on empty board
    const down = rules.move(board, p, 'down');
    expect(down.y).toBe(p.y + 1);
  });

  test('rotate returns same for O piece and rotates other pieces when space allows', () => {
    const board = emptyBoard();
    const oPiece = { x: 0, y: 0, rotation: 0, kind: 'O' } as any;
    const rotatedO = rules.rotate(board, oPiece, 'cw');
    // O piece must return exactly the same piece
    expect(rotatedO).toBe(oPiece);

    const tPiece = { x: 3, y: 0, rotation: 0, kind: 'T' } as any;
    const rotatedT = rules.rotate(board, tPiece, 'cw');
    expect(rotatedT.rotation).not.toBe(tPiece.rotation);
  });

  test('rotate returns original when all kicks collide (out-of-bounds candidates)', () => {
    const board = emptyBoard();
    // place piece far left so any kick will keep it out-of-bounds and collides() will return true
    const piece = { x: -10, y: 0, rotation: 0, kind: 'T' } as any;
    const out = rules.rotate(board, piece, 'cw');
    // rotate should not be able to find a non-colliding candidate and therefore return the original piece
    expect(out).toBe(piece);
  });

  test('merge paints piece kind into board', () => {
    const board = emptyBoard();
    const piece = { x: 0, y: 0, rotation: 0, kind: 'O' } as any;
    const merged = rules.merge(board, piece);
    // O shape has blocks at (0,1),(0,2),(1,1),(1,2)
    expect(merged[0][1]).toBe('O');
    expect(merged[0][2]).toBe('O');
    expect(merged[1][1]).toBe('O');
    expect(merged[1][2]).toBe('O');
    // original board should be unchanged
    expect(board[0][1]).toBe(0);
  });

  test('clearLines clears full rows without garbage and preserves garbage rows', () => {
    const board = emptyBoard();
    // make row 0 full of non-zero (use 'I') and row 1 full but with 'G'
    board[0] = Array.from({ length: BOARD_COLS }, () => 'I' as any);
    board[1] = Array.from({ length: BOARD_COLS }, () => 'G' as any);

    const { newBoard, cleared } = rules.clearLines(board);
    expect(cleared).toBe(1);
    // newBoard should still have BOARD_ROWS rows
    expect(newBoard.length).toBe(BOARD_ROWS);
    // the garbage row should remain somewhere in the board (not cleared)
    const hasGarbage = newBoard.some((r) => r.some((c) => c === 'G'));
    expect(hasGarbage).toBe(true);
  });

  test('addPenaltyLines returns same board for non-positive amount and appends G lines', () => {
    const board = emptyBoard();
    const same = rules.addPenaltyLines(board, 0);
    expect(same).toBe(board);

    const withPenalty = rules.addPenaltyLines(board, 2);
    expect(withPenalty.length).toBe(BOARD_ROWS);
    // bottom two rows should be 'G'
    expect(withPenalty[BOARD_ROWS - 1].every((c) => c === 'G')).toBe(true);
    expect(withPenalty[BOARD_ROWS - 2].every((c) => c === 'G')).toBe(true);
  });
});

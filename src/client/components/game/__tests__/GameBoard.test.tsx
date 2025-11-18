import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

import { GameBoard } from '../GameBoard';
import { TETROMINO_COLORS } from '../../../game/constants';

// Helper to create an empty board (20 rows x 10 cols)
const makeEmptyBoard = () => Array.from({ length: 20 }, () => Array.from({ length: 10 }, () => 0));

describe('GameBoard', () => {
  test('renders title and score', () => {
  const board = makeEmptyBoard();
  render(<GameBoard soloGame={false} cells={board as any} score={123} />);

    // Title and score should be visible (component shows "Player 🕺" when no playerName provided)
    expect(screen.getByText('Player 🕺')).toBeInTheDocument();
    expect(screen.getByText('123')).toBeInTheDocument();
  });

  test('renders 10×20 = 200 cells and empty cells have empty-class', () => {
  const board = makeEmptyBoard();
  const { container } = render(<GameBoard soloGame={false} cells={board as any} score={0} />);

    // The grid container has the `grid` class; each cell is a direct child div
    const grid = container.querySelector('.grid');
    expect(grid).toBeTruthy();

    // There should be 200 cells (20 rows * 10 cols)
    const cells = grid!.querySelectorAll(':scope > div');
    expect(cells.length).toBe(200);

    // Empty cell class should include the expected empty background class
    // (the component sets 'bg-slate-950/50 rounded-sm' for empty cells)
    expect(cells[0]).toHaveClass('bg-slate-950/50');
    expect(cells[0]).toHaveClass('rounded-sm');
  });

  test('non-zero numeric cell uses fallback color (bg-indigo-500)', () => {
  const board = makeEmptyBoard();
    // place a numeric non-zero value at row 0 col 0
    board[0][0] = 1 as any;

  const { container } = render(<GameBoard soloGame={false} cells={board as any} score={0} />);
    const grid = container.querySelector('.grid')!;
    const firstCell = grid.querySelector(':scope > div')!;

    // Given the project's TETROMINO_COLORS maps letters (I,O,T,...) not numbers,
    // the component falls back to 'bg-indigo-500' for numeric values. Assert that.
    expect(firstCell).toHaveClass('bg-indigo-500');

    // Sanity: ensure that TETROMINO_COLORS does not contain a numeric key '1'
    // so the fallback is the expected branch (this documents the current behavior)
    // (we don't mutate the imported constant; just assert test-time shape)
    // @ts-ignore - runtime check for the presence of '1'
    expect((TETROMINO_COLORS as any)[1]).toBeUndefined();
  });
});

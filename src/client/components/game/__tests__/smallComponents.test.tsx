import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';

jest.mock('../../../socket', () => ({
  socket: {
    emit: jest.fn(),
    on: jest.fn(),
    off: jest.fn(),
  }
}));

import { GameOverlay } from '../GameOverlay';
import { OpponentsList } from '../OpponentsList';
import { ScoreboardModal } from '../ScoreboardModal';

describe('GameOverlay', () => {
  test('renders nothing when game is playing and not winner', () => {
    const { container } = render(
      <MemoryRouter>
        <GameOverlay status={'playing'} isWinner={false} room="room-1" player="player-1" />
      </MemoryRouter>
    );
    expect(container).toBeEmptyDOMElement();
  });

  test('renders winner overlay when isWinner is true', () => {
    render(
      <MemoryRouter>
        <GameOverlay status={'playing'} isWinner={true} room="room-1" player="player-1" />
      </MemoryRouter>
    );

    expect(screen.getByText(/You Win!/i)).toBeInTheDocument();
    expect(screen.getByText(/Congratulations, cosmic champion!/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Back to Home/i })).toBeInTheDocument();
  });

  test('renders game over when status is gameover', () => {
    render(
      <MemoryRouter>
        <GameOverlay status={'gameover'} isWinner={false} room="room-1" player="player-1" />
      </MemoryRouter>
    );

    expect(screen.getByText(/Game Over/i)).toBeInTheDocument();
    expect(screen.getByText(/Better luck next time, space explorer!/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Back to Home/i })).toBeInTheDocument();
  });
});

describe('OpponentsList', () => {
  test('shows empty state when there are no opponents', () => {
    const map = new Map();
    render(<OpponentsList opponents={map as any} />);

    expect(screen.getByRole('heading', { name: /Opponents/i })).toBeInTheDocument();
    expect(screen.getByText('(0)')).toBeInTheDocument();
    expect(screen.getByText(/Waiting for opponents/i)).toBeInTheDocument();
  });

  test('renders a single opponent board and counts cells', () => {
    // build a 20x10 board with a single non-zero cell at 0,0
    const board = Array.from({ length: 20 }, (_, r) => Array.from({ length: 10 }, (_, c) => (r === 0 && c === 0 ? 1 : 0)));
    const opponent = { playerId: 'p1', playerUsername: 'op1', board };
    const map = new Map([[opponent.playerId, opponent]]);

    const { container } = render(<OpponentsList opponents={map as any} />);

    expect(screen.getByRole('heading', { name: /Opponents/i })).toBeInTheDocument();
    expect(screen.getByText('(1)')).toBeInTheDocument();
    expect(screen.getByText('op1')).toBeInTheDocument();

    // find the grid for opponent board and assert it has 200 children
    const grid = container.querySelector('.grid');
    expect(grid).toBeTruthy();
    const cells = grid!.querySelectorAll(':scope > div');
    expect(cells.length).toBe(200);

    // empty cell should have the empty class bg-slate-950/30
    expect(cells[1]).toHaveClass('bg-slate-950/30');
    // non-zero numeric cell falls back to bg-indigo-500
    expect(cells[0]).toHaveClass('bg-indigo-500');
  });
});

describe('ScoreboardModal', () => {
  test('does not render when show is false', () => {
    const { container } = render(
      <MemoryRouter>
        <ScoreboardModal show={false} isWinner={false} winnerId={null} currentPlayerId="me" players={[]} room="room-1" />
      </MemoryRouter>
    );

    expect(container).toBeEmptyDOMElement();
  });

  test('renders players, medals, YOU badge and WINNER badge', () => {
    const players = [
      { playerId: 'me', playerUsername: 'Alice', score: 1234 },
      { playerId: 'p2', playerUsername: 'Bob', score: 900 },
    ];

    render(
      <MemoryRouter>
        <ScoreboardModal show={true} isWinner={true} winnerId={'me'} currentPlayerId={'me'} players={players as any} room="room-1" />
      </MemoryRouter>
    );

    expect(screen.getByText(/Final Scores/i)).toBeInTheDocument();
    // medal for first place
    expect(screen.getByText('🥇')).toBeInTheDocument();
    // YOU badge
    expect(screen.getByText('YOU')).toBeInTheDocument();
    // WINNER badge
    expect(screen.getByText(/WINNER/i)).toBeInTheDocument();
    // formatted score
    expect(screen.getByText(/1,234/)).toBeInTheDocument();
    // back to home link is present
    expect(screen.getByRole('button', { name: /Back to Home/i })).toBeInTheDocument();
  });
});

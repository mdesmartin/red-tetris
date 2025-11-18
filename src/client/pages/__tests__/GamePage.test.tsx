import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';

// Mocks must be defined before importing the component under test

// We will use MemoryRouter in tests to provide location.state instead of mocking react-router

// Provide a predictable initial state and a no-op reducer
const initialState = {
  board: Array.from({ length: 20 }, () => Array.from({ length: 10 }, () => 0)),
  active: { x: 0, y: 0, rotation: 0, kind: 'T' },
  queue: ['T', 'L'],
  queueIndex: 0,
  status: 'playing',
  lastClearedLines: 0,
  score: 7,
};

jest.mock('../../game/reducer', () => ({
  createInitialState: jest.fn(() => initialState),
  gameReducer: jest.fn((s: any) => s),
}));

jest.mock('../../game/boardToCells', () => ({
  boardToCells: jest.fn(() => initialState.board),
}));

jest.mock('../../hooks/useKeyboard', () => ({ useKeyboard: jest.fn() }));

const mockUseGameSocket = jest.fn(() => ({
  opponentBoards: new Map(),
  playerScores: new Map(),
  isWinner: false,
  winnerId: null,
  showScoreboard: false,
}));
jest.mock('../../hooks/useGameSocket', () => ({ useGameSocket: mockUseGameSocket }));

jest.mock('../../socket', () => ({ socket: { id: 'socket-1' } }));

// Stub child components so tests focus on GamePage wiring and props
jest.mock('../../components/game/GameBoard', () => ({ GameBoard: (props: any) => <div data-testid="GameBoard">score:{props.score}</div> }));
jest.mock('../../components/game/GameOverlay', () => ({ GameOverlay: (props: any) => <div data-testid="GameOverlay">{props.status}-{String(props.isWinner)}</div> }));
jest.mock('../../components/game/OpponentsList', () => ({ OpponentsList: (props: any) => <div data-testid="OpponentsList">{props.opponents.size}</div> }));
jest.mock('../../components/game/ScoreboardModal', () => ({ ScoreboardModal: (props: any) => props.show ? <div data-testid="ScoreboardModal">show:{String(props.show)} players:{props.players.length}</div> : null }));

import GamePage from '../GamePage';

describe('GamePage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders solo game layout and hides opponents/scoreboard', () => {
    // ensure useGameSocket returns no scoreboard/opponents
    (mockUseGameSocket as jest.Mock).mockReturnValue({ opponentBoards: new Map(), playerScores: new Map(), isWinner: false, winnerId: null, showScoreboard: false });

    const { container } = render(
      <MemoryRouter initialEntries={[{ pathname: '/game', state: { soloGame: true, room: 'r', player: 'p', firstTetromino: 'T' } }]}>
        <GamePage />
      </MemoryRouter>
    );

    // header title
    expect(screen.getByText('CosmicDiscoTetris ✨')).toBeInTheDocument();

    // footer link should point back to home for solo games
    expect(screen.getByText('← Back to Home')).toBeInTheDocument();

    // GameBoard should render with mocked score
    expect(screen.getByTestId('GameBoard')).toHaveTextContent('score:7');

    // OpponentsList and ScoreboardModal should not be visible for solo game
    expect(container.querySelector('[data-testid="OpponentsList"]')).toBeNull();
    expect(container.querySelector('[data-testid="ScoreboardModal"]')).toBeNull();
  });

  test('renders multiplayer layout with opponents and scoreboard when provided', () => {

    const opponents = new Map([[ 'o1', { playerId: 'o1', playerUsername: 'Opp', board: initialState.board } ]]);
    const players = new Map([['o1', { playerUsername: 'Opp', score: 3 }]]);

    (mockUseGameSocket as jest.Mock).mockReturnValue({ opponentBoards: opponents, playerScores: players, isWinner: false, winnerId: null, showScoreboard: true });

    render(
      <MemoryRouter initialEntries={[{ pathname: '/game', state: { soloGame: false, room: 'room42', player: 'Alice', firstTetromino: undefined } }]}>
        <GamePage />
      </MemoryRouter>
    );

    // Footer should show Back to Lobby in multiplayer
    expect(screen.getByText('← Back to Lobby')).toBeInTheDocument();

    // OpponentsList should be present and display count '1'
    expect(screen.getByTestId('OpponentsList')).toHaveTextContent('1');

    // ScoreboardModal should be rendered because showScoreboard true and not solo
    expect(screen.getByTestId('ScoreboardModal')).toHaveTextContent('show:true');
  });
});

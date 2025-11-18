import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HomePage from '../HomePage';
import { socket } from '../../socket';

jest.mock('../../socket', () => ({
  socket: {
    emit: jest.fn(),
    on: jest.fn(),
    off: jest.fn(),
    once: jest.fn(),
  },
}));

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
}));

describe('HomePage - goToSoloGame', () => {
  const mockNavigate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    require('react-router-dom').useNavigate.mockReturnValue(mockNavigate);
  });

  test('goToSoloGame emits checkRoom and navigates to game on success', () => {
    const soloRoom = 'SOLO_1234567890';
    const soloPlayer = 'Player';

    jest.spyOn(Date, 'now').mockReturnValue(1234567890);

    // Cast socket to any to bypass TypeScript type checking
    (socket as any).once.mockImplementation((event: string, callback: Function) => {
      if (event === 'canJoin') {
        callback();
      } else if (event === 'gameStart') {
        callback({ firstTetromino: 'I', hardcoreMode: false });
      }
    });

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    const soloButton = screen.getByText('Single Player');
    fireEvent.click(soloButton);

    expect(socket.emit).toHaveBeenCalledWith('checkRoom', {
      roomId: soloRoom,
      username: soloPlayer,
    });

    expect(socket.once).toHaveBeenCalledWith('canJoin', expect.any(Function));
    expect(socket.once).toHaveBeenCalledWith('gameStart', expect.any(Function));

    expect(mockNavigate).toHaveBeenCalledWith('/game', {
      state: {
        room: soloRoom,
        player: soloPlayer,
        firstTetromino: 'I',
        hardcoreMode: false,
        soloGame: true,
      },
    });
  });

  test('goToSoloGame handles socket.off and re-registers canJoin', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    const soloButton = screen.getByText('Single Player');
    fireEvent.click(soloButton);

    expect(socket.off).toHaveBeenCalledWith('canJoin');
    expect(socket.once).toHaveBeenCalledWith('canJoin', expect.any(Function));
  });
});
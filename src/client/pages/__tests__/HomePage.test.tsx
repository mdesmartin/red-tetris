import { render, screen, fireEvent, act } from '@testing-library/react';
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

describe('HomePage', () => {
  const mockNavigate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    require('react-router-dom').useNavigate.mockReturnValue(mockNavigate);
    jest.spyOn(global.Math, 'random').mockReturnValue(0);
  });

  afterEach(() => {
    jest.spyOn(global.Math, 'random').mockRestore();
  });

  test('renders form with default values', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    expect(screen.getByDisplayValue('Tony Manero')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Studio54')).toBeInTheDocument();
    expect(screen.getByText('Join / Create Game')).toBeInTheDocument();
  });

  test('emits checkRoom and navigates on canJoin', () => {
    // Setup socket mock implementation for on/off
    const listeners: Record<string, Function> = {};
    (socket.on as jest.Mock).mockImplementation((event, cb) => {
      listeners[event] = cb;
    });

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    const joinButton = screen.getByText('Join / Create Game');
    fireEvent.click(joinButton);

    expect(socket.emit).toHaveBeenCalledWith('checkRoom', {
      roomId: 'Studio54',
      username: 'Tony Manero',
    });

    // Simulate server response
    act(() => {
      if (listeners['canJoin']) {
        listeners['canJoin']();
      }
    });

    expect(mockNavigate).toHaveBeenCalledWith('/Studio54/Tony%20Manero', {
      state: { roomChecked: true },
    });
  });

  test('shows error on cannotJoin', () => {
    const listeners: Record<string, Function> = {};
    (socket.on as jest.Mock).mockImplementation((event, cb) => {
      listeners[event] = cb;
    });

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    const joinButton = screen.getByText('Join / Create Game');
    fireEvent.click(joinButton);

    // Simulate server response
    act(() => {
      if (listeners['cannotJoin']) {
        listeners['cannotJoin']('Room is full');
      }
    });

    expect(screen.getByText('Room is full')).toBeInTheDocument();
  });

  test('validates empty inputs', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    const nameInput = screen.getByDisplayValue('Tony Manero');
    fireEvent.change(nameInput, { target: { value: '' } });

    const joinButton = screen.getByText('Join / Create Game');
    fireEvent.click(joinButton);

    expect(screen.getByText('Both the room id and username are mandatory')).toBeInTheDocument();
    expect(socket.emit).not.toHaveBeenCalled();
  });
});
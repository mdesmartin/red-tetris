// TypeScript React test file for LobbyPage component

// Setup a controllable socket mock before imports so jest.mock is hoisted correctly
const __listeners: Map<string, Set<Function>> = new Map();

const _on = (event: string, cb: Function) => {
  if (!__listeners.has(event)) __listeners.set(event, new Set());
  __listeners.get(event)!.add(cb);
  return cb;
};

const _off = (event: string, cb?: Function) => {
  if (!cb) {
    __listeners.delete(event);
    return;
  }
  const s = __listeners.get(event);
  if (s) {
    s.delete(cb);
    if (s.size === 0) __listeners.delete(event);
  }
};

const _once = (event: string, cb: Function) => {
  const wrapper = (...args: any[]) => {
    try { cb(...args); } finally { _off(event, wrapper); }
  };
  _on(event, wrapper);
  return wrapper;
};

const mockEmit = jest.fn();

const mockSocket: any = {
  id: 'socket-1',
  on: jest.fn((event: string, cb: Function) => _on(event, cb)),
  once: jest.fn((event: string, cb: Function) => _once(event, cb)),
  off: jest.fn((event: string, cb?: Function) => _off(event, cb)),
  emit: mockEmit,
  __trigger: (event: string, ...args: any[]) => {
    const s = __listeners.get(event);
    if (!s) return;
    Array.from(s).forEach(cb => cb(...args));
  },
  __reset: () => {
    __listeners.clear();
    mockEmit.mockClear();
    (mockSocket.on as jest.Mock).mockClear();
    (mockSocket.once as jest.Mock).mockClear();
    (mockSocket.off as jest.Mock).mockClear();
    mockSocket.id = 'socket-1';
  }
};

// Mock the socket module
jest.mock('../../socket', () => ({ socket: mockSocket }));

// Prepare mocks for react-router-dom
const mockNavigate = jest.fn();
let mockRoomId = 'room-1';
let mockUsername = 'Alice';
let mockLocationState: any = {};

jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useParams: () => ({ roomId: mockRoomId, username: mockUsername }),
  useLocation: () => ({ state: mockLocationState }),
}));

import { render, screen, fireEvent, act } from '@testing-library/react';
import LobbyPage from '../../pages/LobbyPage';

beforeEach(() => {
  mockSocket.__reset();
  mockNavigate.mockClear();
  // default params/state for tests; individual tests may override
  mockRoomId = 'room-1';
  mockUsername = 'Alice';
  mockLocationState = {};
  // mock alert
  (window as any).alert = jest.fn();
});

test('renders players and admin controls after roomJoin and kick emits correct payload', async () => {
  // ensure roomChecked true so component emits roomJoin on mount
  mockLocationState = { roomChecked: true };

  render(<LobbyPage />);

  // on mount, when roomChecked true, component emits roomJoin
  expect(mockSocket.emit).toHaveBeenCalledWith('roomJoin', { roomId: mockRoomId, username: mockUsername });

  // simulate server sending roomJoin with host === socket.id and two players
  const room = {
    host: mockSocket.id,
    playersUsernames: [
      { username: 'Alice', socketId: 's1' },
      { username: 'Bob', socketId: 's2' }
    ],
    hardcoreMode: false,
  };

  act(() => {
    mockSocket.__trigger('roomJoin', room);
  });

  // players shown
  expect(screen.getByText('Alice')).toBeInTheDocument();
  expect(screen.getByText('Bob')).toBeInTheDocument();

  // admin controls visible (Start Game + kick button)
  expect(screen.getByRole('button', { name: '🚀 Start Game' })).toBeInTheDocument();

  // find Bob's kick button (×)
  const kickButtons = screen.getAllByText('×');
  expect(kickButtons.length).toBeGreaterThan(0);

  // click first kick button -> should emit kick with kickedPlayer s2 and roomId
  fireEvent.click(kickButtons[0]);

  expect(mockSocket.emit).toHaveBeenCalledWith('kick', { kickedPlayer: 's2', roomId: mockRoomId });
});

test('startGame shows validation error when only 1 player and does not emit gameStart', async () => {
  mockLocationState = { roomChecked: true };

  render(<LobbyPage />);

  // server returns single-player room and host equals socket id
  const room = {
    host: mockSocket.id,
    playersUsernames: [{ username: 'Alice', socketId: 's1' }],
    hardcoreMode: false,
  };

  act(() => {
    mockSocket.__trigger('roomJoin', room);
  });

  // start game button should be visible (admin)
  const startBtn = screen.getByRole('button', { name: '🚀 Start Game' });
  expect(startBtn).toBeInTheDocument();

  // click start game -> should show error and not emit 'gameStart'
  fireEvent.click(startBtn);

  expect(screen.getByText('Cannot start a multiplayer game with 1 player')).toBeInTheDocument();

  // ensure no gameStart emit
  const calls = (mockSocket.emit as jest.Mock).mock.calls;
  const gameStartCall = calls.find((c: any[]) => c[0] === 'gameStart');
  expect(gameStartCall).toBeUndefined();
});

test('gameStart event navigates to /game with expected state (object payload)', async () => {
  // use default params
  mockLocationState = { roomChecked: true };

  render(<LobbyPage />);

  // simulate server gameStart with an object payload including hardcoreMode
  act(() => {
    mockSocket.__trigger('gameStart', { firstTetromino: 'T', hardcoreMode: true });
  });

  expect(mockNavigate).toHaveBeenCalledWith('/game', {
    state: {
      room: mockRoomId,
      player: mockUsername,
      firstTetromino: 'T',
      hardcoreMode: true,
    },
  });
});

test('leaveRoom emits leaveRoom and navigates to /', async () => {
  mockLocationState = { roomChecked: true };

  render(<LobbyPage />);

  const leaveBtn = screen.getByRole('button', { name: '🚪 Leave Room' });
  expect(leaveBtn).toBeInTheDocument();

  fireEvent.click(leaveBtn);

  expect(mockSocket.emit).toHaveBeenCalledWith('leaveRoom', { roomId: mockRoomId, username: mockUsername });
  expect(mockNavigate).toHaveBeenCalledWith('/');
});

test('cannotJoin triggers navigate to / and shows alert', async () => {
  // roomChecked falsy -> component will emit checkRoom and subscribe to cannotJoin
  mockLocationState = undefined;

  render(<LobbyPage />);

  // should have emitted checkRoom at mount
  expect(mockSocket.emit).toHaveBeenCalledWith('checkRoom', { roomId: mockRoomId, username: mockUsername });

  act(() => {
    mockSocket.__trigger('cannotJoin', 'room full');
  });

  expect(mockNavigate).toHaveBeenCalledWith('/');
  expect((window as any).alert).toHaveBeenCalledWith('Cannot join room: room full');
});

test('canJoin triggers roomJoin emit when not pre-checked', async () => {
  mockLocationState = undefined;

  render(<LobbyPage />);

  // initial checkRoom emit
  expect(mockSocket.emit).toHaveBeenCalledWith('checkRoom', { roomId: mockRoomId, username: mockUsername });

  // when server says canJoin, component should emit roomJoin
  act(() => {
    mockSocket.__trigger('canJoin');
  });

  expect(mockSocket.emit).toHaveBeenCalledWith('roomJoin', { roomId: mockRoomId, username: mockUsername });
});

test('toggleHardcoreMode emits toggleHardcoreMode when admin clicks checkbox', async () => {
  mockLocationState = { roomChecked: true };

  render(<LobbyPage />);

  // provide a room where current socket is host and hardcoreMode is false
  const room = {
    host: mockSocket.id,
    playersUsernames: [{ username: 'Alice', socketId: 's1' }, { username: 'Bob', socketId: 's2' }],
    hardcoreMode: false,
  };

  act(() => {
    mockSocket.__trigger('roomJoin', room);
  });

  // checkbox should be present and not checked
  const checkbox = screen.getByRole('checkbox') as HTMLInputElement;
  expect(checkbox).toBeInTheDocument();
  expect(checkbox.checked).toBe(false);

  // clicking the checkbox should emit toggleHardcoreMode with roomId
  fireEvent.click(checkbox);
  expect(mockSocket.emit).toHaveBeenCalledWith('toggleHardcoreMode', mockRoomId);
});

test('kicked event navigates to / and shows kicked alert', async () => {
  mockLocationState = { roomChecked: true };

  render(<LobbyPage />);

  act(() => {
    mockSocket.__trigger('kicked');
  });

  expect(mockNavigate).toHaveBeenCalledWith('/');
  expect((window as any).alert).toHaveBeenCalledWith("You've been kicked from " + mockRoomId);
});
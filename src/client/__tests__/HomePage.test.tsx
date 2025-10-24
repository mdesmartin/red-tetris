// TypeScript React test file for HomePage component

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

const mockSocket = {
  on: jest.fn((event: string, cb: Function) => _on(event, cb)),
  once: jest.fn((event: string, cb: Function) => _once(event, cb)),
  off: jest.fn((event: string, cb?: Function) => _off(event, cb)),
  emit: mockEmit,
  // test helper to trigger server events
  __trigger: (event: string, ...args: any[]) => {
    const s = __listeners.get(event);
    if (!s) return;
    // make a copy to allow mutations during iteration
    Array.from(s).forEach(cb => cb(...args));
  },
  // helper to reset internal listener state between tests
  __reset: () => {
    __listeners.clear();
    mockEmit.mockClear();
    (mockSocket.on as jest.Mock).mockClear();
    (mockSocket.once as jest.Mock).mockClear();
    (mockSocket.off as jest.Mock).mockClear();
  }
};

// Mock the socket module
jest.mock('../socket', () => ({ socket: mockSocket }));

// Mock react-router-dom's useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

import { render, screen, fireEvent, act } from '@testing-library/react';
import HomePage from '../pages/HomePage';

beforeEach(() => {
  // reset socket internals and mocked functions before each test
  mockSocket.__reset();
  mockNavigate.mockClear();
});

test('renders home and toggles between home and game setup', () => {
  render(<HomePage />);

  // Home view
  expect(screen.getByText('Home')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Solo' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Multi' })).toBeInTheDocument();

  // Expand multi setup
  fireEvent.click(screen.getByRole('button', { name: 'Multi' }));
  expect(screen.getByText('Game setup')).toBeInTheDocument();
  // inputs are identified by placeholder in component (labels are not associated via htmlFor)
  expect(screen.getByPlaceholderText('player name')).toBeInTheDocument();
  expect(screen.getByPlaceholderText('room name')).toBeInTheDocument();

  // Go back to home
  fireEvent.click(screen.getByText('Go back to home'));
  expect(screen.getByText('Home')).toBeInTheDocument();
});

test('shows validation error when username or room missing on submit', () => {
  render(<HomePage />);

  // go to setup
  fireEvent.click(screen.getByRole('button', { name: 'Multi' }));

  // clear username and room
  const username = screen.getByPlaceholderText('player name') as HTMLInputElement;
  const room = screen.getByPlaceholderText('room name') as HTMLInputElement;
  fireEvent.change(username, { target: { value: '' } });
  fireEvent.change(room, { target: { value: '' } });

  fireEvent.click(screen.getByRole('button', { name: 'Join / Create Game' }));

  expect(screen.getByText('Both the room id and username are mandatory')).toBeInTheDocument();
  // ensure no socket emit occurred
  expect(mockSocket.emit).not.toHaveBeenCalledWith('checkRoom', expect.anything());
});

test('emits checkRoom on submit and navigates on canJoin (multi flow)', () => {
  render(<HomePage />);

  // go to setup
  fireEvent.click(screen.getByRole('button', { name: 'Multi' }));

  const usernameInput = screen.getByPlaceholderText('player name') as HTMLInputElement;
  const roomInput = screen.getByPlaceholderText('room name') as HTMLInputElement;

  fireEvent.change(usernameInput, { target: { value: 'Alice' } });
  fireEvent.change(roomInput, { target: { value: 'room-X' } });

  // submit form
  fireEvent.click(screen.getByRole('button', { name: 'Join / Create Game' }));

  expect(mockSocket.emit).toHaveBeenCalledWith('checkRoom', { roomId: 'room-X', username: 'Alice' });

  // simulate server saying the client can join
  act(() => {
    mockSocket.__trigger('canJoin');
  });

  const expectedPath = `/${encodeURIComponent('room-X')}/${encodeURIComponent('Alice')}`;
  expect(mockNavigate).toHaveBeenCalledWith(expectedPath, { state: { roomChecked: true } });
});

test('solo flow: clicking Solo triggers checkRoom and navigates to /game on gameStart', () => {
  render(<HomePage />);

  // click Solo
  fireEvent.click(screen.getByRole('button', { name: 'Solo' }));

  // should have emitted checkRoom for a SOLO_ prefixed room and username 'Player'
  expect(mockSocket.emit).toHaveBeenCalled();
  // find a call to checkRoom
  const checkRoomCall = mockSocket.emit.mock.calls.find(c => c[0] === 'checkRoom');
  expect(checkRoomCall).toBeDefined();
  const payload = checkRoomCall![1];
  expect(payload.roomId).toMatch(/^SOLO_/);
  expect(payload.username).toBe('Player');

  // simulate server allowing join -> this will trigger the once('canJoin') handler,
  // which inside goToSoloGame registers a once for 'gameStart'.
  act(() => {
    mockSocket.__trigger('canJoin');
  });

  // simulate server sending the first tetromino / gameStart event
  act(() => {
    mockSocket.__trigger('gameStart', 'I');
  });

  // Find a navigate call to "/game"
  const navigateGameCall = mockNavigate.mock.calls.find(c => c[0] === '/game');
  expect(navigateGameCall).toBeDefined();
  const navState = navigateGameCall![1];
  expect(navState).toBeDefined();
  expect(navState.state).toMatchObject({
    room: expect.stringMatching(/^SOLO_/),
    player: 'Player',
    soloGame: true,
    firstTetromino: expect.any(String)
  });
});
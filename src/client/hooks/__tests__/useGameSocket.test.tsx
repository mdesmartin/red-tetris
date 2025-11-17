import React from 'react';
import { render, act, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock the socket module used by the hook. The test file is located at
// src/client/hooks/__tests__/useGameSocket.test.tsx so '../../socket' resolves
// to src/client/socket.ts which is what the hook imports.
const listeners: Record<string, Function[]> = {};

const mockSocket = {
  id: 'mock-socket-id',
  on: jest.fn((event: string, cb: Function) => {
    listeners[event] = listeners[event] || [];
    listeners[event].push(cb);
  }),
  off: jest.fn((event: string, cb: Function) => {
    listeners[event] = (listeners[event] || []).filter((f) => f !== cb);
  }),
  emit: jest.fn((_event: string, _payload?: any) => {
    // no-op; tests will assert calls to emit
  }),
  // helper used by tests to simulate server events
  __trigger(event: string, ...args: any[]) {
    (listeners[event] || []).forEach((fn) => fn(...args));
  },
};

jest.mock('../../socket', () => ({
  socket: mockSocket,
}));

import { useGameSocket } from '../useGameSocket';

// A small harness component that exposes the hook return via a ref-like prop
function Harness({ props, onReady }: { props: any; onReady?: (value: any) => void }) {
  const ret = useGameSocket(props as any);
  React.useEffect(() => {
    onReady?.(ret);
  }, [ret, onReady]);
  return null;
}

describe('useGameSocket', () => {
  beforeEach(() => {
    // clear listeners and mock calls
    for (const k of Object.keys(listeners)) delete listeners[k];
    jest.clearAllMocks();
  });

  test('initializes queue with provided firstTetromino and syncs UPDATE_QUEUE via dispatch', async () => {
    const dispatch = jest.fn();
    const initialGameState = { board: [], status: 'playing', lastClearedLines: 0, score: 0 };

    let hookReturn: any;
    render(<Harness props={{ room: undefined, player: undefined, soloGame: true, firstTetromino: 'L', gameState: initialGameState, dispatch }} onReady={(r) => (hookReturn = r)} />);

    // initial queue should start with firstTetromino 'L'
    expect(hookReturn.queue[0]).toBe('L');

    // The hook dispatches UPDATE_QUEUE on mount once for the queue sync effect
    await waitFor(() => expect(dispatch).toHaveBeenCalledWith({ type: 'UPDATE_QUEUE', queue: hookReturn.queue }));
  });

  test('appends tetronimo events to queue and dispatches update', async () => {
    const dispatch = jest.fn();
    const initialGameState = { board: [], status: 'playing', lastClearedLines: 0, score: 0 };

    let hookReturn: any;
    render(<Harness props={{ room: undefined, player: undefined, soloGame: true, firstTetromino: undefined, gameState: initialGameState, dispatch }} onReady={(r) => (hookReturn = r)} />);

    // simulate server sending a next tetromino
    act(() => {
      // @ts-ignore - using helper on mocked socket
      mockSocket.__trigger('tetronimo', 'I');
    });

    // The queue should grow and dispatch should be called with updated queue
    await waitFor(() => expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({ type: 'UPDATE_QUEUE' })));
    expect(hookReturn.queue.includes('I')).toBe(true);
  });

  test('handles spectrum events and updates opponentBoards', async () => {
    const dispatch = jest.fn();
    const initialGameState = { board: [], status: 'playing', lastClearedLines: 0, score: 0 };

    let hookReturn: any;
    render(<Harness props={{ room: 'room1', player: 'p1', soloGame: false, firstTetromino: undefined, gameState: initialGameState, dispatch }} onReady={(r) => (hookReturn = r)} />);

    const spectrum = { roomId: 'room1', playerId: 'other', playerUsername: 'op', board: [[0]] };

    act(() => {
      // @ts-ignore
      mockSocket.__trigger('spectrum', spectrum);
    });

    await waitFor(() => {
      const map = hookReturn.opponentBoards as Map<string, any>;
      expect(map.get('other')).toBeTruthy();
      expect(map.get('other').playerUsername).toBe('op');
    });
  });

  test('emits scoreUpdate when gameState.score changes (not solo)', async () => {
    const dispatch = jest.fn();
    // start with score 0
    const stateA = { board: [], status: 'playing', lastClearedLines: 0, score: 0 };
    const stateB = { ...stateA, score: 42 };

    // render controlled container so we can rerender with updated gameState
    function Container() {
      const [gameState, setGameState] = React.useState(stateA);
      React.useEffect(() => {
        // update score after mount
        setTimeout(() => setGameState(stateB), 0);
      }, []);
      // @ts-ignore - cast to any for tests
      useGameSocket({ room: 'r', player: 'p', soloGame: false, firstTetromino: undefined, gameState, dispatch } as any);
      return null;
    }

    render(<Container />);

    await waitFor(() => expect(mockSocket.emit).toHaveBeenCalledWith('scoreUpdate', expect.objectContaining({ score: 42 })));
  });

  test('emits playerLoss when status becomes gameover (not solo)', async () => {
    const dispatch = jest.fn();
    const stateA = { board: [], status: 'playing', lastClearedLines: 0, score: 0 };
    const stateB = { ...stateA, status: 'gameover' };

    function Container() {
      const [gameState, setGameState] = React.useState(stateA);
      React.useEffect(() => {
        // trigger gameover next tick
        setTimeout(() => setGameState(stateB), 0);
      }, []);
      // @ts-ignore - cast to any for tests
      useGameSocket({ room: 'room42', player: 'p', soloGame: false, firstTetromino: undefined, gameState, dispatch } as any);
      return null;
    }

    render(<Container />);

    await waitFor(() => expect(mockSocket.emit).toHaveBeenCalledWith('playerLoss', 'room42'));
  });

  test('sends lineClear penalty when lastClearedLines > 1 (not solo)', async () => {
    const dispatch = jest.fn();
    const stateA = { board: [], status: 'playing', lastClearedLines: 0, score: 0 };
    const stateB = { ...stateA, lastClearedLines: 3 };

    function Container() {
      const [gameState, setGameState] = React.useState(stateA);
      React.useEffect(() => {
        setTimeout(() => setGameState(stateB), 0);
      }, []);
      // @ts-ignore - cast to any for tests
      useGameSocket({ room: 'r', player: 'origin-player', soloGame: false, firstTetromino: undefined, gameState, dispatch } as any);
      return null;
    }

    render(<Container />);

    await waitFor(() => expect(mockSocket.emit).toHaveBeenCalledWith('lineClear', expect.objectContaining({ amount: 2 }))); // 3 - 1
  });
});

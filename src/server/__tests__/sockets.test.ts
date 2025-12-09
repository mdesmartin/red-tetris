import { jest } from '@jest/globals';

// Mock the utils module used by sockets.ts before importing setSocks
jest.mock('../utils.ts', () => ({
  getRandomPieceArray: jest.fn(() => ['I', 'O', 'T']),
}));

import { setSocks } from '../sockets';

type Emitted = { event: string; payload?: any };

function createMockSocket(id: string) {
  const handlers: Record<string, Function> = {};
  const emitted: Emitted[] = [];
  return {
    id,
    emitted,
    on(event: string, fn: Function) {
      handlers[event] = fn;
    },
    emit(event: string, payload?: any) {
      emitted.push({ event, payload });
    },
    // simulate client sending event to server
    trigger(event: string, payload?: any) {
      const h = handlers[event];
      if (h) h(payload);
    },
  };
}

function createMockIO() {
  let connectionHandler: Function | null = null;
  const sockets = new Map<string, any>();
  return {
    on(event: string, handler: Function) {
      if (event === 'connection') connectionHandler = handler;
    },
    // simulate connecting a socket
    connect(socket: any) {
      sockets.set(socket.id, socket);
      if (connectionHandler) connectionHandler(socket);
    },
    // used by server to emit to a specific socket id
    to(id: string) {
      return {
        emit: (event: string, payload?: any) => {
          const s = sockets.get(id);
          if (s && typeof s.emit === 'function') {
            s.emit(event, payload);
          }
        },
      };
    },
  };
}

describe('setSocks WebSocket handlers', () => {
  let io: any;

  beforeEach(() => {
    io = createMockIO();
    // initialize server behavior
    setSocks(io);
  });

  // it('echos message with "Server received:"', () => {
  //   const socketA = createMockSocket('A');
  //   io.connect(socketA);
  //   socketA.trigger('message', 'hello');
  //   expect(socketA.emitted.some(e => e.event === 'message' && e.payload === 'Server received: hello')).toBeTruthy();
  // });

  it('checkRoom and roomJoin behaviors', () => {
    const socketA = createMockSocket('A');
    io.connect(socketA);

    // room does not exist yet -> canJoin
    socketA.trigger('checkRoom', { roomId: 'roomX', username: 'alice' });
    expect(socketA.emitted.some(e => e.event === 'canJoin')).toBeTruthy();

    // create room via roomJoin
    socketA.trigger('roomJoin', { roomId: 'roomX', username: 'alice' });
    expect(socketA.emitted.some(e => e.event === 'roomJoin')).toBeTruthy();

    // connect second socket and try to use same username -> cannotJoin
    const socketB = createMockSocket('B');
    io.connect(socketB);
    socketB.trigger('checkRoom', { roomId: 'roomX', username: 'alice' });
    expect(socketB.emitted.some(e => e.event === 'cannotJoin')).toBeTruthy();
  });

  it('gameStart, spectrum, scoreUpdate and playerLoss flows', () => {
    const socketA = createMockSocket('A');
    const socketB = createMockSocket('B');

    io.connect(socketA);
    // A creates and joins room1
    socketA.trigger('roomJoin', { roomId: 'room1', username: 'alice' });

    io.connect(socketB);
    // B joins room1
    socketB.trigger('roomJoin', { roomId: 'room1', username: 'bob' });

    // Host (socketA) starts the game
    // Note: sockets in room should receive gameStart with first tetromino 'I'
    socketA.trigger('gameStart', { roomId: 'room1', soloGame: false });
    expect(socketA.emitted.some(e => e.event === 'gameStart' && e.payload.firstTetromino === 'I')).toBeTruthy();
    expect(socketB.emitted.some(e => e.event === 'gameStart' && e.payload.firstTetromino === 'I')).toBeTruthy();

    // Clear collected emitted arrays before next interactions for clarity
    socketA.emitted.length = 0;
    socketB.emitted.length = 0;

    // socketA places a tetromino (spectrum)
    // Prepare a spectrum payload (roomId required). Username resolved server-side.
    socketA.trigger('spectrum', { roomId: 'room1', board: [] });
    // socketB should receive 'spectrum' with playerUsername 'alice'
    const specReceived = socketB.emitted.find(e => e.event === 'spectrum');
    expect(specReceived).toBeDefined();
    expect(specReceived!.payload.playerUsername).toBe('alice');

    // socketA should receive next tetromino; after gameStart indexes were set to 1 so next is 'O'
    const tetA = socketA.emitted.find(e => e.event === 'tetronimo' || e.event === 'tetromino' || e.event === 'tetronimo');
    expect(tetA).toBeDefined();
    // The server code emits 'tetronimo' (note spelling) so check for that
    expect(socketA.emitted.some(e => e.event === 'tetronimo' && e.payload === 'O')).toBeTruthy();

    // scoreUpdate: socketA sends update -> both sockets get scoreUpdate with playerUsername
    socketA.emitted.length = 0;
    socketB.emitted.length = 0;
    socketA.trigger('scoreUpdate', { roomId: 'room1', score: 123 });
    expect(socketA.emitted.some(e => e.event === 'scoreUpdate' && e.payload.playerUsername === 'alice')).toBeTruthy();
    expect(socketB.emitted.some(e => e.event === 'scoreUpdate' && e.payload.playerUsername === 'alice')).toBeTruthy();

    // playerLoss: when B triggers loss, only one playing left -> both receive gameOver with remaining player's winnerId (A)
    socketA.emitted.length = 0;
    socketB.emitted.length = 0;
    socketB.trigger('playerLoss', 'room1');
    expect(socketA.emitted.some(e => e.event === 'gameOver' && e.payload.winnerId === 'A')).toBeTruthy();
    expect(socketB.emitted.some(e => e.event === 'gameOver' && e.payload.winnerId === 'A')).toBeTruthy();
  });

  it('kick and disconnect behaviors', () => {
    const socketA = createMockSocket('A');
    const socketB = createMockSocket('B');

    io.connect(socketA);
    socketA.trigger('roomJoin', { roomId: 'roomK', username: 'host' });

    io.connect(socketB);
    socketB.trigger('roomJoin', { roomId: 'roomK', username: 'victim' });

    // host kicks victim
    socketA.trigger('kick', { kickedPlayer: 'B', roomId: 'roomK' });
    expect(socketB.emitted.some(e => e.event === 'kicked')).toBeTruthy();

    // reconnect B to test disconnect behavior
    const socketC = createMockSocket('C');
    io.connect(socketC);
    socketC.trigger('roomJoin', { roomId: 'roomK', username: 'other' });

    // clear emitted arrays
    socketA.emitted.length = 0;
    socketC.emitted.length = 0;

    // simulate socketC disconnecting
    socketC.trigger('disconnect', undefined);
    // remaining player A should receive an updated 'roomJoin' reflecting C's removal
    expect(socketA.emitted.some(e => e.event === 'roomJoin')).toBeTruthy();
  });

  it('leaveRoom removes room when host was the only player', () => {
    const socketA = createMockSocket('A');
    io.connect(socketA);

    // A creates room r1
    socketA.trigger('roomJoin', { roomId: 'r1', username: 'solo' });

    // A leaves room -> room should be deleted
    socketA.trigger('leaveRoom', { roomId: 'r1', username: 'solo' });

    // New socket joins same room -> should become new host (new room created)
    const socketB = createMockSocket('B');
    io.connect(socketB);
    socketB.trigger('roomJoin', { roomId: 'r1', username: 'new' });

    const joinEvent = socketB.emitted.find(e => e.event === 'roomJoin');
    expect(joinEvent).toBeDefined();
    expect(joinEvent!.payload.host).toBe('B');
  });

  it('leaveRoom reassigns host when original host leaves and others remain', () => {
    const socketA = createMockSocket('A');
    const socketB = createMockSocket('B');

    io.connect(socketA);
    socketA.trigger('roomJoin', { roomId: 'r2', username: 'host' });

    io.connect(socketB);
    socketB.trigger('roomJoin', { roomId: 'r2', username: 'player' });

    // Clear previous emitted arrays for clarity
    socketB.emitted.length = 0;

    // Host leaves
    socketA.trigger('leaveRoom', { roomId: 'r2', username: 'host' });

    // The remaining player should receive updated roomJoin with new host assigned (B)
    const upd = socketB.emitted.find(e => e.event === 'roomJoin');
    expect(upd).toBeDefined();
    expect(upd!.payload.host).toBe('B');
  });

  it('spectrum triggers tetromino pool growth when index exceeds pool length', () => {
    const socketA = createMockSocket('A');
    const socketB = createMockSocket('B');
    io.connect(socketA);
    socketA.trigger('roomJoin', { roomId: 'r3', username: 'alice' });

    io.connect(socketB);
    socketB.trigger('roomJoin', { roomId: 'r3', username: 'bob' });

    // Start game to initialize tetromino indices (sets indices to 1)
    socketA.trigger('gameStart', { roomId: 'r3', soloGame: false });

    // Clear emitted arrays
    socketA.emitted.length = 0;
    socketB.emitted.length = 0;

    // Trigger spectrum enough times to push beyond initial mocked pool length (3)
    // First placement -> index 1 -> emits 'O'
    socketA.trigger('spectrum', { roomId: 'r3', board: [] });
    // Second placement -> index 2 -> emits 'T'
    socketA.trigger('spectrum', { roomId: 'r3', board: [] });
    // Third placement -> index 3 >= length -> server should push new pieces and emit from appended pool (expect 'I')
    socketA.trigger('spectrum', { roomId: 'r3', board: [] });

    // Check that other player received spectrum events with playerUsername 'alice'
    const spec = socketB.emitted.find(e => e.event === 'spectrum');
    expect(spec).toBeDefined();
    expect(spec!.payload.playerUsername).toBe('alice');

    // Check that socketA received a 'tetronimo' emission from the newly appended pool
    const tet = socketA.emitted.find(e => e.event === 'tetronimo');
    expect(tet).toBeDefined();
    // Because getRandomPieceArray is mocked to ['I','O','T'], appended pool should start with 'I'
    expect(socketA.emitted.some(e => e.event === 'tetronimo' && e.payload === 'I')).toBeTruthy();
  });

  it('disconnect removes room when the disconnected socket was the only player', () => {
    const socketA = createMockSocket('A');
    io.connect(socketA);

    socketA.trigger('roomJoin', { roomId: 'r4', username: 'solo' });

    // Disconnect the only player in the room
    socketA.trigger('disconnect', undefined);

    // New socket joins the same room -> should be host of a newly created room
    const socketC = createMockSocket('C');
    io.connect(socketC);
    socketC.trigger('roomJoin', { roomId: 'r4', username: 'rejoin' });

    const joinEvent = socketC.emitted.find(e => e.event === 'roomJoin');
    expect(joinEvent).toBeDefined();
    expect(joinEvent!.payload.host).toBe('C');
  });
  
});

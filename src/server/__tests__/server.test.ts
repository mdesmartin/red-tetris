// ...existing code...
import { jest } from '@jest/globals';

describe('src/server/index.ts bootstrap', () => {
  // make mockServer any to avoid strict jest.Mock generic complaints
  let mockServer: any;
  let mockIo: Record<string, any>;
  let ServerMock: jest.Mock;
  let setSocksMock: jest.Mock;
  // express.static mock
  let expressStaticMock: jest.Mock;
  let consoleLogSpy: ReturnType<typeof jest.spyOn>;

  beforeEach(() => {
    jest.resetModules();

    // mock http.createServer -> returns mockServer
    mockServer = {
      // prefix unused param with underscore to avoid TS6133
      listen: jest.fn((_port: number, _hostOrCb?: string | (() => void), _cb?: () => void) => {
        const callback = typeof _hostOrCb === 'function' ? _hostOrCb : _cb;
        if (typeof callback === 'function') callback();
      }),
    };
    jest.doMock('http', () => ({
      createServer: jest.fn(() => mockServer),
    }));

    // mock socket.io Server constructor -> returns mockIo
    mockIo = {};
    ServerMock = jest.fn().mockImplementation((_httpServer: any, _opts: any) => mockIo);
    jest.doMock('socket.io', () => ({ Server: ServerMock }));

    // mock local setSocks
    setSocksMock = jest.fn();
    jest.doMock('../sockets.ts', () => ({ setSocks: setSocksMock }));

    // mock express entirely to avoid loading real express implementation
    expressStaticMock = jest.fn();
    const expressMock: any = jest.fn(() => ({ use: jest.fn() }));
    expressMock.static = expressStaticMock;
    // attach any other properties used by other modules if needed
    expressMock.json = jest.fn();
    jest.doMock('express', () => expressMock);

    // spy console.log to capture startup message
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('starts HTTP server, constructs Socket.IO and calls setSocks', async () => {
    // import the module after all mocks are set up
    await import('../index.ts');

    // Server constructor should be called with our mockServer and cors options
    expect(ServerMock).toHaveBeenCalledTimes(1);
    const serverArgs = ServerMock.mock.calls[0] as any;
    expect(serverArgs[0]).toBe(mockServer);
    expect(serverArgs[1]).toBeDefined();
    expect((serverArgs[1] as any).cors).toBeDefined();
    expect((serverArgs[1] as any).cors.origin).toBe('*');

    // setSocks should be called with the object returned by the ServerMock
    expect(setSocksMock).toHaveBeenCalledTimes(1);
    expect(setSocksMock).toHaveBeenCalledWith(mockIo);

    // httpServer.listen should have been called with port 3001, host, and a callback
    expect(mockServer.listen).toHaveBeenCalledTimes(1);
    const listenArgs = mockServer.listen.mock.calls[0];
    expect(listenArgs[0]).toBe(3001);
    expect(listenArgs[1]).toBe('0.0.0.0');
    expect(typeof listenArgs[2]).toBe('function');

    // console.log should have been called indicating the server is running
    expect(consoleLogSpy).toHaveBeenCalled();
    expect(consoleLogSpy.mock.calls.some((c: any) => String(c[0]).includes('Server is running'))).toBeTruthy();
  });

  it('configures express.static to serve the dist folder', async () => {
    await import('../index.ts');

    expect(expressStaticMock).toHaveBeenCalled();
    const staticArg = expressStaticMock.mock.calls[0][0];
    // The static path should include "dist" (joined path)
    expect(String(staticArg)).toContain('dist');
  });
});
import { useParams, Link, useLocation } from 'react-router-dom';
import { useMemo, useReducer, useEffect, useRef } from 'react';
import { GRAVITY_MS } from '../game/config.ts';
import { createInitialState, gameReducer } from '../game/reducer.ts';
import { boardToCells } from '../mappers/boardToCells.ts';
import { useKeyboard } from '../hooks/useKeyboard.ts';
import { socket } from '../socket.ts';
import type { Spectrum } from '../../shared/DTO.ts';

type RouteParams = {
  room: string;
  player: string;
};

export default function GamePage() {
  const { room, player } = useParams<RouteParams>();
  const queue = useMemo(() => ['T', 'L', 'O', 'I', 'S', 'Z', 'J'] as const, []);
  const initial = useMemo(() => createInitialState(queue), [queue]);
  const [state, dispatch] = useReducer(gameReducer, initial);
  useKeyboard(dispatch);

  const location = useLocation();
  const { soloGame } = location.state || {};

  // Track previous board state to detect when a piece is locked
  const prevBoardRef = useRef(state.board);

  // Listen for spectrum updates from other players
  useEffect(() => {
    if (!soloGame) {
      const handleSpectrum = (spectrum: Spectrum) => {
        // TODO: Store opponent boards in state and display them
        console.log('Received spectrum from player:', spectrum.playerId);
      };

      socket.on('spectrum', handleSpectrum);

      return () => {
        socket.off('spectrum', handleSpectrum);
      };
    }
  }, [soloGame]);

  // gravity tick
  useEffect(() => {
    const interval = setInterval(() => {
      dispatch({ type: 'TICK' });
    }, GRAVITY_MS);
    return () => clearInterval(interval);
  }, []);

  // Emit spectrum when a piece is locked (board changes)
  useEffect(() => {
    if (!soloGame && room && prevBoardRef.current !== state.board) {
      const spectrum: Spectrum = {
        roomId: room,
        playerId: socket.id || '',
        board: state.board
      };
      socket.emit('spectrum', spectrum);
      prevBoardRef.current = state.board;
    }
  }, [state.board, room, soloGame]);

  // project board + active piece to renderable cells
  const cells = useMemo(() => boardToCells(state.board, state.active), [state.board, state.active]);

  return (
    <div className="h-screen bg-slate-900 text-slate-100 flex flex-col">
      <header className="flex items-center justify-between max-w-6xl w-full mx-auto px-4 py-3">
        <h1 className="text-xl font-semibold">Red Tetris</h1>
        <div className="text-sm text-slate-300">Room: <strong>{room}</strong> · Player: <strong>{player}</strong>{state.status === 'gameover' ? ' · Game Over' : ''}</div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 pb-4 grid grid-cols-1 lg:grid-cols-3 gap-4 overflow-hidden">
        <section className="lg:col-span-2 bg-slate-800 rounded-lg p-4 flex flex-col overflow-hidden relative">
          <h2 className="text-sm text-slate-300 mb-3">Your Board (10×20)</h2>
          <div className="flex-1 flex items-center justify-center overflow-hidden">
            <div
              className="max-w-full max-h-full aspect-[1/2]"
              style={{ height: 'calc(100vh - 160px)' }}
            >
              <div
                className="grid gap-px bg-slate-700 h-full w-full"
                style={{ gridTemplateColumns: 'repeat(10, 1fr)', gridTemplateRows: 'repeat(20, 1fr)' }}
              >
                {cells.map((row, ri) =>
                  row.map((cell, ci) => {
                    const kindToClass: Record<string, string> = {
                      I: 'bg-cyan-400',
                      O: 'bg-yellow-400',
                      T: 'bg-purple-500',
                      S: 'bg-green-500',
                      Z: 'bg-red-500',
                      J: 'bg-blue-500',
                      L: 'bg-orange-500',
                    };
                    const className = cell === 0 ? 'bg-slate-900' : kindToClass[String(cell)] ?? 'bg-indigo-500';
                    return <div key={`${ri}-${ci}`} className={className} />;
                  })
                )}
              </div>
            </div>
          </div>
          {state.status === 'gameover' && (
            <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
              <div className="text-3xl font-bold">Game Over</div>
            </div>
          )}
        </section>
        { !soloGame &&
          <aside className="bg-slate-800 rounded-lg p-4 overflow-hidden flex flex-col">
            <h2 className="text-sm text-slate-300 mb-3">Opponents</h2>
            <div className="space-y-4 overflow-auto pr-2">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx}>
                  <div className="text-xs text-slate-400 mb-1">Opponent {idx + 1}</div>
                  <div className="w-full">
                    <div className="aspect-[1/2] max-w-full" style={{ height: '160px' }}>
                      <div
                        className="grid gap-px bg-slate-700 h-full w-full"
                        style={{ gridTemplateColumns: 'repeat(10, 1fr)', gridTemplateRows: 'repeat(20, 1fr)' }}
                      >
                        {Array.from({ length: 200 }).map((__, j) => (
                          <div key={j} className="bg-slate-900" />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        }
      </main>

      <footer className="max-w-6xl w-full mx-auto px-4 py-3 text-sm text-slate-400 flex items-center justify-between">
        <Link to="/lobby" className="hover:underline">Back to Lobby</Link>
        <button
          className="ml-2 text-xs px-2 py-1 rounded bg-slate-700 hover:bg-slate-600"
          onClick={() => {
            const newBoard = state.board.map((r) => [...r]);
            if (newBoard.length) newBoard[0] = newBoard[0].map(() => 'I');
            dispatch({ type: 'SET_BOARD', board: newBoard });
          }}
        >
          Debug: Fill top row
        </button>
      </footer>
    </div>
  );
}



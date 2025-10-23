import { Link, useLocation } from 'react-router-dom';
import { useMemo, useReducer, useEffect, useRef, useState } from 'react';
import { GRAVITY_MS } from '../game/config.ts';
import { createInitialState, gameReducer } from '../game/reducer.ts';
import { boardToCells } from '../mappers/boardToCells.ts';
import { useKeyboard } from '../hooks/useKeyboard.ts';
import { socket } from '../socket.ts';
import { ScoreboardModal } from '../components/ScoreboardModal.tsx';
import type { Spectrum, Penalty, ScoreUpdate } from '../../shared/DTO.ts';
import type { TetrominoKind, Board } from '../game/types.ts';

export default function GamePage() {
  const location = useLocation();
  const { soloGame, room, player, firstTetromino } = location.state || {};
  
  const [queue, setQueue] = useState<TetrominoKind[]>(firstTetromino ? [firstTetromino] : ['T', 'L', 'O', 'I', 'S', 'Z', 'J']);
  const initial = useMemo(() => createInitialState(queue), []);
  const [state, dispatch] = useReducer(gameReducer, initial);
  const [isWinner, setIsWinner] = useState(false);
  const [winnerId, setWinnerId] = useState<string | null>(null);
  const [showScoreboard, setShowScoreboard] = useState(false);
  const [opponentBoards, setOpponentBoards] = useState<Map<string, { playerId: string, playerUsername: string, board: Board }>>(new Map());
  const [playerScores, setPlayerScores] = useState<Map<string, { playerUsername: string, score: number }>>(new Map());
  useKeyboard(dispatch);

  // Log on mount only
  useEffect(() => {
    console.log('[CLIENT GAME] GamePage mounted with firstTetromino:', firstTetromino);
    console.log('[CLIENT GAME] Initial queue:', queue);
  }, []);

  // Track previous board state to detect when a piece is locked
  const prevBoardRef = useRef(state.board);

  // Listen for spectrum updates from other players
  useEffect(() => {
    const handleSpectrum = (spectrum: Spectrum) => {
      console.log('Received spectrum from player:', spectrum.playerId, spectrum.playerUsername);
      if (spectrum.playerId !== socket.id) {
        setOpponentBoards(prev => {
          const newBoards = new Map(prev);
          newBoards.set(spectrum.playerId, { 
            playerId: spectrum.playerId, 
            playerUsername: spectrum.playerUsername,
            board: spectrum.board 
          });
          return newBoards;
        });
      }
    };

    socket.on('spectrum', handleSpectrum);

    return () => {
      socket.off('spectrum', handleSpectrum);
    };
  }, []);

  // Listen for new tetrominos from server
  useEffect(() => {
    const handleTetromino = (tetromino: TetrominoKind) => {
      console.log('[CLIENT] Received tetromino from server:', tetromino);
      setQueue(prevQueue => {
        console.log('[CLIENT] Queue before:', prevQueue);
        const newQueue = [...prevQueue, tetromino];
        console.log('[CLIENT] Queue after:', newQueue);
        return newQueue;
      });
    };

    socket.on('tetronimo', handleTetromino);

    return () => {
      socket.off('tetronimo', handleTetromino);
    };
  }, []);

  // Listen for game over event from server
  useEffect(() => {
    const handleGameOver = (receivedWinnerId: string) => {
      console.log('[CLIENT] Game over! Winner:', receivedWinnerId, 'My ID:', socket.id);
      setWinnerId(receivedWinnerId);
      if (receivedWinnerId === socket.id) {
        setIsWinner(true);
      }
      setShowScoreboard(true);
    };

    socket.on('gameOver', handleGameOver);

    return () => {
      socket.off('gameOver', handleGameOver);
    };
  }, []);

  // Emit playerLoss event when status becomes gameover
  useEffect(() => {
    if (state.status === 'gameover' && room && !soloGame) {
      console.log('[CLIENT] Emitting playerLoss for room:', room);
      socket.emit('playerLoss', room);
    }
  }, [state.status, room, soloGame]);

  // Listen for penalty events from server
  useEffect(() => {
    const handlePenalty = (penalty: Penalty) => {
      console.log('[CLIENT] Received penalty:', penalty);
      console.log('[CLIENT] Penalty amount:', penalty.amount, 'lines from player:', penalty.origin);
      
      dispatch({ type: 'ADD_PENALTY', amount: penalty.amount });
    };

    socket.on('penalty', handlePenalty);

    return () => {
      socket.off('penalty', handlePenalty);
    };
  }, []);

  // Listen for score updates from other players
  useEffect(() => {
    const handleScoreUpdate = (scoreUpdate: ScoreUpdate) => {
      console.log('[CLIENT] Received score update:', scoreUpdate);
      setPlayerScores(prev => {
        const newScores = new Map(prev);
        newScores.set(scoreUpdate.playerId, {
          playerUsername: scoreUpdate.playerUsername,
          score: scoreUpdate.score
        });
        return newScores;
      });
    };

    socket.on('scoreUpdate', handleScoreUpdate);

    return () => {
      socket.off('scoreUpdate', handleScoreUpdate);
    };
  }, []);

  useEffect(() => {
    if (state.lastClearedLines > 1 && room && !soloGame) {
      const penaltyAmount = state.lastClearedLines - 1;
      console.log('[CLIENT] Cleared', state.lastClearedLines, 'lines! Sending', penaltyAmount, 'penalty lines to opponents.');
      const penalty: Penalty = {
        roomId: room,
        origin: player,
        amount: penaltyAmount
      };
      socket.emit('lineClear', penalty);
    }
  }, [state.lastClearedLines, room, player, soloGame]);

  // Sync queue with reducer when it changes
  useEffect(() => {
    dispatch({ type: 'UPDATE_QUEUE', queue });
  }, [queue]);

  // gravity tick
  useEffect(() => {
    const interval = setInterval(() => {
      dispatch({ type: 'TICK' });
    }, GRAVITY_MS);
    return () => clearInterval(interval);
  }, []);

  // Emit spectrum when a piece is locked (board changes)
  useEffect(() => {
    if (room && prevBoardRef.current !== state.board) {
      const spectrum: Spectrum = {
        roomId: room,
        playerId: socket.id || '',
        playerUsername: player || '',
        board: state.board
      };
      socket.emit('spectrum', spectrum);
      prevBoardRef.current = state.board;
    }
  }, [state.board, room, player]);

  useEffect(() => {
    if (room && !soloGame) {
      const scoreUpdate: ScoreUpdate = {
        roomId: room,
        playerId: socket.id || '',
        playerUsername: player || '',
        score: state.score
      };
      console.log('[CLIENT] Emitting score update:', scoreUpdate);
      socket.emit('scoreUpdate', scoreUpdate);
    }
  }, [state.score, room, player, soloGame]);

  const cells = useMemo(() => boardToCells(state.board, state.active), [state.board, state.active]);

  const scoreboardData = useMemo(() => {
    const scores: { playerId: string; playerUsername: string; score: number }[] = [];

    scores.push({
      playerId: socket.id || '',
      playerUsername: player || 'You',
      score: state.score
    });
    
    playerScores.forEach((value, playerId) => {
      if (playerId !== socket.id) {
        scores.push({
          playerId,
          playerUsername: value.playerUsername,
          score: value.score
        });
      }
    });
    
    return scores.sort((a, b) => b.score - a.score);
  }, [playerScores, state.score, player]);

  return (
    <div className="h-screen flex flex-col">
      <header className="flex items-center justify-between max-w-6xl w-full mx-auto px-4 py-3">
        <h1 className="text-xl font-semibold">Red Tetris</h1>
        { !soloGame && 
        <div className="text-sm text-gray-400 dark:text-slate-300">Room: <strong>{room}</strong> · Player: <strong>{player}</strong>{state.status === 'gameover' ? ' · Game Over' : ''}</div>}
      </header>

      <main className={`flex-1 max-w-6xl w-full mx-auto px-4 pb-4 grid grid-cols-1 ${soloGame ? '' : 'lg:grid-cols-3'} gap-4 overflow-hidden`}>
        <section className={`${soloGame ? '' : 'lg:col-span-2'} bg-white dark:bg-slate-800 rounded-lg p-4 flex flex-col overflow-hidden relative`}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm text-slate-300">Your Board (10×20)</h2>
            <div className="text-lg font-bold text-yellow-400">
              Score: <span className="text-2xl">{state.score}</span>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center overflow-hidden">
            <div
              className="max-w-full max-h-full aspect-[1/2]"
              style={{ height: 'calc(100vh - 160px)' }}
            >
              <div
                className="grid gap-px bg-white dark:bg-slate-700 h-full w-full"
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
                      G: 'bg-gray-600',
                    };
                    const className = cell === 0 ? 'bg-purple-100 dark:bg-slate-900' : kindToClass[String(cell)] ?? 'bg-indigo-500';
                    return <div key={`${ri}-${ci}`} className={className} />;
                  })
                )}
              </div>
            </div>
          </div>
          {state.status === 'gameover' && !isWinner && (
            <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
              <div className="text-center">
                <div className="text-5xl font-bold text-yellow-400 mb-4">💀</div>
                <div className="text-4xl font-bold text-red-500">Game Over</div>
                <div className="text-lg text-slate-300 mt-2">You lost!</div>
                <Link 
                  to="/" 
                  className="mt-6 inline-block px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-slate-100 dark:bg-slate-700 darK:hover:bg-slate-600 rounded-lg font-semibold transition-colors"
                >
                  Back to Home
                </Link>
              </div>
            </div>
          )}
          {isWinner && (
            <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
              <div className="text-center">
                <div className="text-5xl font-bold text-yellow-400 mb-4">🏆</div>
                <div className="text-4xl font-bold text-yellow-400">You Win!</div>
                <div className="text-lg text-slate-300 mt-2">Congratulations!</div>
                <Link 
                  to="/" 
                  className="mt-6 inline-block px-6 py-3 bg-yellow-600 hover:bg-yellow-500 rounded-lg font-semibold transition-colors"
                >
                  Back to Home
                </Link>
              </div>
            </div>
          )}
        </section>
        { !soloGame &&
          <aside className="bg-white dark:bg-slate-800 rounded-lg p-4 overflow-hidden flex flex-col">
            <h2 className="text-sm text-gray-400 dark:text-slate-300 mb-3">Opponents ({opponentBoards.size})</h2>
            <div className="space-y-4 overflow-auto pr-2">
              {Array.from(opponentBoards.values()).map((opponent) => {
                const kindToClass: Record<string, string> = {
                  I: 'bg-cyan-400',
                  O: 'bg-yellow-400',
                  T: 'bg-purple-500',
                  S: 'bg-green-500',
                  Z: 'bg-red-500',
                  J: 'bg-blue-500',
                  L: 'bg-orange-500',
                  G: 'bg-gray-600',
                };
                return (
                  <div key={opponent.playerId}>
                    <div className="text-xs text-slate-400 mb-1">{opponent.playerUsername}</div>
                    <div className="w-full">
                      <div className="aspect-[1/2] max-w-full" style={{ height: '160px' }}>
                        <div
                          className="grid gap-px bg-white dark:bg-slate-700 h-full w-full"
                          style={{ gridTemplateColumns: 'repeat(10, 1fr)', gridTemplateRows: 'repeat(20, 1fr)' }}
                        >
                          {opponent.board.map((row, ri) =>
                            row.map((cell, ci) => {
                              const className = cell === 0 ? 'bg-purple-100 dark:bg-slate-900' : kindToClass[String(cell)] ?? 'bg-indigo-500';
                              return <div key={`${ri}-${ci}`} className={className} />;
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {opponentBoards.size === 0 && (
                <div className="text-xs text-slate-500 italic">No opponents yet...</div>
              )}
            </div>
          </aside>
        }
      </main>

      <footer className="max-w-6xl w-full mx-auto px-4 py-3 text-sm text-slate-400 flex items-center justify-between">
        <Link to={soloGame ? "/" : "/lobby"} className="hover:underline">{soloGame ? "Back to Home" : "Back to Lobby"}</Link>
        {/* <button
          className="ml-2 text-xs px-2 py-1 rounded bg-slate-700 hover:bg-slate-600"
          onClick={() => {
            const newBoard = state.board.map((r) => [...r]);
            if (newBoard.length) newBoard[0] = newBoard[0].map(() => 'I');
            dispatch({ type: 'SET_BOARD', board: newBoard });
          }}
        >
          Debug: Fill top row
        </button> */}
      </footer>

      <ScoreboardModal
        show={showScoreboard && !soloGame}
        isWinner={isWinner}
        winnerId={winnerId}
        currentPlayerId={socket.id || ''}
        players={scoreboardData}
      />
    </div>
  );
}



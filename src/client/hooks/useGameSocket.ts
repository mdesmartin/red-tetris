import { useState, useEffect, useRef } from 'react';
import { socket } from '../socket';
import type { Spectrum, Penalty, ScoreUpdate } from '../../shared/DTO';
import type { TetrominoKind, Board } from '../game/types';
import type { GameAction, GameState } from '../game/reducer';

type UseGameSocketProps = {
  room: string | undefined;
  player: string | undefined;
  soloGame: boolean | undefined;
  firstTetromino: TetrominoKind | undefined;
  gameState: GameState;
  dispatch: (action: GameAction) => void;
};

type UseGameSocketReturn = {
  queue: TetrominoKind[];
  opponentBoards: Map<string, { playerId: string; playerUsername: string; board: Board }>;
  playerScores: Map<string, { playerUsername: string; score: number }>;
  isWinner: boolean;
  winnerId: string | null;
  showScoreboard: boolean;
  finalScores: Array<{ playerId: string; playerUsername: string; score: number }> | null;
};

export function useGameSocket({
  room,
  player,
  soloGame,
  firstTetromino,
  gameState,
  dispatch,
}: UseGameSocketProps): UseGameSocketReturn {

  // STATE INITIALIZATION  
  const [queue, setQueue] = useState<TetrominoKind[]>(
    firstTetromino ? [firstTetromino] : ['T', 'L', 'O', 'I', 'S', 'Z', 'J']
  );
  const [isWinner, setIsWinner] = useState(false);
  const [winnerId, setWinnerId] = useState<string | null>(null);
  const [showScoreboard, setShowScoreboard] = useState(false);
  const [finalScores, setFinalScores] = useState<Array<{ playerId: string; playerUsername: string; score: number }> | null>(null);
  const [opponentBoards, setOpponentBoards] = useState<
    Map<string, { playerId: string; playerUsername: string; board: Board }>
  >(new Map());
  const [playerScores, setPlayerScores] = useState<
    Map<string, { playerUsername: string; score: number }>
  >(new Map());

  const prevBoardRef = useRef(gameState.board);

  // INCOMING

  // Spectrum updates from other players
  useEffect(() => {
    const handleSpectrum = (spectrum: Spectrum) => {
      if (spectrum.playerId !== socket.id) {
        setOpponentBoards((prev) => {
          const newBoards = new Map(prev);
          newBoards.set(spectrum.playerId, {
            playerId: spectrum.playerId,
            playerUsername: spectrum.playerUsername,
            board: spectrum.board,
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

  // Next tetromino from server
  useEffect(() => {
    const handleTetromino = (tetromino: TetrominoKind) => {
      setQueue((prevQueue) => [...prevQueue, tetromino]);
    };

    socket.on('tetronimo', handleTetromino);

    return () => {
      socket.off('tetronimo', handleTetromino);
    };
  }, []);

  // Game over event
  useEffect(() => {
    const handleGameOver = (data: any) => {
      // Handle both old format (string) and new format (object with winnerId and finalScores)
      if (typeof data === 'string') {
        // Old format - just winnerId
        setWinnerId(data);
        if (data === socket.id) {
          setIsWinner(true);
        }
      } else {
        // New format - object with winnerId and finalScores
        setWinnerId(data.winnerId);
        if (data.winnerId === socket.id) {
          setIsWinner(true);
        }
        if (data.finalScores) {
          setFinalScores(data.finalScores);
        }
      }
      setShowScoreboard(true);
    };

    socket.on('gameOver', handleGameOver);

    return () => {
      socket.off('gameOver', handleGameOver);
    };
  }, []);

  // Penalty lines from opponents
  useEffect(() => {
    const handlePenalty = (penalty: Penalty) => {
      dispatch({ type: 'ADD_PENALTY', amount: penalty.amount });
    };

    socket.on('penalty', handlePenalty);

    return () => {
      socket.off('penalty', handlePenalty);
    };
  }, [dispatch]);

  // Score updates from other players
  useEffect(() => {
    const handleScoreUpdate = (scoreUpdate: ScoreUpdate) => {
      setPlayerScores((prev) => {
        const newScores = new Map(prev);
        newScores.set(scoreUpdate.playerId, {
          playerUsername: scoreUpdate.playerUsername,
          score: scoreUpdate.score,
        });
        return newScores;
      });
    };

    socket.on('scoreUpdate', handleScoreUpdate);

    return () => {
      socket.off('scoreUpdate', handleScoreUpdate);
    };
  }, []);

  // OUTGOING

  // Player loses
  useEffect(() => {
    if (gameState.status === 'gameover' && room && !soloGame) {
      socket.emit('playerLoss', room);
    }
  }, [gameState.status, room, soloGame]);

  // Penalty when clearing multiple lines
  useEffect(() => {
    if (gameState.lastClearedLines > 1 && room && !soloGame) {
      const penaltyAmount = gameState.lastClearedLines - 1;
      const penalty: Penalty = {
        roomId: room,
        origin: player || '',
        amount: penaltyAmount,
      };
      socket.emit('lineClear', penalty);
    }
  }, [gameState.lastClearedLines, room, player, soloGame]);

  // Spectrum updates when piece is locked
  useEffect(() => {
    if (room && prevBoardRef.current !== gameState.board) {
      const spectrum: Spectrum = {
        roomId: room,
        playerId: socket.id || '',
        playerUsername: player || '',
        board: gameState.board,
      };
      socket.emit('spectrum', spectrum);
      prevBoardRef.current = gameState.board;
    }
  }, [gameState.board, room, player]);

  // Score updates
  useEffect(() => {
    if (room && !soloGame) {
      const scoreUpdate: ScoreUpdate = {
        roomId: room,
        playerId: socket.id || '',
        playerUsername: player || '',
        score: gameState.score,
      };
      socket.emit('scoreUpdate', scoreUpdate);
    }
  }, [gameState.score, room, player, soloGame]);

  // INTERNAL

  // Sync queue to game reducer
  useEffect(() => {
    dispatch({ type: 'UPDATE_QUEUE', queue });
  }, [queue, dispatch]);

  return {
    queue,
    opponentBoards,
    playerScores,
    isWinner,
    winnerId,
    showScoreboard,
    finalScores,
  };
}

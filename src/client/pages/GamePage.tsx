import { Link, useLocation } from "react-router-dom";
import { useMemo, useReducer, useState, useEffect } from "react";
import { createInitialState, gameReducer } from "../game/reducer.ts";
import { boardToCells } from "../game/boardToCells.ts";
import { useKeyboard } from "../hooks/useKeyboard.ts";
import { useGameSocket } from "../hooks/useGameSocket.ts";
import { useGameAcceleration } from "../hooks/useGameAcceleration.ts";
import { socket } from "../socket.ts";
import { ScoreboardModal } from "../components/game/ScoreboardModal.tsx";
import { GameBoard } from "../components/game/GameBoard.tsx";
import { GameOverlay } from "../components/game/GameOverlay.tsx";
import { OpponentsList } from "../components/game/OpponentsList.tsx";

export default function GamePage() {
  const location = useLocation();
  const { soloGame, room, player, firstTetromino, hardcoreMode } = location.state || {};

  const initial = useMemo(
    () =>
      createInitialState(
        firstTetromino ? [firstTetromino] : ["T", "L", "O", "I", "S", "Z", "J"]
      ),
    []
  );
  const [state, dispatch] = useReducer(gameReducer, initial);
  const [gameFinished, setGameFinished] = useState(false);

  useKeyboard(dispatch);

  const { opponentBoards, playerScores, isWinner, winnerId, showScoreboard } =
    useGameSocket({
      room,
      player,
      soloGame,
      firstTetromino,
      gameState: state,
      dispatch,
    });

  useEffect(() => {
    if (showScoreboard && !soloGame) {
      setGameFinished(true);
    }
  }, [showScoreboard, soloGame]);

  const shouldTick = useMemo(() => {
    if (soloGame) {
      return state.status === 'playing';
    }
    return state.status === 'playing' && !gameFinished;
  }, [soloGame, state.status, gameFinished]);

  useGameAcceleration({
    enabled: shouldTick,
    enableAcceleration: hardcoreMode || false,
    onTick: () => dispatch({ type: "TICK" }),
  });

  const cells = useMemo(
    () => boardToCells(state.board, state.active),
    [state.board, state.active]
  );

  const scoreboardData = useMemo(() => {
    const scores: {
      playerId: string;
      playerUsername: string;
      score: number;
    }[] = [];

    scores.push({
      playerId: socket.id || "",
      playerUsername: player || "You",
      score: state.score,
    });

    if (localStorage.getItem("highscore")) {
      const highscore = parseInt(localStorage.getItem("highscore") || "0", 10);
      if (state.score > highscore) {
        localStorage.setItem("highscore", state.score.toString());
      }
    }
    else
      localStorage.setItem("highscore", state.score.toString());



    playerScores.forEach((value, playerId) => {
      if (playerId !== socket.id) {
        scores.push({
          playerId,
          playerUsername: value.playerUsername,
          score: value.score,
        });
      }
    });

    return scores.sort((a, b) => b.score - a.score);
  }, [playerScores, state.score, player]);

  return (
    <div className="h-screen flex flex-col">
      <header className="flex items-center justify-between max-w-6xl w-full mx-auto px-4 py-3">
        <h1 className="text-xl font-semibold">Red Tetris</h1>
        {!soloGame && (
          <div className="text-sm text-gray-400 dark:text-slate-300">
            Room: <strong>{room}</strong> · Player: <strong>{player}</strong>
            {state.status === "gameover" ? " · Game Over" : ""}
          </div>
        )}
      </header>

      <main
        className={`flex-1 max-w-6xl w-full mx-auto px-4 pb-4 grid grid-cols-1 ${
          soloGame ? "" : "lg:grid-cols-3"
        } gap-4 overflow-hidden`}
      >
        <section
          className={`${
            soloGame ? "" : "lg:col-span-2"
          } bg-white dark:bg-slate-800 rounded-lg p-4 flex flex-col overflow-hidden relative`}
        >
          <GameBoard cells={cells} score={state.score} soloGame={soloGame} />
          <GameOverlay status={state.status} isWinner={isWinner} />
        </section>
        {!soloGame && <OpponentsList opponents={opponentBoards} />}
      </main>

      <footer className="max-w-6xl w-full mx-auto px-4 py-3 text-sm text-slate-400 flex items-center justify-between">
        <Link to={soloGame ? "/" : "/lobby"} className="hover:underline">
          {soloGame ? "Back to Home" : "Back to Lobby"}
        </Link>
      </footer>

      <ScoreboardModal
        show={showScoreboard && !soloGame}
        isWinner={isWinner}
        winnerId={winnerId}
        currentPlayerId={socket.id || ""}
        players={scoreboardData}
      />
    </div>
  );
}

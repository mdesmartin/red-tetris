import { Link, useLocation } from "react-router-dom";
import { useMemo, useReducer, useEffect } from "react";
import { GRAVITY_MS } from "../game/constants.ts";
import { createInitialState, gameReducer } from "../game/reducer.ts";
import { boardToCells } from "../game/boardToCells.ts";
import { useKeyboard } from "../hooks/useKeyboard.ts";
import { useGameSocket } from "../hooks/useGameSocket.ts";
import { socket } from "../socket.ts";
import { ScoreboardModal } from "../components/game/ScoreboardModal.tsx";
import { GameBoard } from "../components/game/GameBoard.tsx";
import { GameOverlay } from "../components/game/GameOverlay.tsx";
import { OpponentsList } from "../components/game/OpponentsList.tsx";

export default function GamePage() {
  const location = useLocation();
  const { soloGame, room, player, firstTetromino } = location.state || {};

  const initial = useMemo(
    () =>
      createInitialState(
        firstTetromino ? [firstTetromino] : ["T", "L", "O", "I", "S", "Z", "J"]
      ),
    []
  );
  const [state, dispatch] = useReducer(gameReducer, initial);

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
    const interval = setInterval(() => {
      dispatch({ type: "TICK" });
    }, GRAVITY_MS);
    return () => clearInterval(interval);
  }, []);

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
    <div className="h-screen bg-slate-900 text-slate-100 flex flex-col">
      <header className="flex items-center justify-between max-w-6xl w-full mx-auto px-4 py-3">
        <h1 className="text-xl font-semibold">Red Tetris</h1>
        {!soloGame && (
          <div className="text-sm text-slate-300">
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
          } bg-slate-800 rounded-lg p-4 flex flex-col overflow-hidden relative`}
        >
          <GameBoard cells={cells} score={state.score} />
          <GameOverlay status={state.status} isWinner={isWinner} />
        </section>
        {!soloGame && <OpponentsList opponents={opponentBoards} />}
      </main>

      <footer className="max-w-6xl w-full mx-auto px-4 py-3 text-sm text-slate-400 flex items-center justify-between">
        <Link to={soloGame ? "/" : "/lobby"} className="hover:underline">
          {soloGame ? "Back to Home" : "Back to Lobby"}
        </Link>
        <button
          className="ml-2 text-xs px-2 py-1 rounded bg-slate-700 hover:bg-slate-600"
          onClick={() => {
            const newBoard = state.board.map((r) => [...r]);
            if (newBoard.length) newBoard[0] = newBoard[0].map(() => "I");
            dispatch({ type: "SET_BOARD", board: newBoard });
          }}
        >
          Debug: Fill top row
        </button>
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

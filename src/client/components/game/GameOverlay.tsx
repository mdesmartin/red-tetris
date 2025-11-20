import { useNavigate } from 'react-router-dom';
import type { GameStatus } from '../../game/reducer';
import { socket } from "../../socket.ts";


type Props = {
  status: GameStatus;
  isWinner: boolean;
  room: string;
  player: string;
};

export function GameOverlay({ status, isWinner, room, player }: Props) {
  const navigate = useNavigate();

  if (status !== 'gameover' && !isWinner) {
    return null;
  }

  const backHome = () => {
    console.log("Leaving room:", room, "Player:", player);
    socket.emit('leaveRoom', { roomId: room, username: player });
    navigate("/");
  }

  const backLobby = () => {
    navigate(`/${encodeURIComponent(room)}/${encodeURIComponent(player)}`, {state: { roomChecked: true }});
  }

  if (isWinner) {
    return (
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center">
        <div className="text-center glass-bright rounded-2xl p-12 shadow-2xl shadow-yellow-500/50">
          <div className="text-7xl mb-4 animate-bounce">🏆</div>
          <div className="text-5xl font-bold bg-gradient-to-r from-yellow-300 to-orange-400 bg-clip-text text-transparent mb-2">
            You Win!
          </div>
          <div className="text-lg text-purple-200 mt-2">Congratulations, cosmic champion! ✨</div>
          <button 
            onClick={() => backLobby()}
            className="mt-8 me-4 inline-block px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 rounded-xl font-bold text-slate-900 shadow-lg shadow-purple-500/50 transition-all duration-300 hover:scale-105"
          >
            Back to Lobby
          </button>
          <button 
            onClick={() => backHome()}
            className="mt-8 inline-block px-8 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 rounded-xl font-bold text-slate-900 shadow-lg shadow-yellow-500/50 transition-all duration-300 hover:scale-105"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center">
      <div className="text-center glass-bright rounded-2xl p-12 shadow-2xl shadow-red-500/50">
        <div className="text-7xl mb-4">💀</div>
        <div className="text-5xl font-bold bg-gradient-to-r from-red-400 to-pink-500 bg-clip-text text-transparent mb-2">
          Game Over
        </div>
        <div className="text-lg text-purple-200 mt-2">Better luck next time, space explorer! 🌟</div>
        <button 
          onClick={() => backLobby()}
          className="me-4 inline-block px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 rounded-xl font-bold text-slate-900 shadow-lg shadow-purple-500/50 transition-all duration-300 hover:scale-105"
        >
          Back to Lobby
        </button>
        <button 
          onClick={() => backHome()}
          className="mt-8 inline-block px-8 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 rounded-xl font-bold text-slate-900 shadow-lg shadow-yellow-500/50 transition-all duration-300 hover:scale-105"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}

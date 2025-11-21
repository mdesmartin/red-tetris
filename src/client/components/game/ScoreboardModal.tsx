import { useNavigate } from 'react-router-dom';
import { socket } from "../../socket.ts";

type Player = {
  playerId: string;
  playerUsername: string;
  score: number;
};

type Props = {
  show: boolean;
  isWinner: boolean;
  winnerId: string | null;
  currentPlayerId: string;
  room: string;
  players: Player[];
};

export function ScoreboardModal({ show, isWinner, winnerId, room, currentPlayerId, players }: Props) {
  if (!show) return null;
  let navigate = useNavigate();

  const backHome = () => {
    let username = players.find(p => p.playerId === currentPlayerId)?.playerUsername || 'Player';
    socket.emit('leaveRoom', { roomId: room, username: username });
    navigate("/");
  }
  const backLobby = () => {
    let username = players.find(p => p.playerId === currentPlayerId)?.playerUsername || 'Player';
    navigate(`/${encodeURIComponent(room)}/${encodeURIComponent(username)}`, {state: { roomChecked: true }});
  }
  
  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="glass-bright rounded-2xl p-8 max-w-2xl w-full mx-4 shadow-2xl shadow-purple-500/50 border-2 border-purple-500/50">
        <div className="text-center mb-8">
          <div className="text-6xl mb-3 animate-bounce">
            {isWinner ? '🏆' : '💀'}
          </div>
          <div className="text-4xl font-bold bg-gradient-to-r from-yellow-300 to-orange-400 bg-clip-text text-transparent mb-2">
            {isWinner ? 'Victory!' : 'Game Over'}
          </div>
          <h2 className="text-2xl font-bold text-purple-200">Final Scores</h2>
        </div>
        
        <div className="space-y-3">
          {players.map((playerData, index) => {
            const isCurrentPlayer = playerData.playerId === currentPlayerId;
            const isTheWinner = playerData.playerId === winnerId;
            const medals = ['🥇', '🥈', '🥉', '💩'];
            const scoreMedal = medals[index] || '💩';
            
            return (
              <div
                key={playerData.playerId}
                className={`flex items-center justify-between p-4 rounded-xl transition-all duration-300 ${
                  isCurrentPlayer
                    ? 'bg-gradient-to-r from-purple-600/40 to-pink-600/40 border-2 border-purple-400 shadow-lg shadow-purple-500/50'
                    : 'glass'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="text-4xl w-12 text-center">{scoreMedal}</div>
                  <div>
                    <div className="font-bold text-lg text-white flex items-center gap-2">
                      {playerData.playerUsername}
                      {isCurrentPlayer && (
                        <span className="text-xs bg-gradient-to-r from-purple-500 to-pink-500 text-white px-2 py-1 rounded-full font-bold">
                          YOU
                        </span>
                      )}
                      {isTheWinner && (
                        <span className="text-xs bg-gradient-to-r from-yellow-400 to-orange-400 text-slate-900 px-2 py-1 rounded-full font-bold">
                          🏆 WINNER
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-purple-300">
                      Rank #{index + 1}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold bg-gradient-to-r from-yellow-300 to-orange-400 bg-clip-text text-transparent">
                    {playerData.score.toLocaleString()}
                  </div>
                  <div className="text-xs text-purple-300">points</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex justify-center">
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
    </div>
  );
}

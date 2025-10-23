import { Link } from 'react-router-dom';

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
  players: Player[];
};

export function ScoreboardModal({ show, isWinner, winnerId, currentPlayerId, players }: Props) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 max-w-2xl w-full mx-4 shadow-2xl border-2 border-yellow-400">
        <div className="text-center mb-6">
          <div className="text-5xl font-bold text-yellow-400 mb-2">
            {isWinner ? '🏆 Victory!' : '💀 Game Over'}
          </div>
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Final Scores</h2>
        </div>
        
        <div className="space-y-3">
          {players.map((playerData, index) => {
            const isCurrentPlayer = playerData.playerId === currentPlayerId;
            const isTheWinner = playerData.playerId === winnerId;
            const medals = ['🥇', '🥈', '🥉'];
            const scoreMedal = medals[index] || '';
            
            return (
              <div
                key={playerData.playerId}
                className={`flex items-center justify-between p-4 rounded-lg ${
                  isCurrentPlayer
                    ? 'bg-yellow-400/20 border-2 border-yellow-400'
                    : 'bg-slate-200 dark:bg-slate-700'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="text-3xl w-12 text-center">{scoreMedal}</div>
                  <div>
                    <div className="font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
                      {playerData.playerUsername}
                      {isCurrentPlayer && (
                        <span className="text-xs bg-yellow-400 text-slate-900 px-2 py-1 rounded">
                          YOU
                        </span>
                      )}
                      {isTheWinner && (
                        <span className="text-xs bg-green-500 text-white px-2 py-1 rounded font-bold">
                          🏆 WINNER
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-slate-400">
                      Score Rank #{index + 1}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-yellow-400">
                    {playerData.score.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-400">points</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex justify-center">
          <Link
            to="/"
            className="px-8 py-3 bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-bold rounded-lg text-lg transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}


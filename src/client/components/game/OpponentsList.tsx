import type { Board } from '../../game/types';
import { TETROMINO_COLORS } from '../../game/constants';

type Opponent = {
  playerId: string;
  playerUsername: string;
  board: Board;
};

type Props = {
  opponents: Map<string, Opponent>;
};

export function OpponentsList({ opponents }: Props) {
  return (
    <aside className="glass-bright rounded-2xl p-5 overflow-hidden flex flex-col shadow-2xl shadow-purple-500/20">
      <h2 className="text-sm text-purple-200 font-medium mb-3">
        👥 Opponents <span className="text-pink-400">({opponents.size})</span>
      </h2>
      <div className="space-y-4 overflow-auto pr-2">
        {Array.from(opponents.values()).map((opponent) => {
          return (
            <div key={opponent.playerId} className="glass rounded-lg p-3">
              <div className="text-xs text-cyan-300 mb-2 font-medium">{opponent.playerUsername}</div>
              <div className="w-full">
                <div className="aspect-[1/2] max-w-full" style={{ height: '160px' }}>
                  <div
                    className="grid gap-[1px] bg-slate-950/50 h-full w-full rounded overflow-hidden"
                    style={{ gridTemplateColumns: 'repeat(10, 1fr)', gridTemplateRows: 'repeat(20, 1fr)' }}
                  >
                    {opponent.board.map((row, ri) =>
                      row.map((cell, ci) => {
                        const className = cell === 0 ? 'bg-slate-950/30' : TETROMINO_COLORS[cell as keyof typeof TETROMINO_COLORS] ?? 'bg-indigo-500';
                        return <div key={`${ri}-${ci}`} className={className} />;
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {opponents.size === 0 && (
          <div className="text-xs text-purple-400/60 italic text-center py-4">
            ✨ Waiting for opponents...
          </div>
        )}
      </div>
    </aside>
  );
}

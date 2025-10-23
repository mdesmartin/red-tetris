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
    <aside className="bg-white dark:bg-slate-800 rounded-lg p-4 overflow-hidden flex flex-col">
      <h2 className="text-sm text-slate-300 mb-3">Opponents ({opponents.size})</h2>
      <div className="space-y-4 overflow-auto pr-2">
        {Array.from(opponents.values()).map((opponent) => {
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
                        const className = cell === 0 ? 'bg-purple-100 dark:bg-slate-900' : TETROMINO_COLORS[cell as keyof typeof TETROMINO_COLORS] ?? 'bg-indigo-500';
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
          <div className="text-xs text-slate-500 italic">No opponents yet...</div>
        )}
      </div>
    </aside>
  );
}

import type { Board } from '../../game/types';
import { TETROMINO_COLORS } from '../../game/constants';

type Props = {
  cells: Board;
  score: number;
  soloGame: boolean;
  playerName?: string;
};

export function GameBoard({ cells, score, soloGame, playerName }: Props) {
  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
          {playerName || 'Player'} 🕺
        </h2>
        <div className='flex flex-col items-end gap-1'>
          <div className="text-lg font-bold">
            <span className="text-purple-300">Score:</span> <span className="text-2xl bg-gradient-to-r from-yellow-300 to-orange-400 bg-clip-text text-transparent">{score}</span>
          </div>
          {localStorage.getItem("highscore") && parseInt(localStorage.getItem("highscore") || "0", 10) > 0 && soloGame &&
            <div className="text-sm">
            <span className="bg-gradient-to-r from-green-300 to-emerald-400 bg-clip-text text-transparent font-semibold">🏆 Best: {localStorage.getItem("highscore")}</span>
          </div>}
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center overflow-hidden">
        <div
          className="max-w-full max-h-full aspect-[1/2]"
          style={{ height: 'calc(100vh - 160px)' }}
        >
          <div
            className="grid gap-[2px] glass h-full w-full rounded-lg overflow-hidden shadow-2xl shadow-purple-900/50"
            style={{ gridTemplateColumns: 'repeat(10, 1fr)', gridTemplateRows: 'repeat(20, 1fr)' }}
          >
            {cells.map((row, ri) =>
              row.map((cell, ci) => {
                const className = cell === 0 ? 'bg-slate-950/50' : TETROMINO_COLORS[cell as keyof typeof TETROMINO_COLORS] ?? 'bg-indigo-500';
                return <div key={`${ri}-${ci}`} className={`${className} rounded-sm`} />;
              })
            )}
          </div>
        </div>
      </div>
    </>
  );
}

import type { Board } from '../../game/types';
import { TETROMINO_COLORS } from '../../game/constants';

type Props = {
  cells: Board;
  score: number;
  soloGame: boolean;
};

export function GameBoard({ cells, score, soloGame }: Props) {
  return (
    <>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm text-slate-300">Your Board (10×20)</h2>
        <div className='flex flex-col items-end'>
          <div className="text-lg font-bold text-yellow-400">
            Score: <span className="text-2xl">{score}</span>
          </div>
          {localStorage.getItem("highscore") && parseInt(localStorage.getItem("highscore") || "0", 10) > 0 && soloGame &&
            <div>
            <span className="text-green-400">Best: {localStorage.getItem("highscore")}</span>
          </div>}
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
                const className = cell === 0 ? 'bg-purple-100 dark:bg-slate-900' : TETROMINO_COLORS[cell as keyof typeof TETROMINO_COLORS] ?? 'bg-indigo-500';
                return <div key={`${ri}-${ci}`} className={className} />;
              })
            )}
          </div>
        </div>
      </div>
    </>
  );
}

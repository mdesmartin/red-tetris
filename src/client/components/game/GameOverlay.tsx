import { Link } from 'react-router-dom';
import type { GameStatus } from '../../game/reducer';

type Props = {
  status: GameStatus;
  isWinner: boolean;
};

export function GameOverlay({ status, isWinner }: Props) {
  if (status !== 'gameover' && !isWinner) {
    return null;
  }

  if (isWinner) {
    return (
      <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl font-bold text-yellow-400 mb-4">🏆</div>
          <div className="text-4xl font-bold text-yellow-400">You Win!</div>
          <div className="text-lg text-slate-300 mt-2">Congratulations!</div>
          <Link 
            to="/" 
            className="mt-6 inline-block px-6 py-3 bg-yellow-600 hover:bg-yellow-500 rounded-lg font-semibold transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
      <div className="text-center">
        <div className="text-5xl font-bold text-yellow-400 mb-4">💀</div>
        <div className="text-4xl font-bold text-red-500">Game Over</div>
        <div className="text-lg text-slate-300 mt-2">You lost!</div>
        <Link 
          to="/" 
          className="mt-6 inline-block px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-slate-100 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-lg font-semibold transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}

import { useCallback, useEffect } from 'react';
import type { GameAction } from '../game/reducer.ts';

type Dispatch = (action: GameAction) => void;

export function useKeyboard(dispatch: Dispatch) {
  const onKey = useCallback((e: KeyboardEvent) => {
    switch (e.code) {
      case 'ArrowLeft':
        dispatch({ type: 'MOVE', direction: 'left' });
        break;
      case 'ArrowRight':
        dispatch({ type: 'MOVE', direction: 'right' });
        break;
      case 'ArrowDown':
        dispatch({ type: 'MOVE', direction: 'down' });
        break;
      case 'ArrowUp':
        dispatch({ type: 'ROTATE', direction: 'cw' });
        break;
      case 'Space':
        e.preventDefault();
        dispatch({ type: 'HARD_DROP' });
        break;
      default:
        break;
    }
  }, [dispatch]);

  useEffect(() => {
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onKey]);
}



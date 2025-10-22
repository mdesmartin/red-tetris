import { useCallback, useEffect, useRef } from 'react';
import type { GameAction } from '../game/reducer.ts';

type Dispatch = (action: GameAction) => void;

export function useKeyboard(dispatch: Dispatch) {
  const pressedKeys = useRef<Set<string>>(new Set());

  const onKeyDown = useCallback((e: KeyboardEvent) => {
    const noRepeatKeys = ['Space', 'ArrowUp'];
    
    if (noRepeatKeys.includes(e.code) && pressedKeys.current.has(e.code)) {
      return;
    }

    if (noRepeatKeys.includes(e.code)) {
      pressedKeys.current.add(e.code);
    }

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

  const onKeyUp = useCallback((e: KeyboardEvent) => {
    pressedKeys.current.delete(e.code);
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [onKeyDown, onKeyUp]);
}



import { useEffect, useRef } from 'react';

type UseGameTickerProps = {
  enabled: boolean;
  intervalMs: number;
  onTick: () => void;
};

export function useGameTicker({ enabled, intervalMs, onTick }: UseGameTickerProps) {
  const onTickRef = useRef(onTick);

  useEffect(() => {
    onTickRef.current = onTick;
  }, [onTick]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const interval = setInterval(() => {
      onTickRef.current();
    }, intervalMs);

    return () => clearInterval(interval);
  }, [enabled, intervalMs]);
}

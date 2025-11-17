import { useState, useEffect } from 'react';
import { useGameTicker } from './useGameTicker';
import {
  GRAVITY_MS,
  ACCELERATION_INTERVAL_MS,
  ACCELERATION_MULTIPLIER,
  MIN_TICK_SPEED,
} from '../game/constants';

type UseGameAccelerationProps = {
  enabled: boolean;
  enableAcceleration: boolean;
  onTick: () => void;
};

export function useGameAcceleration({ enabled, enableAcceleration, onTick }: UseGameAccelerationProps) {
  const [tickSpeed, setTickSpeed] = useState(GRAVITY_MS);

  useEffect(() => {
    if (!enabled) {
      setTickSpeed(GRAVITY_MS);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !enableAcceleration) {
      return;
    }

    const accelerationInterval = setInterval(() => {
      setTickSpeed((prevSpeed) => {
        const newSpeed = prevSpeed * ACCELERATION_MULTIPLIER;
        return Math.max(MIN_TICK_SPEED, Math.round(newSpeed));
      });
    }, ACCELERATION_INTERVAL_MS);

    return () => clearInterval(accelerationInterval);
  }, [enabled, enableAcceleration]);

  useEffect(() => {
    if (enableAcceleration) {
      console.log(
        `🎮 Tick Speed: ${tickSpeed}ms (${((GRAVITY_MS / tickSpeed) * 100).toFixed(0)}% of original speed)`
      );
    }
  }, [tickSpeed, enableAcceleration]);

  useGameTicker({
    enabled,
    intervalMs: tickSpeed,
    onTick,
  });
}

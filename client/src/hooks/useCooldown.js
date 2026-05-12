import { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';

export const useCooldown = () => {
  const { state } = useGame();
  const [progress, setProgress] = useState(0); 
  const [remaining, setRemaining] = useState(0); 

  useEffect(() => {
    if (!state.cooldownUntil || state.cooldownUntil <= Date.now()) {
      setProgress(0);
      setRemaining(0);
      return;
    }

    const DURATION = 1500;
    const tick = () => {
      const now = Date.now();
      const left = state.cooldownUntil - now;
      if (left <= 0) {
        setProgress(0);
        setRemaining(0);
        return;
      }
      setProgress(Math.round((left / DURATION) * 100));
      setRemaining(left);
    };

    tick();
    const id = setInterval(tick, 30);
    return () => clearInterval(id);
  }, [state.cooldownUntil]);

  return { progress, remaining, active: remaining > 0 };
};

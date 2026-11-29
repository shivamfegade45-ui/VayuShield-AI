/** @module hooks/useCountUp — Reduced-motion-safe tabular numeric count-up animation hook. */
import { useEffect, useRef, useState } from 'react';
import { interpolateRoundedValue } from '../utils/animationMath';

/**
 * Animates numeric values smoothly using `requestAnimationFrame` while
 * immediately snapping when the user prefers reduced motion.
 */
export function useCountUp(target: number, durationMs = 560): number {
  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [displayValue, setDisplayValue] = useState<number>(() =>
    prefersReduced ? target : 0,
  );
  const currentRef = useRef<number>(prefersReduced ? target : 0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const startVal = currentRef.current;
    if (prefersReduced || startVal === target || Math.abs(target - startVal) <= 2) {
      currentRef.current = target;
      setDisplayValue(target);
      return;
    }

    const startTime = performance.now();

    function step(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const nextVal = interpolateRoundedValue(startVal, target, progress);
      currentRef.current = nextVal;
      setDisplayValue(nextVal);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        currentRef.current = target;
        setDisplayValue(target);
        rafRef.current = null;
      }
    }

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [target, durationMs, prefersReduced]);

  return displayValue;
}

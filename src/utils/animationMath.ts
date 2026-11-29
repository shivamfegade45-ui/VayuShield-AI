/** @module utils/animationMath — Deterministic easing, interpolation, and semicircular AQI gauge geometry math. */
/** Clamps an animation progress scalar into the `[0, 1]` interval. */
export function clampProgress(t: number): number {
  if (!Number.isFinite(t)) return 0;
  return Math.min(1, Math.max(0, t));
}

/** Standard cubic ease-out curve (`1 - (1 - t)^3`) for smooth deceleration. */
export function easeOutCubic(t: number): number {
  const c = clampProgress(t);
  return 1 - Math.pow(1 - c, 3);
}

/** Interpolates between `from` and `to` using cubic ease-out, rounded to an integer. */
export function interpolateRoundedValue(
  from: number,
  to: number,
  progress: number,
): number {
  const eased = easeOutCubic(progress);
  return Math.round(from + (to - from) * eased);
}

/** Maps a 0–500 AQI reading onto semicircle SVG stroke-dashoffset and `-90°..+90°` needle geometry. */
export function computeGaugeGeometry(aqi: number, radius = 96): {
  clampedAqi: number;
  progressRatio: number;
  halfCircumference: number;
  dashOffset: number;
  needleAngleDeg: number;
} {
  const clampedAqi = Math.min(500, Math.max(0, Math.round(aqi)));
  const progressRatio = clampedAqi / 500;
  const halfCircumference = Math.PI * radius;
  const dashOffset = halfCircumference * (1 - progressRatio);
  const needleAngleDeg = -90 + progressRatio * 180;
  return {
    clampedAqi,
    progressRatio,
    halfCircumference,
    dashOffset,
    needleAngleDeg,
  };
}

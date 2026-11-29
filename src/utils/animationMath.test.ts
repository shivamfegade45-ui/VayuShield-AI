/** @module utils/animationMath.test — Deterministic unit tests for gauge stroke geometry and easing math. */
import { describe, expect, it } from 'vitest';
import {
  computeGaugeGeometry,
  easeOutCubic,
  interpolateRoundedValue,
} from './animationMath';

describe('animationMath', () => {
  it('easeOutCubic starts at 0, decelerates smoothly, and finishes at 1', () => {
    expect(easeOutCubic(-0.2)).toBe(0);
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(0.5)).toBeGreaterThan(0.8);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeOutCubic(1.5)).toBe(1);
  });

  it('interpolateRoundedValue eases smoothly between ascending and descending AQI targets', () => {
    expect(interpolateRoundedValue(0, 368, 0)).toBe(0);
    expect(interpolateRoundedValue(0, 368, 1)).toBe(368);
    expect(interpolateRoundedValue(0, 400, 0.5)).toBe(350);
    expect(interpolateRoundedValue(368, 78, 1)).toBe(78);
  });

  it('computeGaugeGeometry maps 0..500 AQI cleanly to dashOffset and -90..+90 needle angle', () => {
    const zero = computeGaugeGeometry(0);
    expect(zero.progressRatio).toBe(0);
    expect(zero.needleAngleDeg).toBe(-90);
    expect(Math.abs(zero.dashOffset - zero.halfCircumference)).toBeLessThan(0.001);

    const mid = computeGaugeGeometry(250);
    expect(mid.progressRatio).toBe(0.5);
    expect(mid.needleAngleDeg).toBe(0);

    const max = computeGaugeGeometry(650);
    expect(max.clampedAqi).toBe(500);
    expect(max.progressRatio).toBe(1);
    expect(max.needleAngleDeg).toBe(90);
    expect(max.dashOffset).toBe(0);
  });
});

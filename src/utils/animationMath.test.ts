import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeGaugeGeometry,
  easeOutCubic,
  interpolateRoundedValue,
} from './animationMath';

test('easeOutCubic starts at 0, decelerates smoothly, and finishes at 1', () => {
  assert.equal(easeOutCubic(-0.2), 0);
  assert.equal(easeOutCubic(0), 0);
  assert.ok(easeOutCubic(0.5) > 0.8);
  assert.equal(easeOutCubic(1), 1);
  assert.equal(easeOutCubic(1.5), 1);
});

test('interpolateRoundedValue eases smoothly between ascending and descending AQI targets', () => {
  assert.equal(interpolateRoundedValue(0, 368, 0), 0);
  assert.equal(interpolateRoundedValue(0, 368, 1), 368);
  const midUp = interpolateRoundedValue(0, 400, 0.5);
  assert.equal(midUp, 350);
  const midDown = interpolateRoundedValue(368, 78, 1);
  assert.equal(midDown, 78);
});

test('computeGaugeGeometry maps 0..500 AQI cleanly to dashOffset and -90..+90 needle angle', () => {
  const zero = computeGaugeGeometry(0);
  assert.equal(zero.progressRatio, 0);
  assert.equal(zero.needleAngleDeg, -90);
  assert.ok(Math.abs(zero.dashOffset - zero.halfCircumference) < 0.001);

  const mid = computeGaugeGeometry(250);
  assert.equal(mid.progressRatio, 0.5);
  assert.equal(mid.needleAngleDeg, 0);

  const max = computeGaugeGeometry(650);
  assert.equal(max.clampedAqi, 500);
  assert.equal(max.progressRatio, 1);
  assert.equal(max.needleAngleDeg, 90);
  assert.equal(max.dashOffset, 0);
});

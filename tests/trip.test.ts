import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addFix, averageMovingSpeed, formatDuration, haversine, newTrip, nextAlertState, speedIn, toMetersPerSecond, type Fix } from '../src/lib/trip.ts';

const fix = (lat: number, lon: number, t: number, speed: number | null = null, accuracy: number | null = 5): Fix => ({ latitude: lat, longitude: lon, timestamp: t, speed, accuracy });

test('haversine ~111.2 km per degree of latitude', () => {
  assert.ok(Math.abs(haversine(0, 0, 1, 0) - 111195) < 50);
});
test('unit conversion round-trips', () => {
  assert.ok(Math.abs(speedIn('mph', 26.8224) - 60) < 0.01);
  assert.ok(Math.abs(speedIn('kmh', toMetersPerSecond('kmh', 100)) - 100) < 1e-9);
});
test('accumulates distance and max speed while moving', () => {
  let t = newTrip(0);
  // ~0.001 deg lat ≈ 111 m per 5 s ≈ 22 m/s
  for (let i = 0; i <= 10; i++) t = addFix(t, fix(i * 0.001, 0, i * 5000, 22));
  assert.ok(Math.abs(t.distanceMeters - 1112) < 5, `${t.distanceMeters}`);
  assert.equal(t.maxSpeed, 22);
  assert.equal(t.movingMs, 50000);
  assert.ok(Math.abs(averageMovingSpeed(t) - 22.24) < 0.2);
});
test('ignores drift while parked and poor-accuracy fixes', () => {
  let t = newTrip(0);
  t = addFix(t, fix(0, 0, 0, 0));
  t = addFix(t, fix(0.00003, 0, 1000, 0)); // 3 m drift, speed 0
  t = addFix(t, fix(0.01, 0, 2000, 30, 200)); // bad accuracy
  assert.equal(t.distanceMeters, 0);
  assert.equal(t.maxSpeed, 0);
});
test('rejects impossible jumps', () => {
  let t = newTrip(0);
  t = addFix(t, fix(0, 0, 0, 20));
  t = addFix(t, fix(1, 0, 1000, null)); // 111 km in 1 s
  assert.equal(t.distanceMeters, 0);
});
test('falls back to computed speed when chip reports none', () => {
  let t = newTrip(0);
  t = addFix(t, fix(0, 0, 0, -1));
  t = addFix(t, fix(0.0001, 0, 1000, -1)); // ~11 m/s
  assert.ok(Math.abs(t.maxSpeed - 11.12) < 0.1);
  assert.ok(t.distanceMeters > 10);
});
test('alert fires once, then re-arms below margin', () => {
  let s = { armed: true, fire: false };
  s = nextAlertState(s.armed, 30, 29); assert.deepEqual(s, { armed: false, fire: true });
  s = nextAlertState(s.armed, 31, 29); assert.equal(s.fire, false);
  s = nextAlertState(s.armed, 28.5, 29); assert.equal(s.armed, false);
  s = nextAlertState(s.armed, 27, 29); assert.equal(s.armed, true);
});
test('formatDuration', () => {
  assert.equal(formatDuration(65000), '1:05');
  assert.equal(formatDuration(3723000), '1:02:03');
});

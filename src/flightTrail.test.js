import test from 'node:test';
import assert from 'node:assert/strict';
import { TRAIL_LIFETIME, TRAIL_MAX_POINTS, updateTrail } from './flightTrail.js';

const side = { x: 0.42, y: 0, z: 0 };

test('trail samples motion and expires when the ship stops', () => {
  const history = { points: [], lastTime: -Infinity };
  updateTrail(history, { x: 0, y: 0, z: 0 }, side, 0);
  updateTrail(history, { x: 1, y: 0, z: 0 }, side, 0.1);
  assert.equal(history.points.length, 2);
  updateTrail(history, { x: 1, y: 0, z: 0 }, side, TRAIL_LIFETIME + 0.2);
  assert.equal(history.points.length, 1);
});

test('trail stays bounded and resets after a world-origin shift', () => {
  const history = { points: [], lastTime: -Infinity };
  for (let i = 0; i < 100; i += 1) {
    updateTrail(history, { x: i, y: 0, z: 0 }, side, i * 0.05);
  }
  assert.ok(history.points.length <= TRAIL_MAX_POINTS);
  updateTrail(history, { x: -16000, y: 0, z: 0 }, side, 5);
  assert.equal(history.points.length, 1);
  assert.equal(history.points[0].x, -16000);
});

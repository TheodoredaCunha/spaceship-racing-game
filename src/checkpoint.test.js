import test from 'node:test';
import assert from 'node:assert/strict';
import { CHECKPOINT_HEIGHT, checkpointBearing, createCheckpoint, reachedCheckpoint } from './checkpoint.js';

test('checkpoints are deterministic and spawn at a navigable distance', () => {
  const first = createCheckpoint(100, -200, 0, 0);
  assert.deepEqual(first, createCheckpoint(100, -200, 0, 0));
  assert.notDeepEqual(first, createCheckpoint(100, -200, 1, 0));
  const distance = Math.hypot(first.x - 100, first.z + 200);
  assert.ok(distance >= 1500 && distance < 2000);
});

test('new checkpoints spawn ahead of the ship at any heading', () => {
  for (const yaw of [0, Math.PI / 2, -Math.PI / 2, Math.PI, 5 * Math.PI]) {
    for (let sequence = 0; sequence < 50; sequence += 1) {
      const target = createCheckpoint(100, -200, sequence, yaw);
      const dx = target.x - 100;
      const dz = target.z + 200;
      const forwardDistance = -Math.sin(yaw) * dx - Math.cos(yaw) * dz;
      assert.ok(forwardDistance >= Math.hypot(dx, dz) * Math.cos(Math.PI / 6) - 0.0001);
    }
  }
});

test('compass bearing follows the ship heading', () => {
  assert.equal(checkpointBearing(0, -100, 0), 0);
  assert.equal(checkpointBearing(100, 0, 0), Math.PI / 2);
  assert.equal(checkpointBearing(-100, 0, Math.PI / 2), 0);
});

test('crossing the beam collects it even when a frame skips across it', () => {
  const checkpoint = { x: 0, z: 0 };
  assert.equal(reachedCheckpoint(
    { x: -100, y: 50, z: 0 }, { x: 100, y: 50, z: 0 }, checkpoint, 0
  ), true);
  assert.equal(reachedCheckpoint(
    { x: -100, y: 50, z: 50 }, { x: 100, y: 50, z: 50 }, checkpoint, 0
  ), false);
  assert.equal(reachedCheckpoint(
    { x: -100, y: CHECKPOINT_HEIGHT + 1, z: 0 },
    { x: 100, y: CHECKPOINT_HEIGHT + 1, z: 0 }, checkpoint, 0
  ), false);
});

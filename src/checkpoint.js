import { WORLD_SEED } from './terrain/config.js';
import { randomAt } from './terrain/generation/noise.js';

export const CHECKPOINT_RADIUS = 40;
export const CHECKPOINT_HEIGHT = 10000;

export function createCheckpoint(x, z, sequence, yaw) {
  const angle = -yaw + (randomAt(sequence, 0, WORLD_SEED) - 0.5) * Math.PI / 3;
  const distance = 1500 + randomAt(sequence, 1, WORLD_SEED) * 500;
  return { x: x + Math.sin(angle) * distance, z: z - Math.cos(angle) * distance };
}

export function checkpointBearing(dx, dz, yaw) {
  return Math.atan2(dx, -dz) + yaw;
}

export function reachedCheckpoint(previous, current, checkpoint, ground) {
  const dx = current.x - previous.x;
  const dz = current.z - previous.z;
  const x = previous.x - checkpoint.x;
  const z = previous.z - checkpoint.z;
  const a = dx * dx + dz * dz;
  let start = 0;
  let end = 1;
  if (a === 0) {
    if (x * x + z * z > CHECKPOINT_RADIUS * CHECKPOINT_RADIUS) return false;
  } else {
    const b = 2 * (x * dx + z * dz);
    const c = x * x + z * z - CHECKPOINT_RADIUS * CHECKPOINT_RADIUS;
    const discriminant = b * b - 4 * a * c;
    if (discriminant < 0) return false;
    const root = Math.sqrt(discriminant);
    start = Math.max(start, (-b - root) / (2 * a));
    end = Math.min(end, (-b + root) / (2 * a));
  }
  const dy = current.y - previous.y;
  if (dy === 0) {
    if (previous.y < ground || previous.y > ground + CHECKPOINT_HEIGHT) return false;
  } else {
    const t1 = (ground - previous.y) / dy;
    const t2 = (ground + CHECKPOINT_HEIGHT - previous.y) / dy;
    start = Math.max(start, Math.min(t1, t2));
    end = Math.min(end, Math.max(t1, t2));
  }
  return start <= end;
}

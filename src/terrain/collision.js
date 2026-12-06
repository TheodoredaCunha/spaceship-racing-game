import * as THREE from 'three';
import { CHUNK_SIZE } from './config.js';

export function maxMeshHeight(mesh, minX, maxX, minZ, maxZ) {
  const positions = mesh.geometry.getAttribute('position');
  const segments = Math.sqrt(positions.count) - 1;
  const count = segments + 1;
  const step = CHUNK_SIZE / segments;
  const morph = mesh.geometry.morphAttributes.position?.[0];
  const influence = mesh.morphTargetInfluences?.[0] ?? 0;
  const vertexY = (index) => {
    const height = positions.getY(index);
    return morph ? height + (morph.getY(index) - height) * influence : height;
  };
  let maximum = -Infinity;
  const firstX = Math.min(segments - 1, Math.floor(minX / step));
  const lastX = Math.min(segments - 1, Math.floor(maxX / step));
  const firstZ = Math.min(segments - 1, Math.floor(minZ / step));
  const lastZ = Math.min(segments - 1, Math.floor(maxZ / step));

  for (let z = firstZ; z <= lastZ; z += 1) {
    for (let x = firstX; x <= lastX; x += 1) {
      const loX = Math.max(0, minX / step - x);
      const hiX = Math.min(1, maxX / step - x);
      const loZ = Math.max(0, minZ / step - z);
      const hiZ = Math.min(1, maxZ / step - z);
      const a = vertexY(z * count + x);
      const b = vertexY(z * count + x + 1);
      const c = vertexY((z + 1) * count + x);
      const d = vertexY((z + 1) * count + x + 1);
      const consider = (tx, tz) => {
        const height = tx + tz <= 1
          ? a + (b - a) * tx + (c - a) * tz
          : d + (c - d) * (1 - tx) + (b - d) * (1 - tz);
        maximum = Math.max(maximum, height);
      };
      consider(loX, loZ);
      consider(loX, hiZ);
      consider(hiX, loZ);
      consider(hiX, hiZ);
      for (const tx of [loX, hiX]) {
        const tz = 1 - tx;
        if (tz >= loZ && tz <= hiZ) consider(tx, tz);
      }
      for (const tz of [loZ, hiZ]) {
        const tx = 1 - tz;
        if (tx >= loX && tx <= hiX) consider(tx, tz);
      }
    }
  }
  return maximum;
}

const SHIP_CLEARANCE = 4;
const MAX_SWEEP_STEP = 1;

export function moveWithTerrain(position, velocity, delta, maxHeight) {
  const ground = (x, z) => maxHeight(x, z, SHIP_CLEARANCE) + SHIP_CLEARANCE;
  position.y = Math.max(position.y, ground(position.x, position.z));

  const movement = velocity.clone().multiplyScalar(delta);
  const steps = Math.max(1, Math.ceil(movement.length() / MAX_SWEEP_STEP));
  const step = movement.multiplyScalar(1 / steps);
  const candidate = new THREE.Vector3();
  for (let i = 0; i < steps; i += 1) {
    candidate.copy(position).add(step);
    if (candidate.y >= ground(candidate.x, candidate.z)) {
      position.copy(candidate);
      continue;
    }

    let low = 0;
    let high = 1;
    for (let iteration = 0; iteration < 10; iteration += 1) {
      const middle = (low + high) / 2;
      candidate.copy(position).addScaledVector(step, middle);
      if (candidate.y >= ground(candidate.x, candidate.z)) low = middle;
      else high = middle;
    }
    position.addScaledVector(step, low);
    const epsilon = 0.5;
    const normal = new THREE.Vector3(
      ground(position.x - epsilon, position.z) - ground(position.x + epsilon, position.z),
      2 * epsilon,
      ground(position.x, position.z - epsilon) - ground(position.x, position.z + epsilon)
    ).normalize();
    const inwardSpeed = velocity.dot(normal);
    if (inwardSpeed < 0) velocity.addScaledVector(normal, -inwardSpeed);
    break;
  }
}

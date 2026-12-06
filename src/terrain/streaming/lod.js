import * as THREE from 'three';
import { CHUNK_SIZE } from '../config.js';

// Project every fine vertex onto the exact triangles of the coarser mesh.
export function attachCoarseMorph(fine, coarse, coarseSegments) {
  const finePositions = fine.getAttribute('position');
  const coarsePositions = coarse.getAttribute('position');
  const target = new Float32Array(finePositions.count * 3);
  const step = CHUNK_SIZE / coarseSegments;
  const count = coarseSegments + 1;
  for (let i = 0; i < finePositions.count; i += 1) {
    const x = finePositions.getX(i);
    const z = finePositions.getZ(i);
    const gx = Math.min(coarseSegments - 1, Math.floor(x / step));
    const gz = Math.min(coarseSegments - 1, Math.floor(z / step));
    const tx = x / step - gx;
    const tz = z / step - gz;
    const a = coarsePositions.getY(gz * count + gx);
    const b = coarsePositions.getY(gz * count + gx + 1);
    const c = coarsePositions.getY((gz + 1) * count + gx);
    const d = coarsePositions.getY((gz + 1) * count + gx + 1);
    const y = tx + tz <= 1
      ? a + (b - a) * tx + (c - a) * tz
      : d + (c - d) * (1 - tx) + (b - d) * (1 - tz);
    target[i * 3] = x;
    target[i * 3 + 1] = y;
    target[i * 3 + 2] = z;
  }
  fine.morphAttributes.position = [new THREE.BufferAttribute(target, 3)];
}

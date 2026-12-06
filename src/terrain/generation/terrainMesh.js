import { CHUNK_SIZE, LOD_SEGMENTS } from '../config.js';
import { sampleSurface } from './surface.js';

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const mix = (a, b, amount) => a + (b - a) * amount;

export function generateTerrainChunk(cx, cz, segments, terrain) {
  const count = segments + 1;
  const step = CHUNK_SIZE / segments;
  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];

  for (let z = 0; z <= segments; z += 1) {
    for (let x = 0; x <= segments; x += 1) {
      const worldX = cx * CHUNK_SIZE + x * step;
      const worldZ = cz * CHUNK_SIZE + z * step;
      const sample = sampleSurface(terrain, worldX, worldZ);
      const y = sample.height;
      positions.push(x * step, y, z * step);
      normals.push(sample.nx, sample.ny, sample.nz);
      const layer = 0.5 + 0.5 * Math.sin(y * 0.11);
      const exposed = clamp01(sample.slope);
      const grass = clamp01((0.3 - sample.slope) / 0.25) *
        clamp01((230 - y) / 140) * 0.7;
      const vegetation = grass;
      const rock = [0.29 + layer * 0.075 - exposed * 0.05, 0.29 + layer * 0.06 - exposed * 0.04, 0.26 + layer * 0.045 - exposed * 0.02];
      const snow = clamp01((y - 250) / 300) * clamp01((sample.ny - 0.3) / 0.6);
      colors.push(
        mix(mix(rock[0], 0.23, vegetation), 0.72, snow),
        mix(mix(rock[1], 0.43 + sample.sunlight * 0.06, vegetation), 0.76, snow),
        mix(mix(rock[2], 0.12, vegetation), 0.77, snow)
      );
    }
  }

  for (let z = 0; z < segments; z += 1) {
    for (let x = 0; x < segments; x += 1) {
      const a = z * count + x;
      const b = a + 1;
      const c = a + count;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  // Every LOD shares the coarsest edge profile, so neighboring triangles meet exactly.
  const stride = segments / LOD_SEGMENTS[LOD_SEGMENTS.length - 1];
  const edges = [
    Array.from({ length: count }, (_, i) => i),
    Array.from({ length: count }, (_, i) => i * count + segments),
    Array.from({ length: count }, (_, i) => segments * count + segments - i),
    Array.from({ length: count }, (_, i) => (segments - i) * count)
  ];
  for (const edge of edges) {
    for (let i = 1; i < segments; i += 1) {
      if (i % stride === 0) continue;
      const start = Math.floor(i / stride) * stride;
      const end = start + stride;
      const t = (i - start) / stride;
      const index = edge[i] * 3;
      const a = edge[start] * 3;
      const b = edge[end] * 3;
      positions[index + 1] = positions[a + 1] * (1 - t) + positions[b + 1] * t;
      for (let component = 0; component < 3; component += 1) {
        normals[index + component] = normals[a + component] * (1 - t) + normals[b + component] * t;
        colors[index + component] = colors[a + component] * (1 - t) + colors[b + component] * t;
      }
    }
  }

  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    colors: new Float32Array(colors),
    indices: new Uint32Array(indices)
  };
}

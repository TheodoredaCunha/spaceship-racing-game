import { generateTerrainChunk } from './generation/terrainMesh.js';
import { PerlinTerrain } from './generation/heightmap.js';

let terrain;

self.onmessage = ({ data }) => {
  try {
    const { cx, cz, segments, seed } = data;
    if (!terrain || terrain.seed !== seed) terrain = new PerlinTerrain(seed);
    const chunk = generateTerrainChunk(cx, cz, segments, terrain);
    self.postMessage({ ...data, ...chunk }, [
      chunk.positions.buffer, chunk.normals.buffer, chunk.colors.buffer, chunk.indices.buffer
    ]);
  } catch (error) {
    self.postMessage({ ...data, error: error instanceof Error ? error.message : String(error) });
  }
};

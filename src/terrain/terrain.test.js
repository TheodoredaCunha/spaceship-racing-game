import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { WORLD_SEED } from './config.js';
import { generateTerrainChunk } from './generation/terrainMesh.js';
import { initialHeight, PerlinTerrain } from './generation/heightmap.js';
import { noise } from './generation/noise.js';
import { attachCoarseMorph } from './streaming/lod.js';

test('Perlin noise is seeded and continuous across lattice boundaries', () => {
  assert.equal(Math.abs(noise(2, -3, WORLD_SEED)), 0);
  assert.equal(noise(0.37, -2.13, WORLD_SEED), noise(0.37, -2.13, WORLD_SEED));
  assert.notEqual(noise(0.37, -2.13, WORLD_SEED), noise(0.37, -2.13, WORLD_SEED + 1));
  assert.ok(Math.abs(noise(1 - 0.000001, -0.37, WORLD_SEED) -
    noise(1 + 0.000001, -0.37, WORLD_SEED)) < 0.0001);
});

test('Perlin terrain is deterministic and agrees at chunk boundaries', () => {
  const terrain = new PerlinTerrain(WORLD_SEED);
  const other = new PerlinTerrain(WORLD_SEED);
  assert.equal(terrain.height(1280, -0.5), other.height(1280, -0.5));
  assert.notEqual(terrain.height(1280, -0.5), new PerlinTerrain(WORLD_SEED + 1).height(1280, -0.5));
  const left = generateTerrainChunk(3, -1, 24, terrain);
  const right = generateTerrainChunk(4, -1, 12, terrain);
  for (let z = 0; z <= 12; z += 1) {
    const a = ((z * 2) * 25 + 24) * 3;
    const b = (z * 13) * 3;
    assert.equal(left.positions[a + 1], right.positions[b + 1]);
    assert.deepEqual(left.normals.slice(a, a + 3), right.normals.slice(b, b + 3));
  }
  for (let z = 1; z < 24; z += 2) {
    const a = (z * 25 + 24) * 3 + 1;
    const b = (Math.floor(z / 2) * 13) * 3 + 1;
    const expected = (right.positions[b] + right.positions[b + 13 * 3]) / 2;
    assert.ok(Math.abs(left.positions[a] - expected) < 0.0001);
  }
  assert.ok(Math.abs(terrain.height(1280 - 0.01, 200) - terrain.height(1280 + 0.01, 200)) < 0.1);
});

test('LOD morph projects fine vertices onto coarse triangles', () => {
  const terrain = new PerlinTerrain(WORLD_SEED);
  const makeGeometry = (data) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
    geometry.setIndex(new THREE.BufferAttribute(data.indices, 1));
    return geometry;
  };
  const fine = makeGeometry(generateTerrainChunk(0, 0, 24, terrain));
  const coarse = makeGeometry(generateTerrainChunk(0, 0, 12, terrain));
  attachCoarseMorph(fine, coarse, 12);
  const expected = (coarse.getAttribute('position').getY(0) + coarse.getAttribute('position').getY(1)) / 2;
  assert.ok(Math.abs(fine.morphAttributes.position[0].getY(1) - expected) < 0.0001);
  fine.dispose();
  coarse.dispose();
});

test('the initial flight area has clear space below the ship and camera', () => {
  for (let z = -100; z <= 20; z += 20) {
    for (let x = -20; x <= 20; x += 20) {
      assert.ok(initialHeight(x, z, WORLD_SEED) < -80);
    }
  }
});

test('octave detail keeps the starting area from being flat', () => {
  const heights = [];
  for (let z = -100; z <= 100; z += 20) {
    for (let x = -100; x <= 100; x += 20) {
      heights.push(initialHeight(x, z, WORLD_SEED));
    }
  }
  assert.ok(Math.max(...heights) - Math.min(...heights) > 5);
});

test('the world contains tall mountains and lower valleys', () => {
  let minimum = Infinity;
  let maximum = -Infinity;
  for (let z = -5000; z <= 5000; z += 100) {
    for (let x = -5000; x <= 5000; x += 100) {
      const height = initialHeight(x, z, WORLD_SEED);
      minimum = Math.min(minimum, height);
      maximum = Math.max(maximum, height);
    }
  }
  assert.ok(maximum > 300, `highest sampled peak: ${maximum}`);
  assert.ok(minimum < -120, `lowest sampled valley: ${minimum}`);
});

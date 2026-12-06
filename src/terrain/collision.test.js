import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { CHUNK_SIZE } from './config.js';
import { maxMeshHeight, moveWithTerrain } from './collision.js';

test('collision samples the actual triangles and their LOD morph', () => {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0, 0, CHUNK_SIZE, 10, 0,
    0, 10, CHUNK_SIZE, CHUNK_SIZE, 0, CHUNK_SIZE
  ], 3));
  geometry.morphAttributes.position = [new THREE.Float32BufferAttribute([
    0, 0, 0, CHUNK_SIZE, 20, 0,
    0, 20, CHUNK_SIZE, CHUNK_SIZE, 0, CHUNK_SIZE
  ], 3)];
  const mesh = new THREE.Mesh(geometry);
  const bounds = [CHUNK_SIZE * 0.1, CHUNK_SIZE * 0.7, CHUNK_SIZE * 0.1, CHUNK_SIZE * 0.7];
  assert.ok(Math.abs(maxMeshHeight(mesh, ...bounds) - 10) < 0.0001);
  mesh.morphTargetInfluences[0] = 0.5;
  assert.ok(Math.abs(maxMeshHeight(mesh, ...bounds) - 15) < 0.0001);
  geometry.dispose();
});

test('downward movement stops at the terrain and can reverse away', () => {
  const position = new THREE.Vector3(0, 10, 0);
  const velocity = new THREE.Vector3(0, -100, 0);
  const flatGround = () => 0;
  moveWithTerrain(position, velocity, 1, flatGround);
  assert.ok(position.y >= 4 && position.y < 4.01);
  assert.equal(velocity.y, 0);
  velocity.y = 10;
  moveWithTerrain(position, velocity, 1, flatGround);
  assert.ok(position.y > 4);
});

test('swept movement does not cross a ridge between frame endpoints', () => {
  const position = new THREE.Vector3(0, 10, 0);
  const velocity = new THREE.Vector3(50, 0, 0);
  const ridge = (x) => Math.max(0, 20 - 5 * Math.abs(x - 10));
  moveWithTerrain(position, velocity, 0.5, ridge);
  assert.ok(position.x < 10);
  assert.ok(position.y >= ridge(position.x) + 4);
});

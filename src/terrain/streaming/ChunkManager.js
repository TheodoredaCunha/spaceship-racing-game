import * as THREE from 'three';
import {
  CHUNK_RADIUS, CHUNK_SIZE, LOD_SEGMENTS, LOD_TRANSITION_SECONDS, WORLD_SEED
} from '../config.js';
import { attachCoarseMorph } from './lod.js';
import { maxMeshHeight } from '../collision.js';
import { PerlinTerrain } from '../generation/heightmap.js';

const keyFor = (x, z) => `${x},${z}`;

function makeTerrainGeometry(data) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(data.normals, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(data.colors, 3));
  geometry.setIndex(new THREE.BufferAttribute(data.indices, 1));
  geometry.computeBoundingSphere();
  return geometry;
}

export class ChunkManager {
  constructor(root, camera) {
    this.root = root;
    this.camera = camera;
    this.offset = new THREE.Vector3();
    this.terrain = new PerlinTerrain(WORLD_SEED);
    this.chunks = new Map();
    this.cache = new Map();
    this.desired = new Map();
    this.failed = new Set();
    this.active = null;
    this.centerKey = '';
    this.material = new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.94, metalness: 0.02, side: THREE.DoubleSide
    });
    this.worker = new Worker(new URL('../terrain.worker.js', import.meta.url), { type: 'module' });
    this.worker.onmessage = (event) => this.receive(event.data);
    this.worker.onerror = (event) => {
      console.error('Terrain worker failed:', event.message);
      this.active = null;
      this.worker.terminate();
      this.worker = null;
    };
  }

  maxHeight(x, z, radius) {
    const worldX = x + this.offset.x;
    const worldZ = z + this.offset.z;
    const minX = worldX - radius;
    const maxX = worldX + radius;
    const minZ = worldZ - radius;
    const maxZ = worldZ + radius;
    let maximum = -Infinity;
    for (let cz = Math.floor(minZ / CHUNK_SIZE); cz <= Math.floor(maxZ / CHUNK_SIZE); cz += 1) {
      for (let cx = Math.floor(minX / CHUNK_SIZE); cx <= Math.floor(maxX / CHUNK_SIZE); cx += 1) {
        const left = Math.max(minX, cx * CHUNK_SIZE);
        const right = Math.min(maxX, (cx + 1) * CHUNK_SIZE);
        const top = Math.max(minZ, cz * CHUNK_SIZE);
        const bottom = Math.min(maxZ, (cz + 1) * CHUNK_SIZE);
        const chunk = this.chunks.get(keyFor(cx, cz));
        if (chunk) {
          maximum = Math.max(maximum, maxMeshHeight(
            chunk.mesh, left - cx * CHUNK_SIZE, right - cx * CHUNK_SIZE,
            top - cz * CHUNK_SIZE, bottom - cz * CHUNK_SIZE
          ));
        } else if (left === right && top === bottom) {
          maximum = Math.max(maximum, this.terrain.height(left, top));
        } else {
          for (const sampleX of [left, (left + right) / 2, right]) {
            for (const sampleZ of [top, (top + bottom) / 2, bottom]) {
              maximum = Math.max(maximum, this.terrain.height(sampleX, sampleZ));
            }
          }
        }
      }
    }
    return maximum;
  }

  update(ship, delta) {
    if (!ship) return;
    if (Math.abs(ship.position.x) > 16000 || Math.abs(ship.position.z) > 16000) {
      const x = Math.round(ship.position.x / CHUNK_SIZE) * CHUNK_SIZE;
      const z = Math.round(ship.position.z / CHUNK_SIZE) * CHUNK_SIZE;
      ship.position.x -= x;
      ship.position.z -= z;
      this.camera.position.x -= x;
      this.camera.position.z -= z;
      this.offset.x += x;
      this.offset.z += z;
      this.root.position.set(-this.offset.x, 0, -this.offset.z);
    }

    const worldX = ship.position.x + this.offset.x;
    const worldZ = ship.position.z + this.offset.z;
    const cx = Math.floor(worldX / CHUNK_SIZE);
    const cz = Math.floor(worldZ / CHUNK_SIZE);
    const altitudeBand = ship.position.y > 600 ? 1 : 0;
    const centerKey = `${cx},${cz},${altitudeBand}`;
    if (centerKey !== this.centerKey) {
      this.centerKey = centerKey;
      this.updateDesired(cx, cz, altitudeBand);
    }
    let completed = false;
    for (const chunk of this.chunks.values()) {
      if (!chunk.transition) continue;
      const transition = chunk.transition;
      transition.elapsed += delta;
      const t = Math.min(1, transition.elapsed / LOD_TRANSITION_SECONDS);
      const smooth = t * t * (3 - 2 * t);
      chunk.mesh.morphTargetInfluences[0] = transition.toFine ? 1 - smooth : smooth;
      if (t === 1) {
        if (transition.next) {
          chunk.mesh.geometry.dispose();
          chunk.mesh.geometry = transition.next;
          chunk.mesh.updateMorphTargets();
        }
        chunk.transition = null;
        completed = true;
      }
    }
    if (completed) this.pump();
  }

  updateDesired(cx, cz, altitudeBand) {
    const next = new Map();
    for (let dz = -CHUNK_RADIUS; dz <= CHUNK_RADIUS; dz += 1) {
      for (let dx = -CHUNK_RADIUS; dx <= CHUNK_RADIUS; dx += 1) {
        const distance = Math.max(Math.abs(dx), Math.abs(dz));
        const lod = Math.max(altitudeBand, distance <= 1 ? 0 : distance <= 2 ? 1 : 2);
        const x = cx + dx;
        const z = cz + dz;
        next.set(keyFor(x, z), { cx: x, cz: z, segments: LOD_SEGMENTS[lod], distance });
      }
    }
    this.desired = next;
    this.failed.clear();
    for (const [key, chunk] of this.chunks) {
      if (!next.has(key)) {
        this.disposeChunk(chunk);
        this.chunks.delete(key);
      }
    }
    this.pump();
  }

  pump() {
    if (!this.worker || this.active) return;
    const candidates = [...this.desired.entries()]
      .filter(([key, target]) => {
        const chunk = this.chunks.get(key);
        return !this.failed.has(key) && (!chunk || (!chunk.transition && chunk.segments !== target.segments));
      })
      .sort((a, b) => a[1].distance - b[1].distance);
    if (!candidates.length) return;
    const [key, target] = candidates[0];
    const cacheKey = `${key},${target.segments}`;
    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey);
      this.cache.delete(cacheKey);
      this.receive({ ...target, ...cached });
      return;
    }
    this.active = key;
    this.worker.postMessage({ ...target, seed: WORLD_SEED });
  }

  receive(data) {
    const key = keyFor(data.cx, data.cz);
    this.active = null;
    if (data.error) {
      console.error(`Terrain chunk ${key} failed:`, data.error);
      this.failed.add(key);
      this.pump();
      return;
    }
    const target = this.desired.get(key);
    if (!target || target.segments !== data.segments) {
      this.pump();
      return;
    }
    const geometry = makeTerrainGeometry(data);
    const chunk = this.chunks.get(key);
    if (!chunk) {
      const group = new THREE.Group();
      group.position.set(data.cx * CHUNK_SIZE, 0, data.cz * CHUNK_SIZE);
      const mesh = new THREE.Mesh(geometry, this.material);
      group.add(mesh);
      this.root.add(group);
      const created = { group, mesh, segments: data.segments, transition: null };
      this.chunks.set(key, created);
    } else {
      const oldSegments = chunk.segments;
      if (data.segments > oldSegments) {
        attachCoarseMorph(geometry, chunk.mesh.geometry, oldSegments);
        chunk.mesh.geometry.dispose();
        chunk.mesh.geometry = geometry;
        chunk.mesh.updateMorphTargets();
        chunk.mesh.morphTargetInfluences[0] = 1;
        chunk.transition = { toFine: true, elapsed: 0, next: null };
      } else {
        chunk.mesh.geometry.dispose();
        attachCoarseMorph(chunk.mesh.geometry, geometry, data.segments);
        chunk.mesh.updateMorphTargets();
        chunk.mesh.morphTargetInfluences[0] = 0;
        chunk.transition = { toFine: false, elapsed: 0, next: geometry };
      }
      chunk.segments = data.segments;
    }
    this.pump();
  }

  disposeChunk(chunk) {
    this.root.remove(chunk.group);
    if (!chunk.transition) {
      const geometry = chunk.mesh.geometry;
      const key = `${Math.round(chunk.group.position.x / CHUNK_SIZE)},${Math.round(chunk.group.position.z / CHUNK_SIZE)},${chunk.segments}`;
      this.cache.delete(key);
      this.cache.set(key, {
        positions: geometry.getAttribute('position').array,
        normals: geometry.getAttribute('normal').array,
        colors: geometry.getAttribute('color').array,
        indices: geometry.getIndex().array
      });
      if (this.cache.size > 32) this.cache.delete(this.cache.keys().next().value);
    }
    chunk.mesh.geometry.dispose();
    if (chunk.transition?.next) chunk.transition.next.dispose();
  }

  dispose() {
    if (this.worker) this.worker.terminate();
    for (const chunk of this.chunks.values()) this.disposeChunk(chunk);
    this.cache.clear();
    this.material.dispose();
  }
}

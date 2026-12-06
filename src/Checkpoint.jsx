import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CHECKPOINT_HEIGHT, CHECKPOINT_RADIUS, checkpointBearing, createCheckpoint, reachedCheckpoint
} from './checkpoint.js';

export default function Checkpoint({ shipRef, terrainRef, onCompassChange }) {
  const beamRef = useRef();
  const checkpoint = useRef(null);
  const previous = useRef(null);
  const sequence = useRef(0);
  const lastCompassUpdate = useRef(-Infinity);

  useFrame(({ clock }) => {
    const ship = shipRef.current;
    const terrain = terrainRef.current;
    const beam = beamRef.current;
    if (!ship || !terrain || !beam) return;

    const world = {
      x: ship.position.x + terrain.offset.x,
      y: ship.position.y,
      z: ship.position.z + terrain.offset.z
    };
    let changed = false;
    if (!checkpoint.current) {
      checkpoint.current = createCheckpoint(world.x, world.z, sequence.current++, ship.rotation.y);
      changed = true;
    }

    let target = checkpoint.current;
    let localX = target.x - terrain.offset.x;
    let localZ = target.z - terrain.offset.z;
    let ground = terrain.maxHeight(localX, localZ, 0);
    if (previous.current && reachedCheckpoint(previous.current, world, target, ground)) {
      target = createCheckpoint(world.x, world.z, sequence.current++, ship.rotation.y);
      checkpoint.current = target;
      localX = target.x - terrain.offset.x;
      localZ = target.z - terrain.offset.z;
      ground = terrain.maxHeight(localX, localZ, 0);
      changed = true;
    }
    previous.current = world;
    beam.position.set(localX, ground, localZ);
    beam.visible = true;

    if (changed || clock.elapsedTime - lastCompassUpdate.current >= 0.1) {
      const dx = target.x - world.x;
      const dz = target.z - world.z;
      onCompassChange({
        bearing: checkpointBearing(dx, dz, ship.rotation.y),
        distance: Math.hypot(dx, dz)
      });
      lastCompassUpdate.current = clock.elapsedTime;
    }
  });

  return (
    <group ref={beamRef} visible={false}>
      <mesh position={[0, CHECKPOINT_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[CHECKPOINT_RADIUS, CHECKPOINT_RADIUS, CHECKPOINT_HEIGHT, 24, 1, true]} />
        <meshBasicMaterial color="#39d9ff" transparent opacity={0.10} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[0, CHECKPOINT_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[15, 15, CHECKPOINT_HEIGHT, 16, 1, true]} />
        <meshBasicMaterial color="#8cf4ff" transparent opacity={0.20} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[0, 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[CHECKPOINT_RADIUS - 3, CHECKPOINT_RADIUS, 48]} />
        <meshBasicMaterial color="#b4faff" transparent opacity={0.8} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}

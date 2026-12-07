import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CHECKPOINT_HEIGHT, CHECKPOINT_RADIUS, BEAM_HEIGHT, BEAM_INNER_RADIUS, BEAM_OUTER_RADIUS, 
  MAX_ALTITUDE_OFFSET, checkpointBearing, createCheckpoint, reachedCheckpoint
} from './checkpoint.js';

export default function Checkpoint({ shipRef, terrainRef, onCompassChange }) {
  const beamRef = useRef();
  const checkpoint = useRef(null);
  const previous = useRef(null);
  const sequence = useRef(0);
  const lastCompassUpdate = useRef(-Infinity);
  const groundHeightRef = useRef(0);  // Track current ground height for yellow zone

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
    groundHeightRef.current = ground;  // Update ground height for rendering
    
    if (previous.current && reachedCheckpoint(previous.current, world, target, ground)) {
      target = createCheckpoint(world.x, world.z, sequence.current++, ship.rotation.y);
      checkpoint.current = target;
      localX = target.x - terrain.offset.x;
      localZ = target.z - terrain.offset.z;
      ground = terrain.maxHeight(localX, localZ, 0);
      groundHeightRef.current = ground;  // Update ground height for rendering
      changed = true;
    }
    previous.current = world;
    
    // Position beam at checkpoint with yellow area starting from ground
    beam.position.set(localX, 0, localZ);  // Position at origin, yellow zone handles offset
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
      {/* Outer cyan beam (full height) */}
      <mesh position={[0, CHECKPOINT_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[CHECKPOINT_RADIUS, CHECKPOINT_RADIUS, CHECKPOINT_HEIGHT, 24, 1, true]} />
        <meshBasicMaterial color="#39d9ff" transparent opacity={0.08} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      
      {/* Middle cyan beam */}
      <mesh position={[0, CHECKPOINT_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[15, 15, CHECKPOINT_HEIGHT, 16, 1, true]} />
        <meshBasicMaterial color="#8cf4ff" transparent opacity={0.15} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      
      {/* YellowZoneVisuals - positioned relative to ground */}
      <YellowZoneVisuals groundHeightRef={groundHeightRef} />
      
      {/* Landing ring (cyan) */}
      <mesh position={[0, 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[CHECKPOINT_RADIUS - 3, CHECKPOINT_RADIUS, 48]} />
        <meshBasicMaterial color="#b4faff" transparent opacity={0.8} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}

// Component to render yellow zone with dynamic positioning
function YellowZoneVisuals({ groundHeightRef }) {
  const meshesRef = useRef([]);
  
  useFrame(() => {
    const ground = groundHeightRef.current;
    // Yellow zone spans from ground to ground + MAX_ALTITUDE_OFFSET
    const zoneBottom = ground;
    const zoneTop = ground + MAX_ALTITUDE_OFFSET;
    const zoneCenter = (zoneBottom + zoneTop) / 2;
    const zoneHeight = zoneTop - zoneBottom;
    
    // Update all yellow zone meshes with new position
    meshesRef.current.forEach(mesh => {
      if (mesh) {
        mesh.position.y = zoneCenter;
      }
    });
  });
  
  const ground = groundHeightRef.current;
  const zoneBottom = ground;
  const zoneTop = ground + MAX_ALTITUDE_OFFSET;
  const zoneCenter = (zoneBottom + zoneTop) / 2;
  const zoneHeight = zoneTop - zoneBottom;
  
  return (
    <>
      {/* Yellow passable zone (height-restricted) */}
      <mesh ref={(el) => { meshesRef.current[0] = el; }} position={[0, zoneCenter, 0]}>
        <cylinderGeometry args={[BEAM_OUTER_RADIUS, BEAM_OUTER_RADIUS, zoneHeight, 32, 1, true]} />
        <meshBasicMaterial color="#ffff00" transparent opacity={0.25} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      
      {/* Inner yellow beam highlight */}
      <mesh ref={(el) => { meshesRef.current[1] = el; }} position={[0, zoneCenter, 0]}>
        <cylinderGeometry args={[BEAM_INNER_RADIUS, BEAM_INNER_RADIUS, zoneHeight, 24, 1, true]} />
        <meshBasicMaterial color="#ffff00" transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      
      {/* Yellow top ring */}
      <mesh ref={(el) => { meshesRef.current[2] = el; }} position={[0, zoneTop, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[BEAM_INNER_RADIUS - 2, BEAM_OUTER_RADIUS, 48]} />
        <meshBasicMaterial color="#ffff00" transparent opacity={0.8} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      
      {/* Yellow bottom ring */}
      <mesh ref={(el) => { meshesRef.current[3] = el; }} position={[0, zoneBottom, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[BEAM_INNER_RADIUS - 2, BEAM_OUTER_RADIUS, 48]} />
        <meshBasicMaterial color="#ffff00" transparent opacity={0.8} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </>
  );
}

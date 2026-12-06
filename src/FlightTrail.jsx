import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TRAIL_LIFETIME, TRAIL_MAX_POINTS, updateTrail } from './flightTrail.js';

export default function FlightTrail({ shipRef }) {
  const history = useRef({ points: [], lastTime: -Infinity });
  const position = useMemo(() => new THREE.Vector3(), []);
  const side = useMemo(() => new THREE.Vector3(), []);
  const geometry = useMemo(() => {
    const result = new THREE.BufferGeometry();
    const positions = new THREE.BufferAttribute(new Float32Array(TRAIL_MAX_POINTS * 2 * 3), 3);
    const colors = new THREE.BufferAttribute(new Float32Array(TRAIL_MAX_POINTS * 2 * 4), 4);
    positions.setUsage(THREE.DynamicDrawUsage);
    colors.setUsage(THREE.DynamicDrawUsage);
    result.setAttribute('position', positions);
    result.setAttribute('color', colors);
    const indices = [];
    for (let i = 0; i < TRAIL_MAX_POINTS - 1; i += 1) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    result.setIndex(indices);
    result.setDrawRange(0, 0);
    return result;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock }) => {
    const ship = shipRef.current;
    if (!ship) return;
    position.set(0, 0, 2.25).applyQuaternion(ship.quaternion).add(ship.position);
    side.set(1, 0, 0).applyQuaternion(ship.quaternion).multiplyScalar(0.28);
    const now = clock.elapsedTime;
    const points = updateTrail(history.current, position, side, now);
    const positions = geometry.getAttribute('position');
    const colors = geometry.getAttribute('color');
    points.forEach((point, index) => {
      const remaining = Math.max(0, 1 - (now - point.time) / TRAIL_LIFETIME);
      const alpha = 0.7 * remaining * remaining;
      const width = 0.2 + 0.8 * remaining;
      positions.setXYZ(index * 2, point.x - point.sideX * width, point.y - point.sideY * width, point.z - point.sideZ * width);
      positions.setXYZ(index * 2 + 1, point.x + point.sideX * width, point.y + point.sideY * width, point.z + point.sideZ * width);
      colors.setXYZW(index * 2, 0.2, 0.65, 1, alpha);
      colors.setXYZW(index * 2 + 1, 0.2, 0.65, 1, alpha);
    });
    positions.needsUpdate = true;
    colors.needsUpdate = true;
    geometry.setDrawRange(0, Math.max(0, points.length - 1) * 6);
  });

  return (
    <mesh geometry={geometry} frustumCulled={false}>
      <meshBasicMaterial vertexColors transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
}

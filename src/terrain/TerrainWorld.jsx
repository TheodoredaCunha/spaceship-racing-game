import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ChunkManager } from './streaming/ChunkManager.js';

export default function TerrainWorld({ shipRef, managerRef }) {
  const rootRef = useRef();
  const { camera } = useThree();

  useEffect(() => {
    const manager = new ChunkManager(rootRef.current, camera);
    managerRef.current = manager;
    return () => {
      managerRef.current = null;
      manager.dispose();
    };
  }, [camera]);

  useFrame((_, delta) => {
    if (managerRef.current) managerRef.current.update(shipRef.current, delta);
  });

  return <group ref={rootRef} dispose={null} />;
}

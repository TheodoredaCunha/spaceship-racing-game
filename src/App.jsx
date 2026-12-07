import { Canvas, useFrame, useThree } from '@react-three/fiber';
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import TerrainWorld from './terrain/TerrainWorld.jsx';
import { CHUNK_RADIUS, CHUNK_SIZE } from './terrain/config.js';
import { moveWithTerrain } from './terrain/collision.js';
import Checkpoint from './Checkpoint.jsx';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const viewDistance = CHUNK_SIZE * CHUNK_RADIUS * 0.9;

function Spaceship({ controls, onSpeedChange, shipRef, terrainRef }) {
  const velocity = useRef(new THREE.Vector3());
  const rotation = useRef({ yaw: 0, pitch: 0, roll: 0 });
  const { camera } = useThree();
  const initialPosition = useRef(new THREE.Vector3(0, 50, 0));

  useFrame((_, frameDelta) => {
    const ship = shipRef.current;
    if (!ship) return;

    // Reset position with R key
    if (controls.keys.has('r')) {
      ship.position.copy(initialPosition.current);
      velocity.current.set(0, 0, 0);
      rotation.current = { yaw: 0, pitch: 0, roll: 0 };
      controls.keys.delete('r');
    }

    const dt = Math.min(frameDelta, 0.05);
    const keys = controls.keys;
    const turnRate = 1.45 * dt;
    if (keys.has('a')) rotation.current.roll += turnRate;
    if (keys.has('d')) rotation.current.roll -= turnRate;
    if (!keys.has('a') && !keys.has('d')) {
      rotation.current.roll -= clamp(rotation.current.roll, -turnRate, turnRate);
    }
    rotation.current.roll = clamp(rotation.current.roll, -Math.PI / 4, Math.PI / 4);

    // Mouse movement is accumulated by the pointer-lock handler in App.
    rotation.current.yaw -= controls.mouseX;
    rotation.current.pitch -= controls.mouseY;
    controls.mouseX = 0;
    controls.mouseY = 0;
    rotation.current.pitch = clamp(rotation.current.pitch, -1.3, 1.3);

    ship.rotation.order = 'YXZ';
    ship.rotation.set(rotation.current.pitch, rotation.current.yaw, rotation.current.roll);

    // The ship's nose points along its local -Z axis.
    const forward = new THREE.Vector3(0, 0, -1).applyEuler(ship.rotation).normalize();
    const boost = keys.has('shift');
    const acceleration = boost ? 300 : 200;

    if (keys.has('w')) {
      velocity.current.addScaledVector(forward, acceleration * dt);
    }
    if (keys.has('s')) {
      velocity.current.addScaledVector(forward, -acceleration * dt);
    }

    // Spacebar to brake
    if (keys.has(' ')) {
      velocity.current.multiplyScalar(0.92);
    } else {
      // Light drag gives the ship a space-like glide rather than instant stopping.
      velocity.current.multiplyScalar(Math.pow(0.994, dt * 60));
    }
    const maxSpeed = boost ? 500 : 400;
    if (velocity.current.length() > maxSpeed) velocity.current.setLength(maxSpeed);

    const previousPosition = ship.position.clone();
    if (terrainRef.current) {
      moveWithTerrain(ship.position, velocity.current, dt,
        (x, z, radius) => terrainRef.current.maxHeight(x, z, radius));
    }
    onSpeedChange({
      speed: velocity.current.length(),
      forwardSpeed: velocity.current.dot(forward)
    });

    // Follow translation immediately while smoothing the orientation-dependent offset.
    camera.position.add(ship.position).sub(previousPosition);
    const cameraOffset = new THREE.Vector3(0, 3.5, 12).applyEuler(ship.rotation);
    const desiredCameraPosition = ship.position.clone().add(cameraOffset);
    camera.position.lerp(desiredCameraPosition, 1 - Math.exp(-4.2 * dt));
    camera.lookAt(ship.position.clone().addScaledVector(forward, 8));
  });

  return (
    <group ref={shipRef}>
      {/* Temporary blocky ship placeholder. Replace this group with a GLTF model later. */}
      <mesh castShadow>
        <boxGeometry args={[2.2, 0.7, 4.4]} />
        <meshStandardMaterial color="#dce7f2" metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.48, -0.1]}>
        <boxGeometry args={[1.15, 0.28, 1.5]} />
        <meshStandardMaterial color="#43b9ed" emissive="#155b83" emissiveIntensity={1.1} />
      </mesh>
      <mesh position={[0, 0, -2.75]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.78, 1.15, 4]} />
        <meshStandardMaterial color="#9fb3c8" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[-0.72, -0.05, 1.95]}>
        <sphereGeometry args={[0.17, 12, 12]} />
        <meshBasicMaterial color="#ff9d52" />
      </mesh>
      <mesh position={[0.72, -0.05, 1.95]}>
        <sphereGeometry args={[0.17, 12, 12]} />
        <meshBasicMaterial color="#ff9d52" />
      </mesh>
    </group>
  );
}

function FlightScene({ controls, onSpeedChange, onCompassChange }) {
  const shipRef = useRef();
  const terrainRef = useRef();
  
  // Generate stars
  const starsRef = useRef(null);
  useEffect(() => {
    if (!starsRef.current) return;
    
    const starCount = 1500;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    
    for (let i = 0; i < starCount; i++) {
      // Random position on sphere (far away)
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const radius = 10000;
      
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
      
      // Vary brightness
      const brightness = 0.5 + Math.random() * 0.5;
      colors[i * 3] = brightness;
      colors[i * 3 + 1] = brightness;
      colors[i * 3 + 2] = brightness;
    }
    
    starsRef.current.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starsRef.current.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }, []);
  
  return (
    <>
      <color attach="background" args={['#000000']} />
      <fog attach="fog" args={['#000000', viewDistance * 0.55, viewDistance]} />
      <points ref={starsRef}>
        <bufferGeometry />
        <pointsMaterial size={8} sizeAttenuation={true} vertexColors={true} />
      </points>
      <ambientLight intensity={0.4} />
      <directionalLight position={[8, 12, 5]} color="#ffffff" intensity={0.9} />
      <Spaceship controls={controls} onSpeedChange={onSpeedChange} shipRef={shipRef} terrainRef={terrainRef} />
      <TerrainWorld shipRef={shipRef} managerRef={terrainRef} />
      <Checkpoint shipRef={shipRef} terrainRef={terrainRef} onCompassChange={onCompassChange} />
    </>
  );
}

export default function App() {
  const keys = useRef(new Set());
  const controls = useRef({ keys: keys.current, mouseX: 0, mouseY: 0 });
  const viewportRef = useRef(null);
  const [flightTelemetry, setFlightTelemetry] = useState({ speed: 0, forwardSpeed: 0 });
  const [compass, setCompass] = useState(null);
  const [pointerLocked, setPointerLocked] = useState(false);
  const { speed, forwardSpeed } = flightTelemetry;
  const direction = speed < 0.05 ? 'stationary' :
    forwardSpeed >= 0.05 ? 'forward' :
      forwardSpeed <= -0.05 ? 'reverse' : 'sideways';

  useEffect(() => {
    const handleKeyDown = (event) => {
      const key = event.key.toLowerCase();
      keys.current.add(key);
    };
    const handleKeyUp = (event) => keys.current.delete(event.key.toLowerCase());
    const handlePointerLockChange = () => {
      setPointerLocked(document.pointerLockElement === viewportRef.current);
    };
    const handleBlur = () => keys.current.clear();

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('pointerlockchange', handlePointerLockChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
    };
  }, []);

  const handleMouseMove = (event) => {
    if (!pointerLocked) return;
    controls.current.mouseX += event.movementX * 0.0022;
    controls.current.mouseY += event.movementY * 0.0022;
  };

  const requestControl = () => viewportRef.current?.requestPointerLock();

  return (
    <main className="game-shell">
      <header className="top-hud">
        <div>
          <div className="brand">ORBITAL <span>FLIGHT TEST</span></div>
          <div className={`speed-readout speed-readout--${direction}`}>
            <span>SPEED</span>
            <strong>{speed.toFixed(1)} <small>m/s</small></strong>
            <span>{direction.toUpperCase()}</span>
          </div>
          <div className="checkpoint-compass">
            <span className="compass-dial" aria-hidden="true">
              <svg viewBox="0 0 24 24" style={{ transform: `rotate(${compass?.bearing ?? 0}rad)` }}>
                <path d="M12 2 19 21 12 16 5 21Z" />
              </svg>
            </span>
            <span>CHECKPOINT <strong>{compass ? `${Math.round(compass.distance)} m` : '--'}</strong></span>
          </div>
        </div>
        <div className="telemetry">
          <span className="online-dot" /> SYSTEMS ONLINE
          <strong>{speed.toFixed(1)} <small>m/s</small></strong>
        </div>
      </header>

      <div
        ref={viewportRef}
        className="viewport"
        onMouseMove={handleMouseMove}
        onClick={requestControl}
      >
        <Canvas camera={{ position: [0, 4, 12], fov: 68, far: viewDistance }} dpr={[1, 1.75]}>
          <FlightScene controls={controls.current} onSpeedChange={setFlightTelemetry} onCompassChange={setCompass} />
        </Canvas>
        {!pointerLocked && (
          <button className="take-control" onClick={(event) => {
            event.stopPropagation();
            requestControl();
          }}>
            CLICK TO TAKE CONTROL
          </button>
        )}
        <div className="crosshair"><i /><i /></div>
      </div>

      <footer className="bottom-hud">
        <div className="controls-guide">
          <b>FLIGHT CONTROLS</b>
          <span><kbd>Mouse</kbd> Pitch / yaw</span>
          <span><kbd>A</kbd><kbd>D</kbd> Roll</span>
          <span><kbd>W</kbd> Thrust</span>
          <span><kbd>S</kbd> Reverse</span>
          <span><kbd>Shift</kbd> Boost</span>
          <span><kbd>Space</kbd> Brake</span>
          <span><kbd>R</kbd> Reset</span>
          <span><kbd>Esc</kbd> Release mouse</span>
        </div>
        <div className="sector-info">
          <span>SECTOR 01 / DEEP SPACE</span>
          <span>VELOCITY <b>{speed.toFixed(1)} M/S</b></span>
        </div>
      </footer>
    </main>
  );
}

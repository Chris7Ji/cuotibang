import React, { useMemo, useRef, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Box, Environment, Text } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { Trophy, Compass } from 'lucide-react';
import { useSnakeGame } from '../hooks/useSnakeGame';

function CameraController({ playing }) {
  const controlsRef = useRef();

  useFrame((state) => {
    if (!controlsRef.current) return;
    
    if (!playing) {
      controlsRef.current.autoRotate = true;
      controlsRef.current.autoRotateSpeed = 1.0;
    } else {
      controlsRef.current.autoRotate = false;
    }
  });

  return (
    <OrbitControls 
      ref={controlsRef} 
      makeDefault 
      minDistance={10} 
      maxDistance={50} 
    />
  );
}

function GridBox({ gridSize }) {
  const limit = Math.floor(gridSize / 2);
  const size = limit * 2 + 1;
  const geometry = useMemo(() => new THREE.BoxGeometry(size, size, size), [size]);

  return (
    <lineSegments>
      <edgesGeometry args={[geometry]} />
      <lineBasicMaterial color="#00ffff" transparent opacity={0.2} />
    </lineSegments>
  );
}

function SnakeSegment({ position, isHead }) {
  const color = isHead ? "#ff00ff" : "#00ffff";
  const intensity = isHead ? 2.5 : 1.2;

  return (
    <Box position={position} args={[0.85, 0.85, 0.85]}>
      <meshStandardMaterial 
        color={color} 
        emissive={color} 
        emissiveIntensity={intensity} 
        toneMapped={false} 
        transparent
        opacity={0.9}
      />
    </Box>
  );
}

function Food({ position }) {
  const ref = useRef();
  
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.x = state.clock.getElapsedTime() * 2;
      ref.current.rotation.y = state.clock.getElapsedTime() * 2;
    }
  });

  const color = "#ffdd00";

  return (
    <group position={position}>
      <mesh ref={ref}>
        <octahedronGeometry args={[0.4, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={3} toneMapped={false} />
      </mesh>
      <pointLight color={color} intensity={2} distance={8} />
    </group>
  );
}

export default function SnakeGame() {
  const { snake, food, dir, gameOver, playing, score, startGame, GRID_SIZE } = useSnakeGame();

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', background: '#050510' }}>
      
      {/* 3D Canvas Layer */}
      <Canvas camera={{ position: [20, 15, 25], fov: 45 }}>
        <color attach="background" args={['#050510']} />
        
        <ambientLight intensity={0.2} />
        <directionalLight position={[10, 20, 10]} intensity={1} color="#ffffff" />
        
        <GridBox gridSize={GRID_SIZE} />
        
        {snake.map((segment, idx) => (
          <SnakeSegment 
            key={`${segment.x}-${segment.y}-${segment.z}-${idx}`} 
            position={[segment.x, segment.y, segment.z]} 
            isHead={idx === 0} 
          />
        ))}

        <Food position={[food.x, food.y, food.z]} />

        <CameraController playing={playing} />

        <EffectComposer>
          <Bloom luminanceThreshold={0.1} luminanceSmoothing={0.9} height={300} intensity={1.5} />
        </EffectComposer>
      </Canvas>

      {/* UI Overlay Layer */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', display: 'flex', flexDirection: 'column', padding: '24px' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 className="title-font glitch-text" style={{ fontSize: '2rem', margin: 0, pointerEvents: 'auto' }}>3D NEON SNAKE</h1>
          <div className="glass-panel" style={{ padding: '8px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Trophy size={24} color="#ffdd00" />
            <span className="title-font" style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{score}</span>
          </div>
        </div>

        {/* Controls Info */}
        <div className="glass-panel" style={{ position: 'absolute', bottom: '24px', left: '24px', padding: '16px', pointerEvents: 'auto', display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
          <div>
            <h3 className="title-font" style={{ color: '#0ff', marginBottom: '8px', fontSize: '0.9rem' }}>MOVE (XZ)</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 30px)', gap: '4px', textAlign: 'center', fontSize: '0.8rem', fontFamily: 'monospace' }}>
              <div/> <div style={{ border: '1px solid #0ff', borderRadius: '4px', padding: '4px 0' }}>W</div> <div/>
              <div style={{ border: '1px solid #0ff', borderRadius: '4px', padding: '4px 0' }}>A</div>
              <div style={{ border: '1px solid #0ff', borderRadius: '4px', padding: '4px 0' }}>S</div>
              <div style={{ border: '1px solid #0ff', borderRadius: '4px', padding: '4px 0' }}>D</div>
            </div>
          </div>
          <div>
            <h3 className="title-font" style={{ color: '#f0f', marginBottom: '8px', fontSize: '0.9rem' }}>MOVE (Y)</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.8rem', fontFamily: 'monospace' }}>
               <div style={{ border: '1px solid #f0f', borderRadius: '4px', padding: '4px 8px', textAlign: 'center' }}>SPACE (Up)</div>
               <div style={{ border: '1px solid #f0f', borderRadius: '4px', padding: '4px 8px', textAlign: 'center' }}>SHIFT (Down)</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginLeft: '10px' }}>
            <Compass size={24} color="#fff" opacity={0.5} style={{ marginRight: '8px' }} />
            <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>Rotate: Drag<br/>Zoom: Scroll</span>
          </div>
        </div>

        {/* Overlays */}
        {(!playing || gameOver) && (
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', pointerEvents: 'auto', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', minWidth: '400px' }}>
              <h2 className="title-font" style={{ fontSize: '3rem', color: gameOver ? '#ff0044' : '#00ffff', marginBottom: '16px', textShadow: gameOver ? '0 0 20px #ff0044' : '0 0 20px #00ffff' }}>
                {gameOver ? 'GAME OVER' : 'SYSTEM READY'}
              </h2>
              
              {gameOver && (
                <div style={{ marginBottom: '32px' }}>
                  <p style={{ fontSize: '1.2rem', color: '#ccc' }}>FINAL SCORE</p>
                  <p className="title-font" style={{ fontSize: '4rem', color: '#ffdd00', textShadow: '0 0 10px #ffdd00', margin: '10px 0' }}>{score}</p>
                </div>
              )}

              <button className="neon-btn" onClick={startGame}>
                {gameOver ? 'PLAY AGAIN' : 'START GAME'}
              </button>
            </div>
          </div>
        )}
        
      </div>
    </div>
  );
}

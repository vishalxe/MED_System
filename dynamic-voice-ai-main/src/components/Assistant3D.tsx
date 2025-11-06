import { useRef, useEffect, useState, memo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { 
  OrbitControls, 
  Environment, 
  ContactShadows,
  Float,
  Sphere,
  Torus,
  Octahedron,
  Icosahedron,
  Text,
  Effects
} from '@react-three/drei';
import { UnrealBloomPass } from 'three-stdlib';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

interface AssistantAvatarProps {
  state: 'idle' | 'listening' | 'thinking' | 'speaking';
}

// Colorful AI Assistant Core
const ColorfulCore = memo(function ColorfulCore({ state }: { state: string }) {
  const coreRef = useRef<THREE.Group>(null);
  
  const getStateColors = () => {
    switch (state) {
      case 'idle': return ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4'];
      case 'listening': return ['#ff9ff3', '#54a0ff', '#5f27cd', '#00d2d3'];
      case 'thinking': return ['#ff6348', '#ffa502', '#ff7675', '#74b9ff'];
      case 'speaking': return ['#00b894', '#00cec9', '#6c5ce7', '#a29bfe'];
      default: return ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4'];
    }
  };

  useFrame(({ clock }) => {
    if (!coreRef.current) return;
    const time = clock.getElapsedTime();
    
    coreRef.current.rotation.y = time * 0.5;
    coreRef.current.rotation.x = Math.sin(time * 0.3) * 0.2;
  });

  const colors = getStateColors();

  return (
    <group ref={coreRef}>
      {/* Main Core Sphere */}
      <Sphere args={[1, 32, 32]} position={[0, 0, 0]}>
        <meshStandardMaterial 
          color={colors[0]}
          emissive={colors[0]}
          emissiveIntensity={0.3}
          roughness={0.2}
          metalness={0.8}
        />
      </Sphere>
      
      {/* Orbiting Rings */}
      <Torus args={[1.5, 0.1, 8, 100]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial 
          color={colors[1]}
          emissive={colors[1]}
          emissiveIntensity={0.5}
        />
      </Torus>
      
      <Torus args={[2, 0.05, 8, 100]} rotation={[0, Math.PI / 2, 0]}>
        <meshStandardMaterial 
          color={colors[2]}
          emissive={colors[2]}
          emissiveIntensity={0.4}
        />
      </Torus>
      
      {/* Floating Geometric Shapes */}
      <Octahedron args={[0.3]} position={[2, 1, 0]}>
        <meshStandardMaterial 
          color={colors[3]}
          emissive={colors[3]}
          emissiveIntensity={0.6}
        />
      </Octahedron>
      
      <Icosahedron args={[0.2]} position={[-2, -1, 0]}>
        <meshStandardMaterial 
          color={colors[1]}
          emissive={colors[1]}
          emissiveIntensity={0.7}
        />
      </Icosahedron>
    </group>
  );
});

// Floating Particles System
const ColorfulParticles = memo(function ColorfulParticles({ state }: { state: string }) {
  const particlesRef = useRef<THREE.Points>(null);
  const particleCount = 200;

  const getStateColors = () => {
    switch (state) {
      case 'idle': return ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4'];
      case 'listening': return ['#ff9ff3', '#54a0ff', '#5f27cd', '#00d2d3'];
      case 'thinking': return ['#ff6348', '#ffa502', '#ff7675', '#74b9ff'];
      case 'speaking': return ['#00b894', '#00cec9', '#6c5ce7', '#a29bfe'];
      default: return ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4'];
    }
  };

  useFrame(({ clock }) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = clock.getElapsedTime() * 0.1;
      particlesRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.05) * 0.1;
    }
  });

  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const stateColors = getStateColors();

  for (let i = 0; i < particleCount; i++) {
    // Create a spherical distribution
    const radius = Math.random() * 6 + 2;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1);
    
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.cos(phi);
    positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

    // Random color from state colors
    const colorIndex = Math.floor(Math.random() * stateColors.length);
    const color = new THREE.Color(stateColors[colorIndex]);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={particleCount}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial 
        size={0.1} 
        transparent 
        opacity={0.8} 
        vertexColors
        sizeAttenuation={true}
      />
    </points>
  );
});

// State Indicator Rings
const StateRings = memo(function StateRings({ state }: { state: string }) {
  const ringRef = useRef<THREE.Group>(null);

  const getStateColor = () => {
    switch (state) {
      case 'idle': return '#ff6b6b';
      case 'listening': return '#ff9ff3';
      case 'thinking': return '#ff6348';
      case 'speaking': return '#00b894';
      default: return '#ff6b6b';
    }
  };

  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    const time = clock.getElapsedTime();
    
    ringRef.current.rotation.z = time * 2;
    ringRef.current.rotation.x = Math.sin(time * 3) * 0.1;
  });

  return (
    <group ref={ringRef} position={[0, 3, 0]}>
      <Torus args={[0.8, 0.05, 8, 100]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial 
          color={getStateColor()}
          emissive={getStateColor()}
          emissiveIntensity={0.8}
        />
      </Torus>
      <Torus args={[0.6, 0.03, 8, 100]} rotation={[0, Math.PI / 2, 0]}>
        <meshStandardMaterial 
          color={getStateColor()}
          emissive={getStateColor()}
          emissiveIntensity={0.6}
        />
      </Torus>
    </group>
  );
});

const AssistantAvatar = memo(function AssistantAvatar({ state }: AssistantAvatarProps) {
  return (
    <Float speed={1.5} rotationIntensity={0.3} floatIntensity={1}>
      <group>
        <ColorfulCore state={state} />
        <ColorfulParticles state={state} />
        <StateRings state={state} />
      </group>
    </Float>
  );
});


interface Assistant3DProps {
  state: 'idle' | 'listening' | 'thinking' | 'speaking';
}

export default function Assistant3D({ state }: Assistant3DProps) {
  return (
    <div className="w-full h-full">
      <Canvas 
        camera={{ position: [0, 0, 6], fov: 50 }}
        shadows
        gl={{ 
          antialias: true, 
          alpha: true,
          powerPreference: "high-performance",
          stencil: false,
          depth: true
        }}
        dpr={[1, 2]}
        performance={{ min: 0.5 }}
      >
        {/* Colorful Dynamic Lighting */}
        <ambientLight intensity={0.3} />
        
        {/* State-based colored lights */}
        <pointLight 
          position={[5, 5, 5]} 
          intensity={1.2} 
          color={state === 'idle' ? '#ff6b6b' : state === 'listening' ? '#ff9ff3' : state === 'thinking' ? '#ff6348' : '#00b894'}
          castShadow
        />
        <pointLight 
          position={[-5, -5, 5]} 
          intensity={0.8} 
          color={state === 'idle' ? '#4ecdc4' : state === 'listening' ? '#54a0ff' : state === 'thinking' ? '#ffa502' : '#00cec9'}
        />
        <pointLight 
          position={[0, 8, 0]} 
          intensity={0.6} 
          color={state === 'idle' ? '#45b7d1' : state === 'listening' ? '#5f27cd' : state === 'thinking' ? '#ff7675' : '#6c5ce7'}
        />
        
        {/* Rim lighting for glow effect */}
        <directionalLight 
          position={[0, 0, -5]} 
          intensity={0.5} 
          color="#ffffff"
        />

        {/* Environment and Atmosphere */}
        <Environment preset="night" />
        <ContactShadows 
          position={[0, -3, 0]} 
          opacity={0.3} 
          scale={12} 
          blur={3} 
          far={6} 
        />

        {/* Main Colorful Avatar */}
        <AssistantAvatar state={state} />

        {/* Camera Controls */}
        <OrbitControls 
          enableZoom={false} 
          enablePan={false}
          enableRotate={true}
          autoRotate={false}
          maxPolarAngle={Math.PI / 2}
          minPolarAngle={Math.PI / 4}
          maxDistance={8}
          minDistance={4}
        />
      </Canvas>
    </div>
  );
}
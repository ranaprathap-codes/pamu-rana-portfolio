'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

interface SceneProps {
  tier: 'desktop' | 'tablet';
  isDark: boolean;
}

function ParticlePrismField({ count, isDark }: { count: number; isDark: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);
  const progressRef = useRef(0);

  const { startPositions, targetPositions, colors } = useMemo(() => {
    const start = new Float32Array(count * 3);
    const target = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const primary = new THREE.Color(isDark ? '#FF7139' : '#36D9F5');
    const secondary = new THREE.Color(isDark ? '#EF2D3D' : '#FF7139');
    const highlight = new THREE.Color(isDark ? '#FFF2EB' : '#E9F4FF');

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const r1 = pseudoRandom(i * 5 + 1);
      const r2 = pseudoRandom(i * 5 + 2);
      const r3 = pseudoRandom(i * 5 + 3);
      const r4 = pseudoRandom(i * 5 + 4);
      const r5 = pseudoRandom(i * 5 + 5);

      const rStart = 4.5 + r1 * 5.5;
      const thetaStart = r2 * Math.PI * 2;
      const phiStart = Math.acos(2 * r3 - 1);
      start[i3] = rStart * Math.sin(phiStart) * Math.cos(thetaStart);
      start[i3 + 1] = rStart * Math.sin(phiStart) * Math.sin(thetaStart);
      start[i3 + 2] = rStart * Math.cos(phiStart);

      const t = (i / count) * Math.PI * 6;
      const ringRadius = 2.15 + Math.sin(t * 2) * 0.48;
      target[i3] = Math.cos(t) * ringRadius + (r4 - 0.5) * 0.35;
      target[i3 + 1] = Math.sin(t * 1.5) * 1.25 + (r5 - 0.5) * 0.35;
      target[i3 + 2] = Math.sin(t) * ringRadius + (r1 - 0.5) * 0.35;

      const mixColor = i % 7 === 0 ? secondary : i % 3 === 0 ? highlight : primary;
      col[i3] = mixColor.r;
      col[i3 + 1] = mixColor.g;
      col[i3 + 2] = mixColor.b;
    }

    return { startPositions: start, targetPositions: target, colors: col };
  }, [count, isDark]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(startPositions), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [colors, startPositions]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    progressRef.current = Math.min(1, progressRef.current + delta * 0.55);
    const eased = 1 - Math.pow(1 - progressRef.current, 3);
    const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;

    for (let i = 0; i < count * 3; i++) {
      arr[i] = startPositions[i] + (targetPositions[i] - startPositions[i]) * eased;
    }
    posAttr.needsUpdate = true;

    pointsRef.current.rotation.y = state.clock.elapsedTime * 0.08 + state.pointer.x * 0.18;
    pointsRef.current.rotation.x = state.pointer.y * 0.12;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.045}
        vertexColors
        transparent
        opacity={0.9}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function GeometricLogoCore({ tier, isDark }: { tier: 'desktop' | 'tablet'; isDark: boolean }) {
  const coreGroupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const interactiveLightRef = useRef<THREE.PointLight>(null);

  const coreHex = isDark ? '#110B0A' : '#14243B';
  const primaryHex = isDark ? '#FF7139' : '#36D9F5';
  const secondaryHex = isDark ? '#EF2D3D' : '#FF7139';
  const metallicAccent = isDark ? '#FFF2EB' : '#E9F4FF';

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (coreGroupRef.current) {
      coreGroupRef.current.rotation.y += delta * 0.28;
      coreGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        coreGroupRef.current.rotation.x,
        state.pointer.y * 0.35,
        0.06
      );
      coreGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        coreGroupRef.current.rotation.z,
        -state.pointer.x * 0.25,
        0.06
      );
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.22;
      outerRingRef.current.rotation.x = Math.PI / 3 + Math.sin(t * 0.4) * 0.12;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.y = -t * 0.32;
      innerRingRef.current.rotation.z = -Math.PI / 4;
    }
    if (interactiveLightRef.current) {
      interactiveLightRef.current.position.x = THREE.MathUtils.lerp(
        interactiveLightRef.current.position.x,
        state.pointer.x * 4.5,
        0.08
      );
      interactiveLightRef.current.position.y = THREE.MathUtils.lerp(
        interactiveLightRef.current.position.y,
        state.pointer.y * 3.5,
        0.08
      );
    }
  });

  return (
    <>
      <pointLight
        ref={interactiveLightRef}
        position={[2, 1.5, 3.5]}
        intensity={18}
        distance={14}
        color={primaryHex}
      />
      <pointLight position={[-3.5, -2.5, 2]} intensity={11} distance={12} color={secondaryHex} />

      <group ref={coreGroupRef}>
        <mesh>
          <octahedronGeometry args={[1.05, 0]} />
          <meshPhysicalMaterial
            color={coreHex}
            metalness={0.85}
            roughness={0.18}
            clearcoat={1}
            clearcoatRoughness={0.12}
            reflectivity={1}
          />
        </mesh>

        <mesh scale={1.16}>
          <octahedronGeometry args={[1.05, 0]} />
          <meshBasicMaterial color={primaryHex} wireframe transparent opacity={0.45} />
        </mesh>

        <mesh scale={0.58}>
          <tetrahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color={secondaryHex}
            emissive={secondaryHex}
            emissiveIntensity={1.35}
            roughness={0.2}
            metalness={0.4}
          />
        </mesh>

        <mesh ref={outerRingRef}>
          <torusGeometry args={[1.72, 0.022, 16, 80]} />
          <meshStandardMaterial
            color={primaryHex}
            emissive={primaryHex}
            emissiveIntensity={0.85}
            metalness={0.7}
            roughness={0.2}
          />
        </mesh>

        <mesh ref={innerRingRef}>
          <torusGeometry args={[1.42, 0.016, 12, 64]} />
          <meshStandardMaterial
            color={secondaryHex}
            emissive={secondaryHex}
            emissiveIntensity={0.75}
            metalness={0.7}
            roughness={0.2}
          />
        </mesh>
      </group>

      <Float speed={1.6} rotationIntensity={0.6} floatIntensity={0.8}>
        <mesh position={[-2.6, 1.35, -0.8]} scale={0.34}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={primaryHex} metalness={0.8} roughness={0.2} wireframe />
        </mesh>
      </Float>

      <Float speed={1.9} rotationIntensity={0.7} floatIntensity={0.9}>
        <mesh position={[2.65, -1.15, -0.6]} scale={0.3}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshPhysicalMaterial
            color={metallicAccent}
            metalness={0.9}
            roughness={0.12}
            clearcoat={0.8}
          />
        </mesh>
      </Float>

      {tier === 'desktop' && (
        <Float speed={1.4} rotationIntensity={0.5} floatIntensity={0.7}>
          <mesh position={[2.25, 1.55, -1.4]} scale={0.22}>
            <torusKnotGeometry args={[1, 0.32, 64, 12]} />
            <meshStandardMaterial
              color={secondaryHex}
              emissive={secondaryHex}
              emissiveIntensity={0.45}
              metalness={0.75}
              roughness={0.25}
            />
          </mesh>
        </Float>
      )}
    </>
  );
}

function RigCamera({ children }: { children: React.ReactNode }) {
  const rigRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (rigRef.current) {
      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        state.pointer.x * 0.14,
        0.05
      );
      rigRef.current.rotation.x = THREE.MathUtils.lerp(
        rigRef.current.rotation.x,
        -state.pointer.y * 0.1,
        0.05
      );
    }
  });
  return <group ref={rigRef}>{children}</group>;
}

export default function HeroScene({ tier, isDark }: SceneProps) {
  const particleCount = tier === 'desktop' ? 950 : 420;
  const primaryHex = isDark ? '#FF7139' : '#36D9F5';
  const ambientTint = isDark ? '#FFF2EB' : '#E9F4FF';

  return (
    <Canvas
      dpr={tier === 'desktop' ? [1, 2] : [1, 1.4]}
      camera={{ position: [0, 0, 6.2], fov: 44 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
      aria-label="Interactive 3D geometric universe visualization"
    >
      <ambientLight intensity={isDark ? 0.45 : 0.75} />
      <directionalLight position={[4, 5, 5]} intensity={1.6} color={ambientTint} />
      <directionalLight position={[-4, -3, -2]} intensity={0.8} color={primaryHex} />

      <RigCamera>
        <GeometricLogoCore tier={tier} isDark={isDark} />
        <ParticlePrismField count={particleCount} isDark={isDark} />
        <Sparkles
          count={tier === 'desktop' ? 55 : 25}
          scale={7.5}
          size={1.6}
          speed={0.3}
          color={primaryHex}
          opacity={0.55}
        />
      </RigCamera>
    </Canvas>
  );
}

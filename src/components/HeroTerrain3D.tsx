import { Component, ReactNode, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';

class WebGLErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function NaturalTree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      {/* Trunk */}
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 0.44, 6]} />
        <meshStandardMaterial color="#5c4028" roughness={0.95} />
      </mesh>
      {/* Lush Layered Canopy */}
      <mesh position={[0, 0.56, 0]}>
        <dodecahedronGeometry args={[0.28, 1]} />
        <meshStandardMaterial color="#236b43" roughness={0.85} />
      </mesh>
      <mesh position={[0.12, 0.48, 0.08]}>
        <dodecahedronGeometry args={[0.2, 1]} />
        <meshStandardMaterial color="#2d8252" roughness={0.85} />
      </mesh>
    </group>
  );
}

function NaturalVilla({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      {/* Garden Lawn */}
      <mesh position={[0, 0.03, 0]}>
        <boxGeometry args={[1.65, 0.06, 1.45]} />
        <meshStandardMaterial color="#2b7549" roughness={0.9} />
      </mesh>
      {/* Villa Cream Stucco Body */}
      <mesh position={[0, 0.34, 0]}>
        <boxGeometry args={[1.05, 0.56, 0.88]} />
        <meshStandardMaterial color="#f5efe2" roughness={0.65} />
      </mesh>
      {/* Warm Pitched Roof */}
      <mesh position={[0, 0.78, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.88, 0.42, 4]} />
        <meshStandardMaterial color="#8c4a27" roughness={0.75} />
      </mesh>
      {/* Warm Lit Windows */}
      <mesh position={[-0.22, 0.34, 0.45]}>
        <planeGeometry args={[0.28, 0.24]} />
        <meshStandardMaterial
          color="#ffe399"
          emissive="#e5a93c"
          emissiveIntensity={0.65}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0.22, 0.34, 0.45]}>
        <planeGeometry args={[0.28, 0.24]} />
        <meshStandardMaterial
          color="#ffe399"
          emissive="#e5a93c"
          emissiveIntensity={0.65}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

function SubtlePlotParcel({
  position,
  width,
  depth,
}: {
  position: [number, number, number];
  width: number;
  depth: number;
}) {
  return (
    <group position={position}>
      {/* Fertile Green Plot Surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#2e7d50" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* Subtle Warm Gold Survey Border */}
      <lineSegments position={[0, 0.02, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(width, 0.03, depth)]} />
        <lineBasicMaterial color="#e5c158" transparent opacity={0.7} />
      </lineSegments>
    </group>
  );
}

function ResponsiveCameraRig() {
  const { camera, size } = useThree();

  useFrame(() => {
    const isMobile = size.width < 640;
    const isTablet = size.width >= 640 && size.width < 1024;

    const targetZ = isMobile ? 12.2 : isTablet ? 10.6 : 9.2;
    const targetY = isMobile ? 4.3 : isTablet ? 3.9 : 3.5;
    const targetFov = isMobile ? 52 : isTablet ? 47 : 44;

    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.08);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.08);
    if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - targetFov) > 0.1) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 0.08);
      camera.updateProjectionMatrix();
    }
  });

  return null;
}

function NaturalEstateLandscape() {
  const groupRef = useRef<THREE.Group>(null);
  const { size } = useThree();
  const isMobile = size.width < 640;

  const terrainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(28, 22, 44, 34);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors: number[] = [];
    const lowColor = new THREE.Color('#194d36');
    const highColor = new THREE.Color('#2c784e');

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const dist = Math.sqrt(x * x + z * z);
      const hillFactor = Math.max(0, (dist - 4.2) * 0.16);
      const y =
        Math.sin(x * 0.32) * Math.cos(z * 0.3) * hillFactor +
        Math.cos((x - z) * 0.25) * 0.18 * hillFactor;
      pos.setY(i, y);

      const t = THREE.MathUtils.clamp((y + 0.5) / 2.2, 0, 1);
      const c = lowColor.clone().lerp(highColor, t);
      colors.push(c.r, c.g, c.b);
    }

    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const scrollRatio = typeof window !== 'undefined' ? Math.min(window.scrollY / 900, 1) : 0;

    if (groupRef.current) {
      const targetRotY = state.pointer.x * 0.12 + Math.sin(t * 0.12) * 0.05;
      const targetRotX = 0.06 + state.pointer.y * 0.04 + scrollRatio * 0.18;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, 0.04);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, 0.04);
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        -1.35 - scrollRatio * 0.8,
        0.05
      );
    }
  });

  return (
    <group ref={groupRef} position={[isMobile ? 0 : 1.5, -1.35, -1.2]}>
      {/* Natural Rolling Green Terrain */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.92} metalness={0.05} />
      </mesh>

      {/* Natural Stone Avenue Roads */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0.4]}>
        <planeGeometry args={[12, 0.45]} />
        <meshStandardMaterial color="#c9be9f" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.4, 0.025, 0]}>
        <planeGeometry args={[0.45, 9.5]} />
        <meshStandardMaterial color="#c9be9f" roughness={0.9} />
      </mesh>

      {/* Luxury Villas */}
      <NaturalVilla position={[-1.4, 0.03, 1.6]} scale={0.95} />
      <NaturalVilla position={[1.9, 0.03, 1.7]} scale={0.9} />

      {/* Demarcated Agricultural & Residential Plots */}
      <SubtlePlotParcel position={[-1.8, 0.03, -1.1]} width={2.1} depth={1.6} />
      <SubtlePlotParcel position={[2.0, 0.03, -1.2]} width={2.2} depth={1.7} />
      <SubtlePlotParcel position={[-3.9, 0.03, 0.9]} width={1.9} depth={1.5} />

      {/* Natural Trees */}
      <NaturalTree position={[-3.0, 0.04, 2.2]} scale={1.1} />
      <NaturalTree position={[-0.3, 0.04, 2.4]} scale={0.9} />
      <NaturalTree position={[3.3, 0.04, 1.9]} scale={1.15} />
      <NaturalTree position={[3.6, 0.04, -0.4]} scale={1.0} />
      <NaturalTree position={[-3.4, 0.04, -2.2]} scale={1.25} />
      <NaturalTree position={[0.2, 0.04, -2.5]} scale={1.1} />
      <NaturalTree position={[4.1, 0.04, -2.3]} scale={1.2} />
    </group>
  );
}

export default function HeroTerrain3D() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <WebGLErrorBoundary>
        <Canvas
          camera={{ position: [0, 3.5, 9.2], fov: 44 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <fog attach="fog" args={['#0F3D30', 9, 25]} />
          <hemisphereLight args={['#dff5e6', '#113829', 0.95]} />
          <directionalLight position={[8, 12, 6]} intensity={1.4} color="#fff1c7" />

          <ResponsiveCameraRig />
          <NaturalEstateLandscape />

          <Sparkles
            count={45}
            scale={[14, 5, 10]}
            size={1.4}
            speed={0.18}
            opacity={0.4}
            color="#f7e7b4"
          />
        </Canvas>
      </WebGLErrorBoundary>

      {/* Soft natural gradient overlays for readable text on mobile, tablet & laptop */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0E3B2E]/90 via-[#0E3B2E]/50 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0E3B2E] via-transparent to-[#0E3B2E]/40" />
    </div>
  );
}

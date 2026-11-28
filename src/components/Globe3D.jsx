import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Stars } from '@react-three/drei'
import { useRef, useMemo } from 'react'

function WireGlobe() {
  const ref = useRef()
  useFrame((_, delta) => {
    ref.current.rotation.y += delta * 0.15
  })
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[2, 36, 36]} />
      <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.35} />
    </mesh>
  )
}

function Candles() {
  const items = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        x: (i - 7) * 0.55,
        h: 0.4 + Math.random() * 1.6,
        up: Math.random() > 0.45,
        y: (Math.random() - 0.5) * 2.5,
      })),
    []
  )
  return (
    <group position={[0, -0.2, 1.5]}>
      {items.map((c, i) => (
        <Float key={i} speed={1.5 + (i % 4) * 0.3} floatIntensity={1.2} rotationIntensity={0.2}>
          <mesh position={[c.x, c.y, 0]}>
            <boxGeometry args={[0.22, c.h, 0.22]} />
            <meshStandardMaterial
              color={c.up ? '#22c55e' : '#ef4444'}
              emissive={c.up ? '#22c55e' : '#ef4444'}
              emissiveIntensity={0.6}
            />
          </mesh>
        </Float>
      ))}
    </group>
  )
}

export default function Globe3D() {
  return (
    <Canvas camera={{ position: [0, 0, 7], fov: 55 }} dpr={[1, 1.5]}>
      <ambientLight intensity={0.6} />
      <pointLight position={[5, 5, 5]} intensity={40} color="#22d3ee" />
      <Stars radius={60} depth={40} count={1800} factor={3} fade speed={1} />
      <WireGlobe />
      <Candles />
    </Canvas>
  )
}

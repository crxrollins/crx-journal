import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Stars } from '@react-three/drei'
import { useRef } from 'react'

function Core() {
  const ref = useRef()
  useFrame((_, dt) => {
    ref.current.rotation.y += dt * 0.35
    ref.current.rotation.x += dt * 0.08
  })
  return (
    <Float speed={1.6} floatIntensity={0.8}>
      <mesh ref={ref}>
        <icosahedronGeometry args={[1.25, 1]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#0ea5e9"
          emissiveIntensity={0.7}
          wireframe
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.75, 32, 32]} />
        <meshStandardMaterial color="#8b5cf6" emissive="#6d28d9" emissiveIntensity={0.9} />
      </mesh>
    </Float>
  )
}

function Ring({ radius, speed, color, tilt }) {
  const ref = useRef()
  useFrame((_, dt) => {
    ref.current.rotation.z += dt * speed
  })
  return (
    <mesh ref={ref} rotation={[tilt, 0, 0]}>
      <torusGeometry args={[radius, 0.018, 16, 120]} />
      <meshBasicMaterial color={color} />
    </mesh>
  )
}

export default function Orb3D() {
  return (
    <Canvas camera={{ position: [0, 0, 5], fov: 50 }} dpr={[1, 1.5]}>
      <ambientLight intensity={0.5} />
      <pointLight position={[4, 4, 4]} intensity={30} color="#22d3ee" />
      <pointLight position={[-4, -3, 2]} intensity={20} color="#f5c04a" />
      <Stars radius={30} depth={20} count={500} factor={2} fade speed={1} />
      <Core />
      <Ring radius={1.9} speed={0.5} color="#22d3ee" tilt={1.2} />
      <Ring radius={2.3} speed={-0.35} color="#f5c04a" tilt={0.5} />
      <Ring radius={2.7} speed={0.22} color="#8b5cf6" tilt={-0.9} />
    </Canvas>
  )
}

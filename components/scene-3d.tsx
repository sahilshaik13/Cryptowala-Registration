"use client"

import { Canvas } from "@react-three/fiber"
import { OrbitControls, Environment, Float, Sparkles } from "@react-three/drei"
import { Suspense, useRef, useState, useEffect } from "react"
import { useFrame } from "@react-three/fiber"
import type * as THREE from "three"

function BitcoinModel() {
  const meshRef = useRef<THREE.Mesh>(null)
  const textRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.1
    }
    if (textRef.current) {
      textRef.current.rotation.y += 0.005
      textRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.1
    }
  })

  return (
    <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.5}>
      {/* Bitcoin Coin */}
      <mesh ref={meshRef} position={[0, 0, -5]}>
        <cylinderGeometry args={[3, 3, 0.5, 32]} />
        <meshStandardMaterial
          color="#f7931a"
          metalness={0.8}
          roughness={0.2}
          emissive="#ff8c00"
          emissiveIntensity={0.1}
        />
      </mesh>

      {/* Bitcoin Symbol using basic geometry */}
      <group ref={textRef} position={[0, 0, -4.5]}>
        {/* Vertical lines of B */}
        <mesh position={[-0.5, 0, 0]}>
          <boxGeometry args={[0.2, 2, 0.2]} />
          <meshStandardMaterial
            color="#ffffff"
            metalness={0.9}
            roughness={0.1}
            emissive="#ffffff"
            emissiveIntensity={0.3}
          />
        </mesh>

        {/* Top horizontal line */}
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[1, 0.2, 0.2]} />
          <meshStandardMaterial
            color="#ffffff"
            metalness={0.9}
            roughness={0.1}
            emissive="#ffffff"
            emissiveIntensity={0.3}
          />
        </mesh>

        {/* Middle horizontal line */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.8, 0.2, 0.2]} />
          <meshStandardMaterial
            color="#ffffff"
            metalness={0.9}
            roughness={0.1}
            emissive="#ffffff"
            emissiveIntensity={0.3}
          />
        </mesh>

        {/* Bottom horizontal line */}
        <mesh position={[0, -0.5, 0]}>
          <boxGeometry args={[1, 0.2, 0.2]} />
          <meshStandardMaterial
            color="#ffffff"
            metalness={0.9}
            roughness={0.1}
            emissive="#ffffff"
            emissiveIntensity={0.3}
          />
        </mesh>
      </group>

      {/* Glowing ring around Bitcoin */}
      <mesh position={[0, 0, -5]}>
        <torusGeometry args={[4, 0.1, 16, 100]} />
        <meshStandardMaterial color="#ffd700" emissive="#ffd700" emissiveIntensity={0.5} transparent opacity={0.6} />
      </mesh>
    </Float>
  )
}

function CryptoParticles() {
  return (
    <>
      <Sparkles count={100} scale={[20, 20, 20]} size={3} speed={0.5} color="#ffd700" />
      <Sparkles count={50} scale={[15, 15, 15]} size={2} speed={0.3} color="#ff8c00" />
    </>
  )
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[10, 10, 5]} intensity={1} color="#ffd700" />
      <pointLight position={[-10, -10, -5]} intensity={0.5} color="#ff8c00" />

      <BitcoinModel />
      <CryptoParticles />

      <Environment preset="night" />
    </>
  )
}

function FallbackScene() {
  return (
    <div className="fixed inset-0 w-full h-full bg-gradient-to-br from-gray-900 via-black to-gray-800">
      {/* Static Bitcoin-like background */}
      <div className="absolute inset-0 flex items-center justify-center opacity-20">
        <div className="w-96 h-96 rounded-full bg-gradient-to-br from-yellow-400 to-amber-600 animate-pulse"></div>
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-8xl text-yellow-400 opacity-30 animate-bounce">₿</div>
      </div>
    </div>
  )
}

export default function Scene3D() {
  const [hasError, setHasError] = useState(false)
  const [isWebGLSupported, setIsWebGLSupported] = useState(true)

  useEffect(() => {
    // Check WebGL support
    try {
      const canvas = document.createElement("canvas")
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl")
      if (!gl) {
        setIsWebGLSupported(false)
      }
    } catch (e) {
      setIsWebGLSupported(false)
    }
  }, [])

  if (!isWebGLSupported || hasError) {
    return <FallbackScene />
  }

  try {
    return (
      <Canvas
        camera={{ position: [0, 0, 10], fov: 60 }}
        style={{ background: "transparent" }}
        onCreated={(state) => {
          // Ensure canvas is properly initialized
          state.gl.setClearColor(0x000000, 0)
        }}
        onError={(error) => {
          console.error("Canvas Error:", error)
          setHasError(true)
        }}
      >
        <Suspense fallback={null}>
          <Scene />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={0.5}
            maxPolarAngle={Math.PI / 2}
            minPolarAngle={Math.PI / 2}
          />
        </Suspense>
      </Canvas>
    )
  } catch (error) {
    console.error("3D Scene Error:", error)
    setHasError(true)
    return <FallbackScene />
  }
}

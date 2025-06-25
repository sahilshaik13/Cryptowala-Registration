"use client"

import dynamic from "next/dynamic"
import { Suspense, useState, useEffect } from "react"

// Dynamically import the 3D scene with no SSR
const Scene3D = dynamic(() => import("./scene-3d"), {
  ssr: false,
  loading: () => <CryptoFallback />,
})

function CryptoFallback() {
  return (
    <div className="fixed inset-0 w-full h-full bg-gradient-to-br from-gray-900 via-black to-gray-800">
      {/* Static Bitcoin-like background */}
      <div className="absolute inset-0 flex items-center justify-center opacity-20">
        <div className="w-96 h-96 rounded-full bg-gradient-to-br from-yellow-400 to-amber-600 animate-pulse"></div>
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-8xl text-yellow-400 opacity-30 animate-bounce">₿</div>
      </div>
      {/* Loading indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
        <div className="flex items-center gap-2 text-yellow-400">
          <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
          <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
          <span className="ml-2 text-sm font-medium">Loading 3D Environment</span>
        </div>
      </div>
    </div>
  )
}

export function CryptoBackground() {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  if (!isClient) {
    return <CryptoFallback />
  }

  return (
    <div className="fixed inset-0 w-full h-full">
      <Suspense fallback={<CryptoFallback />}>
        <Scene3D />
      </Suspense>
    </div>
  )
}

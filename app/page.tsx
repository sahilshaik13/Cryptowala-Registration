"use client"

import { RegistrationForm } from "@/components/registration-form"
import { CookieConsent } from "@/components/cookie-consent"
import { CryptoBackground } from "@/components/crypto-background"

export default function HomePage() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-gray-900 via-black to-gray-800">
      {/* 3D Bitcoin Background */}
      <CryptoBackground />

      {/* Overlay gradient for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-br from-black/20 via-transparent to-black/40 pointer-events-none" />

      {/* Main Content */}
      <div className="relative z-10 container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-yellow-400 via-yellow-500 to-amber-500 bg-clip-text text-transparent mb-4 drop-shadow-2xl">
            Crypto Registration Portal
          </h1>
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <p className="text-lg md:text-xl text-gray-300 font-medium">Secure • Verified • Blockchain Ready</p>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          </div>
          <p className="text-base md:text-lg text-gray-400 max-w-2xl mx-auto leading-relaxed">
            Complete your registration with AI-powered face lock verification for enhanced security
          </p>
        </div>

        <RegistrationForm />
        <CookieConsent />
      </div>

      {/* Crypto particles effect */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="crypto-particles"></div>
      </div>
    </div>
  )
}

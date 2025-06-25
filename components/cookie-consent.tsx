"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Cookie, X, Shield, Zap } from "lucide-react"

export function CookieConsent() {
  const [showConsent, setShowConsent] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem("cookieConsent")
    if (!consent) {
      setShowConsent(true)
    }
  }, [])

  const acceptCookies = () => {
    localStorage.setItem("cookieConsent", "accepted")
    document.cookie = "cookieConsent=accepted;path=/;max-age=31536000;SameSite=Lax"
    setShowConsent(false)
  }

  const declineCookies = () => {
    localStorage.setItem("cookieConsent", "declined")
    setShowConsent(false)
  }

  if (!showConsent) return null

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 max-w-md mx-auto">
      <Card className="shadow-2xl bg-gradient-to-br from-gray-900/95 via-gray-800/95 to-black/95 border-2 border-yellow-500/50 backdrop-blur-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-lg">
                <Cookie className="h-5 w-5 text-black" />
              </div>
              <div>
                <CardTitle className="text-lg text-white font-bold">Cookie Consent</CardTitle>
                <div className="flex items-center gap-1 mt-1">
                  <Shield className="h-3 w-3 text-green-400" />
                  <span className="text-xs text-green-400 font-medium">Secure & Encrypted</span>
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={declineCookies}
              className="h-8 w-8 p-0 text-gray-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <CardDescription className="text-sm text-gray-300 leading-relaxed">
            We use encrypted cookies to save your registration progress and enhance your experience. Your uploaded
            documents are temporarily stored in your browser cache for AI verification purposes.
          </CardDescription>
          <div className="flex gap-3">
            <Button
              onClick={acceptCookies}
              className="flex-1 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 text-black font-bold transition-all duration-200 hover:scale-105"
            >
              <Zap className="h-4 w-4 mr-2" />
              Accept
            </Button>
            <Button
              onClick={declineCookies}
              variant="outline"
              className="flex-1 bg-gray-800 border-gray-600 text-white hover:bg-gray-700 hover:border-gray-500"
            >
              Decline
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

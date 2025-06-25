"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  CheckCircle,
  Shield,
  ExternalLink,
  Eye,
  EyeOff,
  AlertTriangle,
  Users,
  Lock,
  Zap,
  Crown,
  RefreshCw,
} from "lucide-react"

type FormData = {
  fullName: string
  dateOfBirth: string
  gender: string
  email: string
  mobileNumber: string
  idType: string
  idImage: File | null
}

interface SuccessStepProps {
  formData: FormData
  registrationId: string
  onComplete: () => void
}

export function SuccessStep({ formData, registrationId, onComplete }: SuccessStepProps) {
  const [showLink, setShowLink] = useState(false)
  const [linkRevealed, setLinkRevealed] = useState(false)
  const [showJoinConfirmDialog, setShowJoinConfirmDialog] = useState(false)
  const [showRefreshDialog, setShowRefreshDialog] = useState(false)
  const [allowRefresh, setAllowRefresh] = useState(false)
  const linkRef = useRef<HTMLDivElement>(null)

  // Gender-specific links
  const getGenderLink = (gender: string) => {
    const baseUrl = "https://t.me/+"
    const maleGroupCode = "CryptoMaleGroup2024_" + registrationId.slice(-8)
    const femaleGroupCode = "CryptoFemaleGroup2024_" + registrationId.slice(-8)

    if (gender.toLowerCase() === "male") {
      return baseUrl + maleGroupCode
    } else if (gender.toLowerCase() === "female") {
      return baseUrl + femaleGroupCode
    } else {
      return baseUrl + "CryptoGeneralGroup2024_" + registrationId.slice(-8)
    }
  }

  const groupLink = getGenderLink(formData.gender)

  // Handle refresh prevention on success page
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!allowRefresh) {
        e.preventDefault()
        e.returnValue = "Are you sure you want to refresh? Your registration is complete."

        // Show our custom dialog instead of browser default
        setTimeout(() => {
          setShowRefreshDialog(true)
        }, 100)

        return "Are you sure you want to refresh? Your registration is complete."
      }
    }

    // Handle keyboard shortcuts for refresh
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!allowRefresh) {
        // Prevent F5, Ctrl+R, Ctrl+Shift+R
        if (e.key === "F5" || (e.ctrlKey && e.key === "r") || (e.ctrlKey && e.shiftKey && e.key === "R")) {
          e.preventDefault()
          setShowRefreshDialog(true)
          return false
        }
      }
    }

    window.addEventListener("beforeunload", handleBeforeUnload)
    document.addEventListener("keydown", handleKeyDown)

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [allowRefresh])

  // Prevent copy/paste/selection on link
  useEffect(() => {
    const preventCopy = (e: Event) => {
      e.preventDefault()
      return false
    }

    const preventSelection = (e: Event) => {
      e.preventDefault()
      return false
    }

    const preventRightClick = (e: MouseEvent) => {
      e.preventDefault()
      return false
    }

    if (linkRef.current && linkRevealed) {
      const linkElement = linkRef.current

      linkElement.addEventListener("copy", preventCopy)
      linkElement.addEventListener("cut", preventCopy)
      linkElement.addEventListener("paste", preventCopy)
      linkElement.addEventListener("selectstart", preventSelection)
      linkElement.addEventListener("mousedown", preventSelection)
      linkElement.addEventListener("contextmenu", preventRightClick)

      const preventKeyboard = (e: KeyboardEvent) => {
        if (
          (e.ctrlKey && (e.key === "c" || e.key === "a" || e.key === "x" || e.key === "v")) ||
          (e.ctrlKey && e.shiftKey && e.key === "I") ||
          e.key === "F12"
        ) {
          e.preventDefault()
          return false
        }
      }

      document.addEventListener("keydown", preventKeyboard)

      return () => {
        linkElement.removeEventListener("copy", preventCopy)
        linkElement.removeEventListener("cut", preventCopy)
        linkElement.removeEventListener("paste", preventCopy)
        linkElement.removeEventListener("selectstart", preventSelection)
        linkElement.removeEventListener("mousedown", preventSelection)
        linkElement.removeEventListener("contextmenu", preventRightClick)
        document.removeEventListener("keydown", preventKeyboard)
      }
    }
  }, [linkRevealed])

  // Check if user returns to page (for external link clicks)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && linkRevealed && !showRefreshDialog) {
        setTimeout(() => {
          setShowJoinConfirmDialog(true)
        }, 1000)
      }
    }

    const handleFocus = () => {
      if (linkRevealed && !showRefreshDialog) {
        setTimeout(() => {
          setShowJoinConfirmDialog(true)
        }, 1000)
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    window.addEventListener("focus", handleFocus)

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      window.removeEventListener("focus", handleFocus)
    }
  }, [linkRevealed, showRefreshDialog])

  const handleRevealLink = () => {
    setLinkRevealed(true)
    setShowLink(true)
  }

  const handleJoinGroup = () => {
    window.open(groupLink, "_blank", "noopener,noreferrer")
  }

  // Handle refresh dialog responses
  const handleRefreshCancel = () => {
    setShowRefreshDialog(false)
    // Ask if they joined the group
    setTimeout(() => {
      setShowJoinConfirmDialog(true)
    }, 500)
  }

  const handleRefreshConfirm = () => {
    setShowRefreshDialog(false)
    setAllowRefresh(true)
    // Allow refresh and redirect to registration
    setTimeout(() => {
      window.location.href = "/"
    }, 100)
  }

  // Handle group join confirmation
  const handleJoinedGroup = () => {
    setShowJoinConfirmDialog(false)
    setAllowRefresh(true)
    onComplete()
    // Clear all data and refresh
    setTimeout(() => {
      window.location.reload()
    }, 500)
  }

  const handleNotJoinedGroup = () => {
    setShowJoinConfirmDialog(false)
    // Stay on the page, don't allow refresh
  }

  const getGenderEmoji = (gender: string) => {
    if (gender.toLowerCase() === "male") return "👨"
    if (gender.toLowerCase() === "female") return "👩"
    return "👤"
  }

  const getGenderColor = (gender: string) => {
    if (gender.toLowerCase() === "male") return "from-blue-500 to-cyan-500"
    if (gender.toLowerCase() === "female") return "from-pink-500 to-rose-500"
    return "from-purple-500 to-indigo-500"
  }

  return (
    <>
      <div className="space-y-6">
        {/* Success Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="relative">
              <div className="w-20 h-20 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                <CheckCircle className="h-12 w-12 text-white" />
              </div>
              <div className="absolute -top-2 -right-2">
                <Crown className="h-8 w-8 text-yellow-400 animate-bounce" />
              </div>
            </div>
          </div>

          <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-green-400 to-emerald-500 bg-clip-text text-transparent">
            Registration Successful!
          </h2>

          <p className="text-gray-300 text-lg">
            Welcome to the crypto community, <span className="text-yellow-400 font-bold">{formData.fullName}</span>!
          </p>
        </div>

        {/* Registration Details */}
        <Card className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-green-500/30 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-400">
              <Shield className="h-5 w-5" />
              Verification Complete
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-400">Registration ID:</span>
                <p className="font-mono text-green-400">{registrationId.slice(-12)}</p>
              </div>
              <div>
                <span className="text-gray-400">Gender Group:</span>
                <p className="font-semibold text-white capitalize">
                  {getGenderEmoji(formData.gender)} {formData.gender}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Refresh Protection Notice */}
        <Alert className="bg-blue-900/50 border-blue-500/50">
          <Shield className="h-4 w-4" />
          <AlertDescription className="text-blue-200">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
              <span className="font-medium">
                Page refresh protection is active. Complete the group joining process to continue.
              </span>
            </div>
          </AlertDescription>
        </Alert>

        {/* Exclusive Access Section */}
        <Card
          className={`bg-gradient-to-br ${getGenderColor(formData.gender)}/10 border-2 border-dashed border-yellow-400/50 backdrop-blur-sm`}
        >
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <Users className="h-12 w-12 text-yellow-400" />
              </div>

              <h3 className="text-xl font-bold text-white">
                🎉 Exclusive {formData.gender.charAt(0).toUpperCase() + formData.gender.slice(1)} Group Access
              </h3>

              <p className="text-gray-300">
                You've been granted access to our exclusive crypto community group for verified {formData.gender}{" "}
                members.
              </p>

              {!showLink ? (
                <Button
                  onClick={handleRevealLink}
                  className={`bg-gradient-to-r ${getGenderColor(formData.gender)} hover:scale-105 text-white font-bold px-8 py-3 rounded-lg shadow-lg transform transition-all duration-200`}
                >
                  <Eye className="h-5 w-5 mr-2" />
                  Reveal Group Link
                </Button>
              ) : (
                <div className="space-y-4">
                  {/* Security Warning */}
                  <Alert className="bg-red-900/50 border-red-500/50">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription className="text-red-200 font-medium">
                      🚨 SECURITY NOTICE: This link is personal and cannot be shared, copied, or forwarded to others.
                    </AlertDescription>
                  </Alert>

                  {/* Protected Link */}
                  <div className="relative">
                    <div
                      ref={linkRef}
                      className="bg-gray-900/80 border-2 border-yellow-400/50 rounded-lg p-4 select-none"
                      style={{
                        userSelect: "none",
                        WebkitUserSelect: "none",
                        MozUserSelect: "none",
                        msUserSelect: "none",
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <Lock className="h-5 w-5 text-yellow-400 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-gray-400 mb-1">Your Exclusive Group Link:</p>
                          <p className="font-mono text-sm text-yellow-400 break-all bg-black/30 p-2 rounded border">
                            {groupLink}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Overlay to prevent interaction */}
                    <div className="absolute inset-0 pointer-events-none bg-transparent" />
                  </div>

                  {/* Join Button */}
                  <Button
                    onClick={handleJoinGroup}
                    className={`w-full bg-gradient-to-r ${getGenderColor(formData.gender)} hover:scale-105 text-white font-bold py-4 rounded-lg shadow-lg transform transition-all duration-200`}
                  >
                    <ExternalLink className="h-5 w-5 mr-2" />
                    Join {formData.gender.charAt(0).toUpperCase() + formData.gender.slice(1)} Crypto Group
                    <Zap className="h-4 w-4 ml-2 animate-pulse" />
                  </Button>

                  {/* Additional Warnings */}
                  <div className="space-y-2 text-xs text-gray-400">
                    <p className="flex items-center gap-2">
                      <EyeOff className="h-3 w-3" />
                      Link copying and sharing is disabled for security
                    </p>
                    <p className="flex items-center gap-2">
                      <Shield className="h-3 w-3" />
                      This link is tied to your verified identity
                    </p>
                    <p className="flex items-center gap-2">
                      <AlertTriangle className="h-3 w-3" />
                      Unauthorized sharing may result in account suspension
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Refresh Confirmation Dialog */}
      {showRefreshDialog && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md bg-gradient-to-br from-gray-900/95 to-black/95 border-2 border-yellow-500/50">
            <CardHeader>
              <CardTitle className="text-center text-xl text-white flex items-center justify-center gap-2">
                <RefreshCw className="h-6 w-6 text-yellow-400" />
                Refresh Page?
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-center text-gray-300">
                Your registration is complete! Do you want to refresh and start a new registration?
              </p>

              <div className="flex gap-3">
                <Button
                  onClick={handleRefreshConfirm}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Yes, Refresh
                </Button>

                <Button
                  onClick={handleRefreshCancel}
                  variant="outline"
                  className="flex-1 bg-gray-800 border-gray-600 text-white hover:bg-gray-700"
                >
                  Cancel
                </Button>
              </div>

              <p className="text-xs text-center text-gray-500">Canceling will ask if you've joined the group first</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Group Join Confirmation Dialog */}
      {showJoinConfirmDialog && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md bg-gradient-to-br from-gray-900/95 to-black/95 border-2 border-yellow-500/50">
            <CardHeader>
              <CardTitle className="text-center text-xl text-white flex items-center justify-center gap-2">
                <Users className="h-6 w-6 text-yellow-400" />
                Group Join Confirmation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-center text-gray-300">Have you successfully joined the crypto group?</p>

              <div className="flex gap-3">
                <Button
                  onClick={handleJoinedGroup}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Yes, I Joined
                </Button>

                <Button
                  onClick={handleNotJoinedGroup}
                  variant="outline"
                  className="flex-1 bg-gray-800 border-gray-600 text-white hover:bg-gray-700"
                >
                  Not Yet
                </Button>
              </div>

              <p className="text-xs text-center text-gray-500">
                Clicking "Yes, I Joined" will allow page refresh and clear all data
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}

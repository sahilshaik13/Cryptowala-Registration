"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Shield, RefreshCw, AlertTriangle } from "lucide-react"
import { PersonalDetailsStep } from "./personal-details-step"
import { DocumentUploadStep } from "./document-upload-step" // Import DocumentUploadStep
import { SuccessStep } from "./success-step"
import { VerificationStep } from "./verification-step" // Import VerificationStep

type FormData = {
  fullName: string
  dateOfBirth: string
  gender: string
  email: string
  mobileNumber: string
  idType: string
  idImage: File | null
}

type AIExtractedData = {
  extractedName: string
  extractedGender: string
  extractedDOB: string
  extractedIdNumber: string
  faceDescription: string
  faceMetrics: {
    eyeDistance: string
    noseShape: string
    faceShape: string
    distinctiveFeatures: string
    eyeColor: string
    skinTone: string
    facialSymmetry: string
    jawlineDefinition: string
  }
  biometricMarkers: {
    eyebrowShape: string
    lipShape: string
    cheekboneProminence: string
    foreheadSize: string
    chinShape: string
    earVisibility: string
    facialLines: string
    photoQuality: string
  }
  authenticityMarkers: {
    pixelConsistency: string
    lightingConsistency: string
    edgeSharpness: string
    compressionArtifacts: string
    backgroundConsistency: string
    shadowConsistency: string
    colorGradients: string
    microExpressions: string
  }
  documentIntegrity: {
    photoAlignment: string
    photoSize: string
    photoClarity: string
    documentWear: string
    printQuality: string
    securityFeatures: string
  }
  riskAssessment: {
    deepfakeRisk: string
    photoSwapRisk: string
    digitalManipulationRisk: string
    overallAuthenticityScore: number
  }
  confidence: number
  // Mobile Face Lock Properties
  faceEncoding: number[]
  livenessScore: number
  faceGeometry: {
    eyeDistance: number
    faceRatio: number
    noseToMouth: number
    faceWidth: number
    faceHeight: number
  }
  faceQuality: {
    clarity: number
    lighting: number
    angle: number
    qualityScore: number
  }
}

interface DocumentUploadStepProps {
  formData: FormData
  isVerifying: boolean
  verificationError: string
  onDocumentUpload: (file: File, idType: string) => void
  onBack: () => void
}

export function RegistrationForm() {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    dateOfBirth: "",
    gender: "",
    email: "",
    mobileNumber: "",
    idType: "",
    idImage: null,
  })
  const [aiExtractedData, setAiExtractedData] = useState<AIExtractedData | null>(null)
  const [isVerifying, setIsVerifying] = useState(false)
  const [verificationError, setVerificationError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [registrationId, setRegistrationId] = useState("")
  const [duplicateError, setDuplicateError] = useState("")
  const [showRefreshWarning, setShowRefreshWarning] = useState(false)

  // Prevent page refresh and back navigation (only for steps 1-3, not success page)
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // Only prevent refresh for registration steps, not success page
      if (currentStep > 1 && currentStep < 4) {
        e.preventDefault()
        e.returnValue = "Your registration progress will be lost. Are you sure you want to leave?"
        setShowRefreshWarning(true)
        return "Your registration progress will be lost. Are you sure you want to leave?"
      }
    }

    const handlePopState = (e: PopStateEvent) => {
      // Only prevent back navigation for registration steps, not success page
      if (currentStep > 1 && currentStep < 4) {
        e.preventDefault()
        setShowRefreshWarning(true)
        // Push the current state back to prevent navigation
        window.history.pushState(null, "", window.location.href)
      }
    }

    // Only add protection for registration steps
    if (currentStep > 1 && currentStep < 4) {
      window.history.pushState(null, "", window.location.href)
      window.addEventListener("popstate", handlePopState)
    }

    window.addEventListener("beforeunload", handleBeforeUnload)

    return () => {
      window.removeEventListener("popstate", handlePopState)
      window.removeEventListener("beforeunload", handleBeforeUnload)
    }
  }, [currentStep])

  // Enhanced form persistence
  useEffect(() => {
    const savedData = getCookie("registrationFormData")
    const savedStep = getCookie("registrationStep")
    const savedAIData = getCookie("aiExtractedData")

    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData)
        setFormData((prev) => ({ ...prev, ...parsedData }))
      } catch (error) {
        console.error("Error parsing saved form data:", error)
      }
    }

    if (savedStep) {
      const step = Number.parseInt(savedStep)
      if (step > 1 && step <= 4) {
        setCurrentStep(step)
      }
    }

    if (savedAIData) {
      try {
        const parsedAIData = JSON.parse(savedAIData)
        setAiExtractedData(parsedAIData)
      } catch (error) {
        console.error("Error parsing saved AI data:", error)
      }
    }
  }, [])

  // Save form data and step to cookies (but not for success page)
  useEffect(() => {
    if (getCookie("cookieConsent") === "accepted" && currentStep < 4) {
      setCookie("registrationFormData", JSON.stringify(formData), 7)
      setCookie("registrationStep", currentStep.toString(), 7)
      if (aiExtractedData) {
        setCookie("aiExtractedData", JSON.stringify(aiExtractedData), 7)
      }
    }
  }, [formData, currentStep, aiExtractedData])

  const updateFormData = useCallback((updates: Partial<FormData>) => {
    setFormData((prev) => ({ ...prev, ...updates }))
  }, [])

  const nextStep = useCallback(() => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1)
    }
  }, [currentStep])

  const prevStep = useCallback(() => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }, [currentStep])

  const handleDocumentUpload = async (file: File, idType: string) => {
    setIsVerifying(true)
    setVerificationError("")
    setDuplicateError("")

    try {
      // Store image in browser cache
      const reader = new FileReader()
      reader.onload = () => {
        if (getCookie("cookieConsent") === "accepted") {
          setCookie("uploadedIdImage", reader.result as string, 1)
        }
      }
      reader.readAsDataURL(file)

      updateFormData({ idImage: file, idType })

      // Call AI verification API
      const formDataForAI = new FormData()
      formDataForAI.append("image", file)
      formDataForAI.append("idType", idType)
      formDataForAI.append("userGender", formData.gender)

      const response = await fetch("/api/verify-document", {
        method: "POST",
        body: formDataForAI,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Verification failed")
      }

      setAiExtractedData(result.extractedData)

      // Check for gender mismatch
      if (result.extractedData.extractedGender.toLowerCase() !== formData.gender.toLowerCase()) {
        setVerificationError("Gender mismatch detected. Please verify your information.")
        return
      }

      nextStep()
    } catch (error) {
      setVerificationError(error instanceof Error ? error.message : "Verification failed")
    } finally {
      setIsVerifying(false)
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setDuplicateError("")

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userInputData: formData,
          aiExtractedData: aiExtractedData,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        if (response.status === 409) {
          // Duplicate user detected
          setDuplicateError(result.error)
          return
        }
        throw new Error(result.error || "Registration failed")
      }

      setRegistrationId(result.registrationId)
      nextStep() // Go to success step
    } catch (error) {
      alert(error instanceof Error ? error.message : "Registration failed")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleComplete = () => {
    // Clear all saved data
    deleteCookie("registrationFormData")
    deleteCookie("registrationStep")
    deleteCookie("aiExtractedData")
    deleteCookie("uploadedIdImage")
  }

  const handleRetryRegistration = () => {
    setDuplicateError("")
    setCurrentStep(1)
    setFormData({
      fullName: "",
      dateOfBirth: "",
      gender: "",
      email: "",
      mobileNumber: "",
      idType: "",
      idImage: null,
    })
    setAiExtractedData(null)
    // Clear saved data
    deleteCookie("registrationFormData")
    deleteCookie("registrationStep")
    deleteCookie("aiExtractedData")
    deleteCookie("uploadedIdImage")
  }

  const progress = (currentStep / 4) * 100

  return (
    <div className="max-w-2xl mx-auto">
      {/* Refresh Warning (only for registration steps) */}
      {showRefreshWarning && currentStep < 4 && (
        <Alert className="mb-4 bg-red-900/50 border-red-500/50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-red-200 font-medium">
            ⚠️ Page refresh detected! Your progress is automatically saved. Please continue with your registration.
          </AlertDescription>
        </Alert>
      )}

      {/* Duplicate User Warning */}
      {duplicateError && (
        <Alert className="mb-4 bg-orange-900/50 border-orange-500/50">
          <Shield className="h-4 w-4" />
          <AlertDescription className="text-orange-200">
            <div className="space-y-2">
              <p className="font-medium">🚫 Duplicate Registration Detected:</p>
              <p>{duplicateError}</p>
              <button
                onClick={handleRetryRegistration}
                className="flex items-center gap-2 mt-2 text-orange-300 hover:text-orange-100 underline"
              >
                <RefreshCw className="h-3 w-3" />
                Start New Registration
              </button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      <Card className="shadow-2xl bg-gradient-to-br from-gray-900/95 via-gray-800/95 to-black/95 border-2 border-yellow-500/30 backdrop-blur-sm">
        {currentStep < 4 && (
          <CardHeader className="border-b border-yellow-500/20">
            <div className="flex items-center justify-between mb-4">
              <CardTitle className="text-2xl md:text-3xl bg-gradient-to-r from-yellow-400 to-amber-500 bg-clip-text text-transparent font-bold">
                Registration Process
              </CardTitle>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-sm text-gray-300 font-medium">Step {currentStep} of 4</span>
              </div>
            </div>
            <div className="relative">
              <Progress value={progress} className="w-full h-3 bg-gray-700" />
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full opacity-20 animate-pulse"></div>
            </div>

            {/* Anti-refresh notice (only for registration steps) */}
            <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
              <Shield className="h-3 w-3" />
              <span>Progress auto-saved • Refresh protection active</span>
            </div>
          </CardHeader>
        )}

        <CardContent className="space-y-6 p-6 md:p-8">
          {currentStep === 1 && (
            <PersonalDetailsStep formData={formData} updateFormData={updateFormData} onNext={nextStep} />
          )}

          {currentStep === 2 && (
            <DocumentUploadStep
              formData={formData}
              isVerifying={isVerifying}
              verificationError={verificationError}
              onDocumentUpload={handleDocumentUpload}
              onBack={prevStep}
            />
          )}

          {currentStep === 3 && (
            <VerificationStep
              formData={formData}
              aiExtractedData={aiExtractedData}
              isSubmitting={isSubmitting}
              onSubmit={handleSubmit}
              onBack={prevStep}
              duplicateError={duplicateError}
            />
          )}

          {currentStep === 4 && (
            <SuccessStep formData={formData} registrationId={registrationId} onComplete={handleComplete} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// Cookie utility functions
function setCookie(name: string, value: string, days: number) {
  const expires = new Date()
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000)
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`
}

function getCookie(name: string): string | null {
  const nameEQ = name + "="
  const ca = document.cookie.split(";")
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i]
    while (c.charAt(0) === " ") c = c.substring(1, c.length)
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length)
  }
  return null
}

function deleteCookie(name: string) {
  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`
}


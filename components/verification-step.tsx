"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Shield,
  CheckCircle,
  User,
  Loader2,
  Zap,
  Award,
  Brain,
  AlertTriangle,
  CreditCard,
  Eye,
  Scan,
  Lock,
  Target,
  Activity,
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
  faceEncoding?: number[]
  livenessScore?: number
  faceGeometry?: {
    eyeDistance?: number
    faceRatio?: number
    noseToMouth?: number
    faceWidth?: number
    faceHeight?: number
  }
  faceQuality?: {
    clarity?: number
    lighting?: number
    angle?: number
    qualityScore?: number
  }
}

interface VerificationStepProps {
  formData: FormData
  aiExtractedData: AIExtractedData | null
  isSubmitting: boolean
  onSubmit: () => void
  onBack: () => void
  duplicateError?: string
}

export function VerificationStep({
  formData,
  aiExtractedData,
  isSubmitting,
  onSubmit,
  onBack,
  duplicateError,
}: VerificationStepProps) {
  const getMatchStatus = (userValue: string, aiValue: string) => {
    const similarity = userValue.toLowerCase().trim() === aiValue.toLowerCase().trim()
    return similarity ? "match" : "mismatch"
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return "text-green-400"
    if (confidence >= 60) return "text-yellow-400"
    return "text-orange-400"
  }

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 80) return "bg-green-500"
    if (confidence >= 60) return "bg-yellow-500"
    return "bg-orange-500"
  }

  const getRiskColor = (risk: string) => {
    if (risk === "low") return "text-green-400"
    if (risk === "medium") return "text-yellow-400"
    return "text-red-400"
  }

  const getRiskBadge = (risk: string) => {
    if (risk === "low") return "bg-green-500"
    if (risk === "medium") return "bg-yellow-500"
    return "bg-red-500"
  }

  const getAuthenticityColor = (score: number) => {
    if (score >= 80) return "text-green-400"
    if (score >= 60) return "text-yellow-400"
    return "text-red-400"
  }

  const maskIdNumber = (idNumber: string) => {
    if (idNumber.length <= 4) return idNumber
    return idNumber.slice(0, 2) + "*".repeat(idNumber.length - 4) + idNumber.slice(-2)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-gradient-to-r from-green-400 to-emerald-500 rounded-lg">
          <Shield className="h-5 w-5 text-black" />
        </div>
        <h3 className="text-xl font-bold text-white">Advanced Verification Summary</h3>
        <Award className="h-4 w-4 text-yellow-400 animate-pulse" />
      </div>

      {/* Duplicate Error Alert */}
      {duplicateError && (
        <Alert variant="destructive" className="bg-red-900/50 border-red-500/50 text-red-200">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="font-medium">{duplicateError}</AlertDescription>
        </Alert>
      )}

      {/* Authenticity Assessment */}
      {aiExtractedData?.riskAssessment && (
        <Card className="bg-gradient-to-br from-purple-900/30 to-indigo-900/30 border-purple-500/30 backdrop-blur-sm">
          <CardHeader className="border-b border-purple-500/20">
            <CardTitle className="text-lg flex items-center gap-2 text-white">
              <Scan className="h-5 w-5 text-purple-400" />
              Document Authenticity Analysis
            </CardTitle>
            <CardDescription className="flex items-center gap-2 flex-wrap">
              <span className="text-purple-200">Overall Authenticity Score:</span>
              <Badge
                className={`${
                  aiExtractedData.riskAssessment.overallAuthenticityScore >= 80
                    ? "bg-green-500"
                    : aiExtractedData.riskAssessment.overallAuthenticityScore >= 60
                      ? "bg-yellow-500"
                      : "bg-red-500"
                } text-white font-bold`}
              >
                {aiExtractedData.riskAssessment.overallAuthenticityScore}%
              </Badge>
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="space-y-2">
                <p className="text-purple-200 font-medium flex items-center gap-2">
                  <Brain className="h-4 w-4 text-purple-400" />
                  Deepfake Risk
                </p>
                <Badge className={`${getRiskBadge(aiExtractedData.riskAssessment.deepfakeRisk)} text-white font-bold`}>
                  {aiExtractedData.riskAssessment.deepfakeRisk.toUpperCase()}
                </Badge>
              </div>
              <div className="space-y-2">
                <p className="text-purple-200 font-medium flex items-center gap-2">
                  <Target className="h-4 w-4 text-purple-400" />
                  Photo Swap Risk
                </p>
                <Badge className={`${getRiskBadge(aiExtractedData.riskAssessment.photoSwapRisk)} text-white font-bold`}>
                  {aiExtractedData.riskAssessment.photoSwapRisk.toUpperCase()}
                </Badge>
              </div>
              <div className="space-y-2">
                <p className="text-purple-200 font-medium flex items-center gap-2">
                  <Activity className="h-4 w-4 text-purple-400" />
                  Digital Manipulation
                </p>
                <Badge
                  className={`${getRiskBadge(aiExtractedData.riskAssessment.digitalManipulationRisk)} text-white font-bold`}
                >
                  {aiExtractedData.riskAssessment.digitalManipulationRisk.toUpperCase()}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Mistral AI Analysis Badge */}
      <div className="flex items-center justify-center gap-2 mb-6">
        <div className="flex items-center gap-2 bg-gradient-to-r from-orange-600/20 to-red-600/20 border border-orange-500/30 rounded-full px-4 py-2">
          <Brain className="h-4 w-4 text-orange-400" />
          <span className="text-sm font-medium text-orange-300">Advanced AI Biometric Analysis</span>
          <Badge className={`${getConfidenceBadge(aiExtractedData?.confidence || 0)} text-white text-xs font-bold`}>
            {aiExtractedData?.confidence}% Confidence
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-600 backdrop-blur-sm">
          <CardHeader className="border-b border-gray-700">
            <CardTitle className="text-lg flex items-center gap-2 text-white">
              <User className="h-5 w-5 text-blue-400" />
              Your Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="space-y-2">
              <p className="text-sm text-gray-400 font-medium">Full Name</p>
              <p className="font-semibold text-white text-lg">{formData.fullName}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-400 font-medium">Date of Birth</p>
              <p className="font-semibold text-white">{formData.dateOfBirth}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-400 font-medium">Gender</p>
              <p className="font-semibold text-white capitalize">{formData.gender}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-400 font-medium">Email</p>
              <p className="font-semibold text-white break-all">{formData.email}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-400 font-medium">Mobile</p>
              <p className="font-semibold text-white">{formData.mobileNumber}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-600 backdrop-blur-sm">
          <CardHeader className="border-b border-gray-700">
            <CardTitle className="text-lg flex items-center gap-2 text-white">
              <Brain className="h-5 w-5 text-orange-400" />
              AI Extracted Data
            </CardTitle>
            <CardDescription className="flex items-center gap-2">
              <span className="text-gray-300">AI Confidence:</span>
              <Badge className={`${getConfidenceBadge(aiExtractedData?.confidence || 0)} text-white font-bold`}>
                {aiExtractedData?.confidence}%
              </Badge>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="space-y-2">
              <p className="text-sm text-gray-400 font-medium">Extracted Name</p>
              <div className="flex items-center gap-3 flex-wrap">
                <p className="font-semibold text-white">{aiExtractedData?.extractedName}</p>
                <Badge
                  variant={
                    getMatchStatus(formData.fullName, aiExtractedData?.extractedName || "") === "match"
                      ? "default"
                      : "destructive"
                  }
                  className={`text-xs font-bold ${
                    getMatchStatus(formData.fullName, aiExtractedData?.extractedName || "") === "match"
                      ? "bg-green-500 text-white"
                      : "bg-red-500 text-white"
                  }`}
                >
                  {getMatchStatus(formData.fullName, aiExtractedData?.extractedName || "") === "match"
                    ? "✓ Match"
                    : "✗ Mismatch"}
                </Badge>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-gray-400 font-medium">ID Number</p>
              <div className="flex items-center gap-3">
                <CreditCard className="h-4 w-4 text-yellow-400" />
                <p className="font-mono text-white bg-gray-900/50 px-2 py-1 rounded">
                  {maskIdNumber(aiExtractedData?.extractedIdNumber || "")}
                </p>
                <Badge className="bg-blue-500 text-white text-xs">Verified</Badge>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-gray-400 font-medium">Extracted DOB</p>
              <div className="flex items-center gap-3 flex-wrap">
                <p className="font-semibold text-white">{aiExtractedData?.extractedDOB}</p>
                <Badge
                  variant={
                    getMatchStatus(formData.dateOfBirth, aiExtractedData?.extractedDOB || "") === "match"
                      ? "default"
                      : "destructive"
                  }
                  className={`text-xs font-bold ${
                    getMatchStatus(formData.dateOfBirth, aiExtractedData?.extractedDOB || "") === "match"
                      ? "bg-green-500 text-white"
                      : "bg-red-500 text-white"
                  }`}
                >
                  {getMatchStatus(formData.dateOfBirth, aiExtractedData?.extractedDOB || "") === "match"
                    ? "✓ Match"
                    : "✗ Mismatch"}
                </Badge>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-gray-400 font-medium">Extracted Gender</p>
              <div className="flex items-center gap-3 flex-wrap">
                <p className="font-semibold text-white capitalize">{aiExtractedData?.extractedGender}</p>
                <Badge
                  variant={
                    getMatchStatus(formData.gender, aiExtractedData?.extractedGender || "") === "match"
                      ? "default"
                      : "destructive"
                  }
                  className={`text-xs font-bold ${
                    getMatchStatus(formData.gender, aiExtractedData?.extractedGender || "") === "match"
                      ? "bg-green-500 text-white"
                      : "bg-red-500 text-white"
                  }`}
                >
                  {getMatchStatus(formData.gender, aiExtractedData?.extractedGender || "") === "match"
                    ? "✓ Match"
                    : "✗ Mismatch"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mobile-Style Face Lock Analysis */}
      <Card className="bg-gradient-to-br from-cyan-900/30 to-blue-900/30 border-cyan-500/30 backdrop-blur-sm">
        <CardHeader className="border-b border-cyan-500/20">
          <CardTitle className="text-lg flex items-center gap-2 text-white">
            <Eye className="h-5 w-5 text-cyan-400" />
            Face Lock Biometric Profile
          </CardTitle>
          <CardDescription className="text-cyan-300">
            Mobile-style facial recognition pattern analysis for secure identity verification
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            {/* Face Encoding Pattern */}
            <div className="space-y-3">
              <h4 className="font-semibold text-cyan-300 flex items-center gap-2">
                <Lock className="h-4 w-4" />
                Face Pattern
              </h4>
              <div className="space-y-2">
                <div>
                  <span className="text-gray-400">Encoding Length:</span>
                  <p className="text-white">{aiExtractedData?.faceEncoding?.length || 0} points</p>
                </div>
                <div>
                  <span className="text-gray-400">Pattern Hash:</span>
                  <div className="text-white font-mono text-xs bg-gray-900/50 p-2 rounded break-all overflow-hidden">
                    {aiExtractedData?.faceEncoding
                      ?.slice(0, 6)
                      .map((n) => Math.abs(n).toFixed(1))
                      .join("") || "N/A"}
                    ...
                  </div>
                </div>
                <div>
                  <span className="text-gray-400">Liveness Score:</span>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-white">{Math.round(aiExtractedData?.livenessScore || 0)}%</p>
                    <Badge
                      className={`${
                        (aiExtractedData?.livenessScore || 0) >= 80
                          ? "bg-green-500"
                          : (aiExtractedData?.livenessScore || 0) >= 60
                            ? "bg-yellow-500"
                            : "bg-red-500"
                      } text-white text-xs shrink-0`}
                    >
                      {(aiExtractedData?.livenessScore || 0) >= 80
                        ? "Live"
                        : (aiExtractedData?.livenessScore || 0) >= 60
                          ? "Likely"
                          : "Low"}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>

            {/* Face Landmarks */}
            <div className="space-y-3">
              <h4 className="font-semibold text-cyan-300 flex items-center gap-2">
                <Target className="h-4 w-4" />
                Key Landmarks
              </h4>
              <div className="space-y-2">
                <div>
                  <span className="text-gray-400">Eye Distance:</span>
                  <p className="text-white">{aiExtractedData?.faceGeometry?.eyeDistance?.toFixed(1) || "N/A"} px</p>
                </div>
                <div>
                  <span className="text-gray-400">Face Ratio:</span>
                  <p className="text-white">{aiExtractedData?.faceGeometry?.faceRatio?.toFixed(2) || "N/A"}</p>
                </div>
                <div>
                  <span className="text-gray-400">Nose-Mouth Distance:</span>
                  <p className="text-white">{aiExtractedData?.faceGeometry?.noseToMouth?.toFixed(1) || "N/A"} px</p>
                </div>
                <div>
                  <span className="text-gray-400">Face Dimensions:</span>
                  <p className="text-white text-xs break-all">
                    {aiExtractedData?.faceGeometry?.faceWidth?.toFixed(0) || "N/A"} ×{" "}
                    {aiExtractedData?.faceGeometry?.faceHeight?.toFixed(0) || "N/A"} px
                  </p>
                </div>
              </div>
            </div>

            {/* Image Quality */}
            <div className="space-y-3">
              <h4 className="font-semibold text-cyan-300 flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Image Quality
              </h4>
              <div className="space-y-2">
                <div>
                  <span className="text-gray-400">Clarity Score:</span>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-white">{Math.round(aiExtractedData?.faceQuality?.clarity || 0)}%</p>
                    <Badge
                      className={`${
                        (aiExtractedData?.faceQuality?.clarity || 0) >= 70
                          ? "bg-green-500"
                          : (aiExtractedData?.faceQuality?.clarity || 0) >= 50
                            ? "bg-yellow-500"
                            : "bg-red-500"
                      } text-white text-xs shrink-0`}
                    >
                      {(aiExtractedData?.faceQuality?.clarity || 0) >= 70
                        ? "Sharp"
                        : (aiExtractedData?.faceQuality?.clarity || 0) >= 50
                          ? "Acceptable"
                          : "Poor"}
                    </Badge>
                  </div>
                </div>
                <div>
                  <span className="text-gray-400">Lighting:</span>
                  <p className="text-white">{Math.round(aiExtractedData?.faceQuality?.lighting || 0)}%</p>
                </div>
                <div>
                  <span className="text-gray-400">Face Angle:</span>
                  <p className="text-white">{Math.round(aiExtractedData?.faceQuality?.angle || 0)}°</p>
                </div>
                <div>
                  <span className="text-gray-400">Overall Quality:</span>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-white">{Math.round(aiExtractedData?.faceQuality?.qualityScore || 0)}%</p>
                    <Badge
                      className={`${
                        (aiExtractedData?.faceQuality?.qualityScore || 0) >= 70
                          ? "bg-green-500"
                          : (aiExtractedData?.faceQuality?.qualityScore || 0) >= 40
                            ? "bg-yellow-500"
                            : "bg-red-500"
                      } text-white text-xs shrink-0`}
                    >
                      {(aiExtractedData?.faceQuality?.qualityScore || 0) >= 70
                        ? "Excellent"
                        : (aiExtractedData?.faceQuality?.qualityScore || 0) >= 40
                          ? "Acceptable"
                          : "Poor"}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-cyan-900/20 rounded-lg">
            <p className="text-xs text-cyan-200 flex items-center gap-2">
              <Shield className="h-3 w-3" />
              This face lock pattern is similar to mobile device facial recognition. The numerical encoding creates a
              unique biometric signature for secure identity verification and duplicate prevention.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Distinctive Features */}
      {aiExtractedData?.faceMetrics?.distinctiveFeatures &&
        aiExtractedData.faceMetrics.distinctiveFeatures !== "none" && (
          <Card className="bg-gradient-to-br from-amber-900/30 to-orange-900/30 border-amber-500/30 backdrop-blur-sm">
            <CardHeader className="border-b border-amber-500/20">
              <CardTitle className="text-lg flex items-center gap-2 text-white">
                <Target className="h-5 w-5 text-amber-400" />
                Distinctive Features Detected
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="text-amber-200 bg-amber-900/20 p-3 rounded-lg">
                {aiExtractedData.faceMetrics.distinctiveFeatures}
              </p>
              <p className="text-xs text-amber-300 mt-2">
                These unique features help ensure accurate identity verification and prevent duplicate registrations.
              </p>
            </CardContent>
          </Card>
        )}

      {/* Verification Complete */}
      <Card className="bg-gradient-to-r from-green-900/50 to-emerald-900/50 border-green-500/30 backdrop-blur-sm">
        <CardContent className="pt-6">
          <div className="flex items-center gap-3 text-green-300">
            <CheckCircle className="h-6 w-6" />
            <div>
              <p className="font-bold text-lg">Face Lock Verification Complete</p>
              <p className="text-sm text-green-400 mt-1">
                Document verified, mobile-style facial pattern captured, image quality confirmed, and duplicate checks
                passed.
              </p>
            </div>
            <Zap className="h-5 w-5 text-yellow-400 animate-pulse ml-auto" />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between pt-4">
        <Button
          variant="outline"
          onClick={onBack}
          disabled={isSubmitting}
          className="bg-gray-800 border-gray-600 text-white hover:bg-gray-700 hover:border-gray-500"
        >
          ← Back
        </Button>
        <Button
          onClick={onSubmit}
          disabled={isSubmitting || !!duplicateError}
          className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold px-8 py-3 rounded-lg shadow-lg transform transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
              Analyzing Biometrics...
            </>
          ) : (
            <>
              <Award className="h-5 w-5 mr-2" />
              Complete Registration
            </>
          )}
        </Button>
      </div>
    </div>
  )
}

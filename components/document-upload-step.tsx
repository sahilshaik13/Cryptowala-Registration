"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Upload, FileText, AlertCircle, Loader2, Shield, Zap, Brain, Sparkles } from "lucide-react"

type FormData = {
  fullName: string
  dateOfBirth: string
  gender: string
  email: string
  mobileNumber: string
  idType: string
  idImage: File | null
}

interface DocumentUploadStepProps {
  formData: FormData
  isVerifying: boolean
  verificationError: string
  onDocumentUpload: (file: File, idType: string) => void
  onBack: () => void
}

export function DocumentUploadStep({
  formData,
  isVerifying,
  verificationError,
  onDocumentUpload,
  onBack,
}: DocumentUploadStepProps) {
  const [selectedIdType, setSelectedIdType] = useState(formData.idType)
  const [dragActive, setDragActive] = useState(false)

  const handleFileSelect = (file: File) => {
    if (!selectedIdType) {
      alert("Please select an ID type first")
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("File size must be less than 5MB")
      return
    }

    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file")
      return
    }

    onDocumentUpload(file, selectedIdType)
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0])
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-lg">
          <FileText className="h-5 w-5 text-black" />
        </div>
        <h3 className="text-xl font-bold text-white">Document Verification</h3>
        <Shield className="h-4 w-4 text-green-400 animate-pulse" />
      </div>

      {/* Mistral AI Badge */}
      <div className="flex items-center justify-center gap-2 mb-4">
        <div className="flex items-center gap-2 bg-gradient-to-r from-orange-600/20 to-red-600/20 border border-orange-500/30 rounded-full px-4 py-2">
          <Brain className="h-4 w-4 text-orange-400" />
          <span className="text-sm font-medium text-orange-300">Powered by Mistral AI</span>
          <Sparkles className="h-3 w-3 text-orange-400" />
        </div>
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <Label htmlFor="idType" className="text-gray-300 font-medium">
            Select ID Type *
          </Label>
          <Select value={selectedIdType} onValueChange={setSelectedIdType}>
            <SelectTrigger className="bg-gray-800/50 border-gray-600 text-white focus:border-yellow-400 focus:ring-yellow-400/20">
              <SelectValue placeholder="Choose your ID type" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-600">
              <SelectItem value="aadhar" className="text-white hover:bg-gray-700">
                🆔 Aadhaar Card
              </SelectItem>
              <SelectItem value="pan" className="text-white hover:bg-gray-700">
                💳 PAN Card
              </SelectItem>
              <SelectItem value="college" className="text-white hover:bg-gray-700">
                🎓 College ID
              </SelectItem>
              <SelectItem value="driving" className="text-white hover:bg-gray-700">
                🚗 Driving License
              </SelectItem>
              <SelectItem value="passport" className="text-white hover:bg-gray-700">
                ✈️ Passport
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <Label className="text-gray-300 font-medium">Upload ID Document *</Label>
          <div
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
              dragActive
                ? "border-yellow-400 bg-yellow-400/10 shadow-lg shadow-yellow-400/20"
                : "border-gray-600 hover:border-gray-500 bg-gray-800/30"
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            {isVerifying ? (
              <div className="flex flex-col items-center gap-4">
                <div className="relative">
                  <Loader2 className="h-12 w-12 animate-spin text-orange-400" />
                  <div className="absolute inset-0 h-12 w-12 border-2 border-orange-400/20 rounded-full animate-ping"></div>
                </div>
                <div className="space-y-2">
                  <p className="text-lg font-medium text-white">Mistral AI Analysis in Progress</p>
                  <p className="text-sm text-gray-400">AI-powered document verification...</p>
                  <div className="flex items-center justify-center gap-1">
                    <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce"></div>
                    <div
                      className="w-2 h-2 bg-red-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="relative mb-4">
                  <Upload className="h-16 w-16 text-gray-400 mx-auto" />
                  <Zap className="h-6 w-6 text-yellow-400 absolute -top-2 -right-2 animate-pulse" />
                </div>
                <p className="text-xl font-bold text-white mb-2">Drop your ID document here</p>
                <p className="text-sm text-gray-400 mb-6">or click to browse files</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                  className="hidden"
                  id="file-upload"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById("file-upload")?.click()}
                  disabled={!selectedIdType}
                  className="bg-gradient-to-r from-gray-700 to-gray-800 border-gray-600 text-white hover:from-gray-600 hover:to-gray-700 hover:border-yellow-400 transition-all duration-200"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Choose File
                </Button>
                <p className="text-xs text-gray-500 mt-4">Maximum file size: 5MB • Supported formats: JPG, PNG</p>

                {/* Tips for better results with Mistral */}
                <div className="mt-6 p-4 bg-orange-900/20 border border-orange-500/30 rounded-lg">
                  <p className="text-xs text-orange-300 font-medium mb-2">💡 Tips for better face recognition:</p>
                  <ul className="text-xs text-orange-200 space-y-1 text-left">
                    <li>• Face should be visible (even if slightly blurry)</li>
                    <li>• Avoid complete shadows or extreme darkness</li>
                    <li>• Any angle is acceptable as long as face is detectable</li>
                    <li>• Sunglasses are okay if eyes are partially visible</li>
                    <li>• System accepts lower quality images for accessibility</li>
                    <li>• Focus on face visibility rather than perfect clarity</li>
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>

        {verificationError && (
          <Alert variant="destructive" className="bg-red-900/50 border-red-500/50 text-red-200">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="font-medium">{verificationError}</AlertDescription>
          </Alert>
        )}
      </div>

      <div className="flex justify-between pt-4">
        <Button
          variant="outline"
          onClick={onBack}
          className="bg-gray-800 border-gray-600 text-white hover:bg-gray-700 hover:border-gray-500"
        >
          ← Back
        </Button>
      </div>
    </div>
  )
}

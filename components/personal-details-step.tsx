"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { User, Zap } from "lucide-react"

type FormData = {
  fullName: string
  dateOfBirth: string
  gender: string
  email: string
  mobileNumber: string
  idType: string
  idImage: File | null
}

interface PersonalDetailsStepProps {
  formData: FormData
  updateFormData: (updates: Partial<FormData>) => void
  onNext: () => void
}

export function PersonalDetailsStep({ formData, updateFormData, onNext }: PersonalDetailsStepProps) {
  const isValid =
    formData.fullName && formData.dateOfBirth && formData.gender && formData.email && formData.mobileNumber

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-lg">
          <User className="h-5 w-5 text-black" />
        </div>
        <h3 className="text-xl font-bold text-white">Personal Information</h3>
        <Zap className="h-4 w-4 text-yellow-400 animate-pulse" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <Label htmlFor="fullName" className="text-gray-300 font-medium">
            Full Name *
          </Label>
          <Input
            id="fullName"
            value={formData.fullName}
            onChange={(e) => updateFormData({ fullName: e.target.value })}
            placeholder="Enter your full name"
            className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 focus:border-yellow-400 focus:ring-yellow-400/20"
            required
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="dateOfBirth" className="text-gray-300 font-medium">
            Date of Birth *
          </Label>
          <Input
            id="dateOfBirth"
            type="date"
            value={formData.dateOfBirth}
            onChange={(e) => updateFormData({ dateOfBirth: e.target.value })}
            className="bg-gray-800/50 border-gray-600 text-white focus:border-yellow-400 focus:ring-yellow-400/20"
            required
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="gender" className="text-gray-300 font-medium">
            Gender *
          </Label>
          <Select value={formData.gender} onValueChange={(value) => updateFormData({ gender: value })}>
            <SelectTrigger className="bg-gray-800/50 border-gray-600 text-white focus:border-yellow-400 focus:ring-yellow-400/20">
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-600">
              <SelectItem value="male" className="text-white hover:bg-gray-700">
                Male
              </SelectItem>
              <SelectItem value="female" className="text-white hover:bg-gray-700">
                Female
              </SelectItem>
              <SelectItem value="other" className="text-white hover:bg-gray-700">
                Other
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <Label htmlFor="email" className="text-gray-300 font-medium">
            Email Address *
          </Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => updateFormData({ email: e.target.value })}
            placeholder="Enter your email"
            className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 focus:border-yellow-400 focus:ring-yellow-400/20"
            required
          />
        </div>

        <div className="space-y-3 md:col-span-2">
          <Label htmlFor="mobileNumber" className="text-gray-300 font-medium">
            Mobile Number *
          </Label>
          <Input
            id="mobileNumber"
            type="tel"
            value={formData.mobileNumber}
            onChange={(e) => updateFormData({ mobileNumber: e.target.value })}
            placeholder="Enter your mobile number"
            className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 focus:border-yellow-400 focus:ring-yellow-400/20"
            required
          />
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <Button
          onClick={onNext}
          disabled={!isValid}
          className="bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 text-black font-bold px-8 py-3 rounded-lg shadow-lg transform transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          Next: Upload Document →
        </Button>
      </div>
    </div>
  )
}

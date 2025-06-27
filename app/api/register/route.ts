import { type NextRequest, NextResponse } from "next/server"
import { MongoClient } from "mongodb"
import crypto from "crypto"

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://your-connection-string"
const DB_NAME = "registration_db"

export async function POST(request: NextRequest) {
  let client: MongoClient | null = null

  try {
    const { userInputData, aiExtractedData } = await request.json()

    if (!userInputData || !aiExtractedData) {
      return NextResponse.json({ error: "Missing required data" }, { status: 400 })
    }

    // Connect to MongoDB
    client = new MongoClient(MONGODB_URI)
    await client.connect()
    const db = client.db(DB_NAME)
    const collection = db.collection("registrations")

    // Enhanced duplicate detection with facial biometric analysis
    const duplicateChecks = await Promise.all([
      // Check by ID number
      collection.findOne({
        "aiExtractedData.extractedIdNumber": aiExtractedData.extractedIdNumber,
      }),

      // Check by email
      collection.findOne({
        "userInputData.email": userInputData.email,
      }),

      // Check by mobile number
      collection.findOne({
        "userInputData.mobileNumber": userInputData.mobileNumber,
      }),

      // Check by name + DOB combination
      collection.findOne({
        "userInputData.fullName": userInputData.fullName,
        "userInputData.dateOfBirth": userInputData.dateOfBirth,
      }),

      // Advanced facial similarity check
      collection
        .find({
          $or: [
            // Exact facial description match
            { "aiExtractedData.faceDescription": aiExtractedData.faceDescription },

            // Biometric markers similarity
            {
              $and: [
                { "aiExtractedData.faceMetrics.eyeDistance": aiExtractedData.faceMetrics?.eyeDistance },
                { "aiExtractedData.faceMetrics.faceShape": aiExtractedData.faceMetrics?.faceShape },
                { "aiExtractedData.biometricMarkers.eyebrowShape": aiExtractedData.biometricMarkers?.eyebrowShape },
              ],
            },

            // Distinctive features match
            {
              $and: [
                { "aiExtractedData.faceMetrics.distinctiveFeatures": { $ne: "none" } },
                { "aiExtractedData.faceMetrics.distinctiveFeatures": aiExtractedData.faceMetrics?.distinctiveFeatures },
              ],
            },
          ],
        })
        .toArray(),
    ])

    const [idDuplicate, emailDuplicate, mobileDuplicate, nameDobDuplicate, facialMatches] = duplicateChecks

    // Determine duplicate type and provide specific error
    if (idDuplicate) {
      return NextResponse.json(
        {
          error: `Registration already exists with ID number: ${aiExtractedData.extractedIdNumber}`,
          duplicateType: "id_number",
          existingRegistration: idDuplicate._id,
        },
        { status: 409 },
      )
    }

    if (emailDuplicate) {
      return NextResponse.json(
        {
          error: `Email address ${userInputData.email} is already registered`,
          duplicateType: "email",
          existingRegistration: emailDuplicate._id,
        },
        { status: 409 },
      )
    }

    if (mobileDuplicate) {
      return NextResponse.json(
        {
          error: `Mobile number ${userInputData.mobileNumber} is already registered`,
          duplicateType: "mobile",
          existingRegistration: mobileDuplicate._id,
        },
        { status: 409 },
      )
    }

    if (nameDobDuplicate) {
      return NextResponse.json(
        {
          error: `Registration already exists for ${userInputData.fullName} with the same date of birth`,
          duplicateType: "name_dob",
          existingRegistration: nameDobDuplicate._id,
        },
        { status: 409 },
      )
    }

    // Check for high-risk authenticity issues
    if (aiExtractedData.riskAssessment) {
      const { deepfakeRisk, photoSwapRisk, digitalManipulationRisk, overallAuthenticityScore } =
        aiExtractedData.riskAssessment

      if (deepfakeRisk === "high" || photoSwapRisk === "high" || digitalManipulationRisk === "high") {
        return NextResponse.json(
          {
            error: "Document authenticity verification failed. High risk of digital manipulation detected.",
            riskFactors: {
              deepfakeRisk,
              photoSwapRisk,
              digitalManipulationRisk,
              authenticityScore: overallAuthenticityScore,
            },
          },
          { status: 400 },
        )
      }

      if (overallAuthenticityScore < 60) {
        return NextResponse.json(
          {
            error: `Document authenticity score too low: ${overallAuthenticityScore}%. Please upload a clearer, unedited document.`,
            authenticityScore: overallAuthenticityScore,
          },
          { status: 400 },
        )
      }
    }

    // Enhanced facial duplicate detection
    if (facialMatches && facialMatches.length > 0) {
      const strongMatch = facialMatches.find((match) => {
        const similarity = calculateFacialSimilarity(aiExtractedData, match.aiExtractedData)
        return similarity > 85 // 85% similarity threshold
      })

      if (strongMatch) {
        return NextResponse.json(
          {
            error:
              "A registration with highly similar facial features already exists. Multiple registrations with the same person are not allowed.",
            duplicateType: "facial_biometric_match",
            existingRegistration: strongMatch._id,
            similarityScore: calculateFacialSimilarity(aiExtractedData, strongMatch.aiExtractedData),
          },
          { status: 409 },
        )
      }
    }

    // Cross-verify user input with AI extracted data
    const verificationScore = calculateVerificationScore(userInputData, aiExtractedData)

    if (verificationScore < 70) {
      return NextResponse.json({ error: "Verification failed. Information mismatch detected." }, { status: 400 })
    }

    // Generate unique registration hash
    const registrationHash = crypto
      .createHash("sha256")
      .update(`${aiExtractedData.extractedIdNumber}-${userInputData.email}-${userInputData.mobileNumber}-${Date.now()}`)
      .digest("hex")

    // Create comprehensive registration record with enhanced biometric data
    const registrationData = {
      registrationHash,
      userInputData: {
        fullName: userInputData.fullName,
        dateOfBirth: userInputData.dateOfBirth,
        gender: userInputData.gender,
        email: userInputData.email,
        mobileNumber: userInputData.mobileNumber,
        idType: userInputData.idType,
      },
      aiExtractedData: {
        extractedName: aiExtractedData.extractedName,
        extractedGender: aiExtractedData.extractedGender,
        extractedDOB: aiExtractedData.extractedDOB,
        extractedIdNumber: aiExtractedData.extractedIdNumber,
        faceDescription: aiExtractedData.faceDescription,
        faceMetrics: aiExtractedData.faceMetrics || {},
        biometricMarkers: aiExtractedData.biometricMarkers || {},
        authenticityMarkers: aiExtractedData.authenticityMarkers || {},
        documentIntegrity: aiExtractedData.documentIntegrity || {},
        riskAssessment: aiExtractedData.riskAssessment || {},
        confidence: aiExtractedData.confidence,
      },
      verificationScore,
      registrationDate: new Date(),
      status: "verified",
      ipAddress: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
      // Add security metadata
      securityMetadata: {
        documentAuthenticityScore: aiExtractedData.riskAssessment?.overallAuthenticityScore || 0,
        biometricComplexity: calculateBiometricComplexity(aiExtractedData),
        riskFlags: extractRiskFlags(aiExtractedData),
        verificationTimestamp: new Date(),
      },
    }

    // Insert into database
    const result = await collection.insertOne(registrationData)

    return NextResponse.json({
      success: true,
      registrationId: result.insertedId,
      registrationHash,
      verificationScore,
    })
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: "Internal server error during registration" }, { status: 500 })
  } finally {
    if (client) {
      await client.close()
    }
  }
}

function calculateVerificationScore(userInput: any, aiExtracted: any): number {
  let score = 0
  let totalChecks = 0

  // Name similarity check
  if (userInput.fullName && aiExtracted.extractedName) {
    const nameSimilarity = calculateStringSimilarity(
      userInput.fullName.toLowerCase(),
      aiExtracted.extractedName.toLowerCase(),
    )
    score += nameSimilarity * 30 // 30% weight for name
    totalChecks += 30
  }

  // Gender match check
  if (userInput.gender && aiExtracted.extractedGender) {
    if (userInput.gender.toLowerCase() === aiExtracted.extractedGender.toLowerCase()) {
      score += 25 // 25% weight for gender
    }
    totalChecks += 25
  }

  // DOB match check
  if (userInput.dateOfBirth && aiExtracted.extractedDOB) {
    if (userInput.dateOfBirth === aiExtracted.extractedDOB) {
      score += 25 // 25% weight for DOB
    }
    totalChecks += 25
  }

  // ID number presence check
  if (aiExtracted.extractedIdNumber && aiExtracted.extractedIdNumber !== "unknown") {
    score += 20 // 20% weight for having valid ID number
    totalChecks += 20
  }

  return totalChecks > 0 ? (score / totalChecks) * 100 : 0
}

function calculateStringSimilarity(str1: string, str2: string): number {
  const longer = str1.length > str2.length ? str1 : str2
  const shorter = str1.length > str2.length ? str2 : str1

  if (longer.length === 0) return 1.0

  const editDistance = levenshteinDistance(longer, shorter)
  return (longer.length - editDistance) / longer.length
}

function levenshteinDistance(str1: string, str2: string): number {
  const matrix = []

  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i]
  }

  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j
  }

  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1]
      } else {
        matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
      }
    }
  }

  return matrix[str2.length][str1.length]
}

// Calculate facial similarity between two biometric profiles
function calculateFacialSimilarity(profile1: any, profile2: any): number {
  let similarityScore = 0
  let totalChecks = 0

  // Face metrics comparison
  if (profile1.faceMetrics && profile2.faceMetrics) {
    const metrics = ["eyeDistance", "noseShape", "faceShape", "distinctiveFeatures", "eyeColor", "skinTone"]

    metrics.forEach((metric) => {
      if (profile1.faceMetrics[metric] && profile2.faceMetrics[metric]) {
        if (profile1.faceMetrics[metric] === profile2.faceMetrics[metric]) {
          similarityScore += 15 // Each exact match adds 15 points
        } else {
          // Partial similarity for descriptive fields
          const similarity = calculateStringSimilarity(
            profile1.faceMetrics[metric].toLowerCase(),
            profile2.faceMetrics[metric].toLowerCase(),
          )
          similarityScore += similarity * 10
        }
        totalChecks += 15
      }
    })
  }

  // Biometric markers comparison
  if (profile1.biometricMarkers && profile2.biometricMarkers) {
    const markers = ["eyebrowShape", "lipShape", "cheekboneProminence", "chinShape"]

    markers.forEach((marker) => {
      if (profile1.biometricMarkers[marker] && profile2.biometricMarkers[marker]) {
        if (profile1.biometricMarkers[marker] === profile2.biometricMarkers[marker]) {
          similarityScore += 10 // Each exact match adds 10 points
        }
        totalChecks += 10
      }
    })
  }

  return totalChecks > 0 ? (similarityScore / totalChecks) * 100 : 0
}

// Calculate biometric complexity score
function calculateBiometricComplexity(extractedData: any): number {
  let complexity = 0

  // Count detected features
  if (extractedData.faceMetrics) {
    Object.values(extractedData.faceMetrics).forEach((value) => {
      if (value && value !== "not_detected" && value !== "unknown") {
        complexity += 10
      }
    })
  }

  if (extractedData.biometricMarkers) {
    Object.values(extractedData.biometricMarkers).forEach((value) => {
      if (value && value !== "not_detected" && value !== "unknown") {
        complexity += 5
      }
    })
  }

  return Math.min(complexity, 100) // Cap at 100
}

// Extract risk flags from analysis
function extractRiskFlags(extractedData: any): string[] {
  const flags: string[] = []

  if (extractedData.riskAssessment) {
    const { deepfakeRisk, photoSwapRisk, digitalManipulationRisk, overallAuthenticityScore } =
      extractedData.riskAssessment

    if (deepfakeRisk === "high") flags.push("HIGH_DEEPFAKE_RISK")
    if (deepfakeRisk === "medium") flags.push("MEDIUM_DEEPFAKE_RISK")
    if (photoSwapRisk === "high") flags.push("HIGH_PHOTO_SWAP_RISK")
    if (digitalManipulationRisk === "high") flags.push("HIGH_MANIPULATION_RISK")
    if (overallAuthenticityScore < 70) flags.push("LOW_AUTHENTICITY_SCORE")
  }

  if (extractedData.authenticityMarkers) {
    const markers = extractedData.authenticityMarkers
    if (markers.pixelConsistency === "inconsistent") flags.push("PIXEL_INCONSISTENCY")
    if (markers.lightingConsistency === "artificial") flags.push("ARTIFICIAL_LIGHTING")
    if (markers.edgeSharpness === "digital") flags.push("DIGITAL_EDGES")
  }

  return flags
}

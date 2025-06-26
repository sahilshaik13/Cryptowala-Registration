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

      // Advanced facial similarity check with face encoding
      collection
        .find({
          $or: [
            // Face encoding similarity check
            { "aiExtractedData.faceEncoding": { $exists: true, $ne: null } },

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

    // Enhanced facial duplicate detection with face encoding
    if (facialMatches && facialMatches.length > 0) {
      const strongMatch = facialMatches.find((match) => {
        // Check face encoding similarity if available
        if (aiExtractedData.faceEncoding && match.aiExtractedData?.faceEncoding) {
          const encodingSimilarity = calculateFaceEncodingSimilarity(
            aiExtractedData.faceEncoding,
            match.aiExtractedData.faceEncoding,
          )
          if (encodingSimilarity > 85) return true
        }

        // Fallback to traditional facial similarity
        const similarity = calculateFacialSimilarity(aiExtractedData, match.aiExtractedData)
        return similarity > 85 // 85% similarity threshold
      })

      if (strongMatch) {
        const similarityScore =
          aiExtractedData.faceEncoding && strongMatch.aiExtractedData?.faceEncoding
            ? calculateFaceEncodingSimilarity(aiExtractedData.faceEncoding, strongMatch.aiExtractedData.faceEncoding)
            : calculateFacialSimilarity(aiExtractedData, strongMatch.aiExtractedData)

        return NextResponse.json(
          {
            error:
              "A registration with highly similar facial features already exists. Multiple registrations with the same person are not allowed.",
            duplicateType: "facial_biometric_match",
            existingRegistration: strongMatch._id,
            similarityScore: Math.round(similarityScore * 10) / 10,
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

    // Generate unique registration hash and ID
    const registrationId = "REG_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9)
    const registrationHash = crypto
      .createHash("sha256")
      .update(`${aiExtractedData.extractedIdNumber}-${userInputData.email}-${userInputData.mobileNumber}-${Date.now()}`)
      .digest("hex")

    // Create comprehensive registration record with enhanced biometric data
    const registrationData = {
      registrationId,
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
        // Mobile Face Lock Data
        faceEncoding: aiExtractedData.faceEncoding || null,
        livenessScore: aiExtractedData.livenessScore || null,
        faceGeometry: aiExtractedData.faceGeometry || null,
        faceQuality: aiExtractedData.faceQuality || null,
      },
      verificationScore,
      registrationDate: new Date(),
      status: "verified",
      ipAddress: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
      // Add security metadata with mobile face lock complexity
      securityMetadata: {
        documentAuthenticityScore: aiExtractedData.riskAssessment?.overallAuthenticityScore || 0,
        biometricComplexity: calculateBiometricComplexity(aiExtractedData),
        riskFlags: extractRiskFlags(aiExtractedData),
        verificationTimestamp: new Date(),
        // Face lock specific metadata
        faceEncodingLength: aiExtractedData.faceEncoding?.length || 0,
        livenessVerified: (aiExtractedData.livenessScore || 0) >= 80,
        faceQualityScore: aiExtractedData.faceQuality?.qualityScore || 0,
        faceGeometryComplexity: calculateFaceGeometryComplexity(aiExtractedData.faceGeometry),
      },
    }

    // Insert into database
    const result = await collection.insertOne(registrationData)

    return NextResponse.json({
      success: true,
      registrationId,
      registrationHash,
      verificationScore,
      mongoId: result.insertedId,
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

// Calculate face encoding similarity (mobile face lock style)
function calculateFaceEncodingSimilarity(encoding1: number[], encoding2: number[]): number {
  if (!encoding1 || !encoding2 || encoding1.length !== encoding2.length) {
    return 0
  }

  // Calculate Euclidean distance between face encodings
  let sumSquaredDiff = 0
  for (let i = 0; i < encoding1.length; i++) {
    const diff = encoding1[i] - encoding2[i]
    sumSquaredDiff += diff * diff
  }

  const euclideanDistance = Math.sqrt(sumSquaredDiff)

  // Convert distance to similarity percentage (lower distance = higher similarity)
  // Typical face recognition threshold is around 0.6, so we scale accordingly
  const maxDistance = 2.0 // Theoretical max for normalized encodings
  const similarity = Math.max(0, (1 - euclideanDistance / maxDistance) * 100)

  return similarity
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

// Calculate biometric complexity score including mobile face lock data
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

  // Add mobile face lock complexity
  if (extractedData.faceEncoding && extractedData.faceEncoding.length > 0) {
    complexity += 20 // Face encoding adds significant complexity
  }

  if (extractedData.faceGeometry) {
    Object.values(extractedData.faceGeometry).forEach((value) => {
      if (typeof value === "number" && value > 0) {
        complexity += 3
      }
    })
  }

  if (extractedData.livenessScore && extractedData.livenessScore > 60) {
    complexity += 10 // High liveness score adds complexity
  }

  return Math.min(complexity, 100) // Cap at 100
}

// Calculate face geometry complexity
function calculateFaceGeometryComplexity(faceGeometry: any): number {
  if (!faceGeometry) return 0

  let complexity = 0
  const geometryFields = ["eyeDistance", "faceRatio", "noseToMouth", "faceWidth", "faceHeight"]

  geometryFields.forEach((field) => {
    if (faceGeometry[field] && typeof faceGeometry[field] === "number" && faceGeometry[field] > 0) {
      complexity += 20 // Each valid geometry measurement adds complexity
    }
  })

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

  // Face lock specific risk flags
  if (extractedData.faceQuality) {
    if (extractedData.faceQuality.clarity < 50) flags.push("LOW_FACE_CLARITY")
    if (extractedData.faceQuality.qualityScore < 40) flags.push("LOW_FACE_QUALITY")
  }

  if (extractedData.livenessScore && extractedData.livenessScore < 60) {
    flags.push("LOW_LIVENESS_SCORE")
  }

  return flags
}

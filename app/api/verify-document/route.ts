import { type NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { createOpenAI } from "@ai-sdk/openai"

// Create OpenRouter client
const openrouter = createOpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
})

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const image = formData.get("image") as File
    const idType = formData.get("idType") as string
    const userGender = formData.get("userGender") as string

    if (!image || !idType || !userGender) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Convert image to base64
    const bytes = await image.arrayBuffer()
    const base64 = Buffer.from(bytes).toString("base64")
    const imageUrl = `data:${image.type};base64,${base64}`

    // Use Mistral AI to extract comprehensive information from the document
    const { text } = await generateText({
      model: openrouter("mistralai/mistral-small-3.2-24b-instruct:free"),
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `You are an expert document analyzer and facial biometric specialist. Analyze this ${idType} document image and extract comprehensive information including detailed facial biometric data for authenticity verification.

IMPORTANT: You must respond with ONLY a valid JSON object in this exact format:
{
  "extractedName": "full name from document",
  "extractedGender": "male/female/other", 
  "extractedDOB": "date of birth in YYYY-MM-DD format",
  "extractedIdNumber": "complete ID number (alphanumeric)",
  "faceDescription": "detailed description of facial features visible in photo",
  "faceMetrics": {
    "eyeDistance": "approximate distance between eyes in pixels/ratio",
    "noseShape": "detailed nose shape and nostril characteristics",
    "faceShape": "oval/round/square/rectangular with measurements",
    "distinctiveFeatures": "scars, moles, facial hair, unique characteristics",
    "eyeColor": "detected eye color",
    "skinTone": "skin tone description",
    "facialSymmetry": "symmetry analysis of left vs right face",
    "jawlineDefinition": "jawline shape and definition level"
  },
  "biometricMarkers": {
    "eyebrowShape": "eyebrow thickness, arch, and shape",
    "lipShape": "lip thickness, shape, and proportions",
    "cheekboneProminence": "cheekbone visibility and prominence",
    "foreheadSize": "forehead height and width ratio",
    "chinShape": "chin shape - pointed/rounded/square/cleft",
    "earVisibility": "ear shape and visibility if present",
    "facialLines": "visible lines, wrinkles, or age markers",
    "photoQuality": "image sharpness, lighting, angle assessment"
  },
  "authenticityMarkers": {
    "pixelConsistency": "pixel quality consistency across face",
    "lightingConsistency": "natural lighting vs artificial/edited",
    "edgeSharpness": "natural edge transitions vs digital manipulation",
    "compressionArtifacts": "natural photo compression vs digital editing",
    "backgroundConsistency": "background blur and focus consistency",
    "shadowConsistency": "natural shadow patterns on face",
    "colorGradients": "natural skin color gradients vs artificial",
    "microExpressions": "natural facial micro-expressions present"
  },
  "documentIntegrity": {
    "photoAlignment": "photo properly aligned within document frame",
    "photoSize": "appropriate photo size for document type",
    "photoClarity": "photo clarity and resolution quality",
    "documentWear": "natural document aging vs tampering signs",
    "printQuality": "consistent print quality across document",
    "securityFeatures": "visible security features if any"
  },
  "riskAssessment": {
    "deepfakeRisk": "low/medium/high - likelihood of AI-generated face",
    "photoSwapRisk": "low/medium/high - likelihood of photo replacement",
    "digitalManipulationRisk": "low/medium/high - signs of digital editing",
    "overallAuthenticityScore": "0-100 score for document authenticity"
  },
  "confidence": 85
}

Instructions:
1. Extract ALL visible facial features with maximum detail
2. Analyze photo authenticity markers carefully
3. Look for signs of digital manipulation or deepfakes
4. Assess document integrity and security features
5. Provide detailed biometric measurements where possible
6. Rate authenticity risks based on visual analysis
7. Convert any date format to YYYY-MM-DD
8. If you cannot detect a feature, use "not_detected" for that field
9. Return ONLY the JSON object, no additional text

Document type: ${idType}
Expected gender from user input: ${userGender}

Focus on extracting biometric data that can help identify:
- Fake/AI-generated faces
- Photo swapping attempts  
- Digital manipulation
- Duplicate registrations with same person
- Document tampering`,
            },
            {
              type: "image",
              image: imageUrl,
            },
          ],
        },
      ],
      maxTokens: 1200, // Increased for comprehensive analysis
      temperature: 0.05, // Lower temperature for more consistent analysis
    })

    let extractedData
    try {
      // Clean the response to extract JSON
      let cleanedText = text.trim()
      cleanedText = cleanedText.replace(/```json\n?|\n?```/g, "")
      cleanedText = cleanedText.replace(/```\n?|\n?```/g, "")

      const jsonMatch = cleanedText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        cleanedText = jsonMatch[0]
      }

      extractedData = JSON.parse(cleanedText)
    } catch (error) {
      console.error("Failed to parse Mistral AI response:", text)

      // Enhanced fallback with ID number extraction
      try {
        const fallbackData = {
          extractedName: "unknown",
          extractedGender: "unknown",
          extractedDOB: "unknown",
          extractedIdNumber: "unknown",
          faceDescription: "unknown",
          faceMetrics: {
            eyeDistance: "unknown",
            noseShape: "unknown",
            faceShape: "unknown",
            distinctiveFeatures: "unknown",
          },
          confidence: 50,
        }

        // Enhanced text parsing for ID numbers
        const lines = text.toLowerCase().split("\n")
        for (const line of lines) {
          if (line.includes("name") && line.includes(":")) {
            const nameMatch = line.split(":")[1]?.trim()
            if (nameMatch) fallbackData.extractedName = nameMatch
          }
          if (line.includes("gender") && line.includes(":")) {
            const genderMatch = line.split(":")[1]?.trim()
            if (genderMatch) fallbackData.extractedGender = genderMatch
          }
          if (line.includes("dob") || line.includes("birth")) {
            const dobMatch = line.match(/\d{4}-\d{2}-\d{2}/)
            if (dobMatch) fallbackData.extractedDOB = dobMatch[0]
          }
          // Extract ID numbers (alphanumeric patterns)
          if (line.includes("id") || line.includes("number")) {
            const idMatch = line.match(/[A-Z0-9]{4,20}/i)
            if (idMatch) fallbackData.extractedIdNumber = idMatch[0]
          }
        }

        extractedData = fallbackData
      } catch (fallbackError) {
        return NextResponse.json({ error: "Failed to parse AI response. Please try again." }, { status: 500 })
      }
    }

    // Validate extracted data
    if (
      !extractedData.extractedName ||
      !extractedData.extractedGender ||
      !extractedData.extractedDOB ||
      !extractedData.extractedIdNumber
    ) {
      return NextResponse.json(
        {
          error: "Could not extract required information from document. Please ensure the document is clear.",
        },
        { status: 400 },
      )
    }

    // Skip unknown values
    if (
      extractedData.extractedName === "unknown" ||
      extractedData.extractedGender === "unknown" ||
      extractedData.extractedDOB === "unknown" ||
      extractedData.extractedIdNumber === "unknown"
    ) {
      return NextResponse.json(
        {
          error: "Document analysis incomplete. Please upload a clearer image with visible text and photo.",
        },
        { status: 400 },
      )
    }

    // Check for gender mismatch
    if (extractedData.extractedGender.toLowerCase() !== userGender.toLowerCase()) {
      return NextResponse.json(
        {
          error: "Gender mismatch detected between your input and document analysis",
          extractedData,
        },
        { status: 400 },
      )
    }

    // Ensure confidence is a number
    if (typeof extractedData.confidence !== "number") {
      extractedData.confidence = 75
    }

    return NextResponse.json({
      success: true,
      extractedData,
      model: "mistralai/mistral-small-3.2-24b-instruct:free",
    })
  } catch (error) {
    console.error("Document verification error:", error)

    if (error instanceof Error && error.message.includes("rate limit")) {
      return NextResponse.json(
        {
          error: "AI service is temporarily busy. Please try again in a moment.",
        },
        { status: 429 },
      )
    }

    return NextResponse.json(
      {
        error: "Internal server error during verification. Please try again.",
      },
      { status: 500 },
    )
  }
}

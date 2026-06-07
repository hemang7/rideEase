import { NextResponse } from "next/server"
import OpenAI from "openai"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

const SYSTEM_PROMPT = `You are a ride fare estimation engine. Based on the pickup and dropoff locations, scheduled time, and any notes provided, estimate a reasonable fare in USD and assess the ride priority. Consider distance indicators from location names, time of day, and any urgency in notes. Return JSON with exactly this structure: { fare_estimate: number, priority: string, reason: string } where priority is one of: low, medium, high, urgent, fare_estimate is a number between 8 and 200, and reason is under 20 words.`

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { pickup_location, dropoff_location, scheduled_time, notes } = body

    if (!pickup_location || !dropoff_location) {
      return NextResponse.json(
        { error: "pickup_location and dropoff_location are required" },
        { status: 400 }
      )
    }

    const userMessage = `
Pickup: ${pickup_location}
Dropoff: ${dropoff_location}
Scheduled time: ${scheduled_time || "ASAP"}
Notes: ${notes || "None"}
    `.trim()

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userMessage },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    })

    const raw = completion.choices[0].message.content
    if (!raw) throw new Error("Empty response from AI")

    const result = JSON.parse(raw)

    return NextResponse.json({
      fare_estimate: Number(result.fare_estimate) || 15,
      priority: result.priority || "medium",
      reason: result.reason || "Standard ride request",
    })
  } catch (error: unknown) {
    console.error("AI fare error:", error)
    const message = error instanceof Error ? error.message : "AI estimation failed"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

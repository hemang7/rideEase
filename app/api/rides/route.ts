import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data, error } = await supabase
      .from("rides")
      .select("*, driver:drivers(id, name, phone)")
      .eq("passenger_id", user.id)
      .order("created_at", { ascending: false })

    if (error) throw error

    return NextResponse.json(data)
  } catch (error: unknown) {
    console.error("GET /api/rides error:", error)
    const message = error instanceof Error ? error.message : "Failed to fetch rides"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { pickup_location, dropoff_location, scheduled_time, notes } = body

    if (!pickup_location || !dropoff_location) {
      return NextResponse.json(
        { error: "pickup_location and dropoff_location are required" },
        { status: 400 }
      )
    }

    // Get AI fare estimate
    let fare_estimate: number | null = null
    let priority: string | null = null
    let priority_reason: string | null = null

    try {
      const aiRes = await fetch(
        new URL("/api/ai-fare", request.url).toString(),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pickup_location,
            dropoff_location,
            scheduled_time,
            notes,
          }),
        }
      )
      if (aiRes.ok) {
        const aiData = await aiRes.json()
        fare_estimate = aiData.fare_estimate
        priority = aiData.priority
        priority_reason = aiData.reason
      }
    } catch (e) {
      console.error("AI fare fetch failed, continuing without estimate:", e)
    }

    // Pick a random available driver to auto-assign
    const { data: drivers } = await supabase
      .from("drivers")
      .select("id")
      .eq("is_available", true)

    const randomDriver =
      drivers && drivers.length > 0
        ? drivers[Math.floor(Math.random() * drivers.length)]
        : null

    const { data, error } = await supabase
      .from("rides")
      .insert({
        passenger_id: user.id,
        driver_id: randomDriver?.id ?? null,
        pickup_location,
        dropoff_location,
        scheduled_time: scheduled_time || null,
        notes: notes || null,
        status: randomDriver ? "assigned" : "requested",
        fare_estimate,
        priority,
        priority_reason,
      })
      .select("*")
      .single()

    if (error) throw error

    return NextResponse.json(data, { status: 201 })
  } catch (error: unknown) {
    console.error("POST /api/rides error:", error)
    const message = error instanceof Error ? error.message : "Failed to create ride"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { id } = await params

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
      .eq("id", id)
      .eq("passenger_id", user.id)
      .single()

    if (error || !data) {
      return NextResponse.json({ error: "Ride not found" }, { status: 404 })
    }

    return NextResponse.json(data)
  } catch (error: unknown) {
    console.error("GET /api/rides/[id] error:", error)
    const message = error instanceof Error ? error.message : "Failed to fetch ride"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { id } = await params

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { status } = body

    const validStatuses = ["requested", "assigned", "in_progress", "completed", "cancelled"]
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 })
    }

    const { data: existing } = await supabase
      .from("rides")
      .select("id, status, passenger_id")
      .eq("id", id)
      .eq("passenger_id", user.id)
      .single()

    if (!existing) {
      return NextResponse.json({ error: "Ride not found" }, { status: 404 })
    }

    // Allowed transitions — passengers can cancel from requested, or demo-advance the status
    const allowedTransitions: Record<string, string[]> = {
      requested:   ["cancelled", "assigned"],
      assigned:    ["cancelled", "in_progress"],
      in_progress: ["completed"],
    }

    const allowed = allowedTransitions[existing.status] ?? []
    if (!allowed.includes(status)) {
      return NextResponse.json(
        { error: `Cannot move from '${existing.status}' to '${status}'` },
        { status: 422 }
      )
    }

    const { data, error } = await supabase
      .from("rides")
      .update({ status })
      .eq("id", id)
      .select("*")
      .single()

    if (error) throw error

    return NextResponse.json(data)
  } catch (error: unknown) {
    console.error("PATCH /api/rides/[id] error:", error)
    const message = error instanceof Error ? error.message : "Failed to update ride"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

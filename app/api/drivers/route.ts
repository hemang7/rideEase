import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("drivers")
      .select("*")
      .eq("is_available", true)
      .order("name")

    if (error) throw error

    return NextResponse.json(data)
  } catch (error: unknown) {
    console.error("GET /api/drivers error:", error)
    const message = error instanceof Error ? error.message : "Failed to fetch drivers"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export type RideStatus =
  | "requested"
  | "assigned"
  | "in_progress"
  | "completed"
  | "cancelled"

export type RidePriority = "low" | "medium" | "high" | "urgent"

export interface User {
  id: string
  name: string
  phone: string | null
  created_at: string
}

export interface Driver {
  id: string
  name: string
  phone: string
  is_available: boolean
  created_at: string
}

export interface Ride {
  id: string
  passenger_id: string
  driver_id: string | null
  pickup_location: string
  dropoff_location: string
  scheduled_time: string | null
  notes: string | null
  status: RideStatus
  priority: RidePriority | null
  priority_reason: string | null
  fare_estimate: number | null
  created_at: string
  driver?: Driver | null
}

export interface AiFareResponse {
  fare_estimate: number
  priority: RidePriority
  reason: string
}

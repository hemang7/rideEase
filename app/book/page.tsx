"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft,
  Clock,
  Sparkles,
  AlertCircle,
  Car,
  MapPin,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { RealMap } from "@/components/real-map"
import { PriorityBadge } from "@/components/priority-badge"
import { formatMoney, cn } from "@/lib/utils"
import type { AiFareResponse } from "@/lib/types"

const MIN_DATETIME = new Date(Date.now() + 5 * 60 * 1000).toISOString().slice(0, 16)

interface RideTier {
  id: string
  name: string
  passengers: string
  eta: string
  fare: number
}

export default function BookPage() {
  const router = useRouter()

  const [pickup, setPickup] = useState("")
  const [dropoff, setDropoff] = useState("")
  const [scheduledTime, setScheduledTime] = useState("")
  const [notes, setNotes] = useState("")

  const [estimate, setEstimate] = useState<AiFareResponse | null>(null)
  const [tiers, setTiers] = useState<RideTier[]>([])
  const [selectedTierId, setSelectedTierId] = useState("comfort")

  const [estimating, setEstimating] = useState(false)
  const [estimateError, setEstimateError] = useState<string | null>(null)
  const [booking, setBooking] = useState(false)
  const [bookingError, setBookingError] = useState<string | null>(null)

  // Pre-fill from home page quick search
  useEffect(() => {
    async function loadPrefill() {
      const p = localStorage.getItem("rideease_pickup") ?? ""
      const d = localStorage.getItem("rideease_dropoff") ?? ""
      if (p) setPickup(p)
      if (d) setDropoff(d)
      localStorage.removeItem("rideease_pickup")
      localStorage.removeItem("rideease_dropoff")
    }
    loadPrefill()
  }, [])

  async function handleFindRide(e: React.FormEvent) {
    e.preventDefault()
    if (!pickup.trim() || !dropoff.trim()) return

    setEstimating(true)
    setEstimateError(null)
    setEstimate(null)

    try {
      const res = await fetch("/api/ai-fare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pickup_location: pickup,
          dropoff_location: dropoff,
          scheduled_time: scheduledTime || null,
          notes: notes || null,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Estimation failed")

      setEstimate(data)
      const base: number = data.fare_estimate
      setTiers([
        {
          id: "economy",
          name: "Economy",
          passengers: "Up to 4 passengers",
          eta: "ETA 2 min",
          fare: Math.round(base * 82) / 100,
        },
        {
          id: "comfort",
          name: "Comfort",
          passengers: "Up to 4 passengers",
          eta: "ETA 3 min",
          fare: base,
        },
        {
          id: "premium",
          name: "Premium",
          passengers: "Up to 3 passengers",
          eta: "ETA 5 min",
          fare: Math.round(base * 145) / 100,
        },
      ])
      setSelectedTierId("comfort")
    } catch (err: unknown) {
      setEstimateError(err instanceof Error ? err.message : "Could not get estimate")
    } finally {
      setEstimating(false)
    }
  }

  async function handleConfirmRide() {
    setBooking(true)
    setBookingError(null)

    try {
      const res = await fetch("/api/rides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pickup_location: pickup,
          dropoff_location: dropoff,
          scheduled_time: scheduledTime || null,
          notes: notes || null,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Booking failed")
      router.push(`/rides/${data.id}`)
    } catch (err: unknown) {
      setBookingError(err instanceof Error ? err.message : "Could not create booking")
      setBooking(false)
    }
  }

  const showSummary = estimate !== null && !estimating

  return (
    <div className="flex flex-1 overflow-hidden bg-white">
      {/* ── Left panel ── */}
      <div className="w-full max-w-[440px] shrink-0 flex flex-col overflow-hidden border-r border-gray-100">
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 shrink-0">
          <Link href="/">
            <button className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-gray-100 transition-colors cursor-pointer text-gray-600">
              <ArrowLeft className="h-4 w-4" />
            </button>
          </Link>
          <h1 className="text-lg font-bold text-gray-900">
            {showSummary ? "Trip Summary" : "Book a Ride"}
          </h1>
          {showSummary && (
            <span className="ml-auto rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
              Scheduled now
            </span>
          )}
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto">
          {!showSummary ? (
            /* ── FORM VIEW ── */
            <form onSubmit={handleFindRide} className="px-6 py-5 space-y-5">
              <p className="text-sm text-gray-500">
                Review your route before confirming the ride.
              </p>

              {/* Route inputs */}
              <div className="bg-gray-50 rounded-2xl p-4">
                <div className="flex items-start gap-3 py-2">
                  <div className="flex flex-col items-center gap-1 pt-1 shrink-0">
                    <div className="h-3 w-3 rounded-full bg-green-500 ring-2 ring-green-100" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">
                      PICKUP
                    </p>
                    <input
                      type="text"
                      placeholder="Enter pickup location"
                      value={pickup}
                      onChange={(e) => setPickup(e.target.value)}
                      required
                      className="w-full text-sm font-semibold text-gray-900 bg-transparent outline-none placeholder:text-gray-400 placeholder:font-normal"
                    />
                  </div>
                </div>

                <div className="ml-[7px] h-5 w-px border-l border-dashed border-gray-300" />

                <div className="flex items-start gap-3 py-2">
                  <div className="flex flex-col items-center pt-1 shrink-0">
                    <div className="h-3 w-3 rounded-full bg-gray-900" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">
                      DROPOFF
                    </p>
                    <input
                      type="text"
                      placeholder="Enter dropoff location"
                      value={dropoff}
                      onChange={(e) => setDropoff(e.target.value)}
                      required
                      className="w-full text-sm font-semibold text-gray-900 bg-transparent outline-none placeholder:text-gray-400 placeholder:font-normal"
                    />
                  </div>
                </div>
              </div>

              {/* Time */}
              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1.5">
                  <Clock className="h-3 w-3" /> Scheduled time
                  <span className="font-normal normal-case text-gray-400">(optional)</span>
                </Label>
                <input
                  type="datetime-local"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  min={MIN_DATETIME}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none focus:border-gray-400 focus:ring-2 focus:ring-gray-900/10 transition-all"
                />
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase tracking-widest text-gray-400">
                  Notes
                  <span className="font-normal normal-case text-gray-400 ml-1">(optional)</span>
                </Label>
                <Textarea
                  placeholder="e.g. Side entrance, large luggage…"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="resize-none rounded-xl border-gray-200 bg-gray-50 text-sm placeholder:text-gray-400 focus-visible:ring-gray-400/30 focus-visible:border-gray-400"
                />
              </div>

              {estimateError && (
                <div className="flex items-center gap-2.5 rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {estimateError}
                </div>
              )}

              <Button
                type="submit"
                disabled={estimating || !pickup.trim() || !dropoff.trim()}
                className="w-full h-12 bg-gray-900 text-white hover:bg-gray-800 rounded-xl font-bold cursor-pointer"
              >
                {estimating ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Finding rides…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    Find a Ride
                  </span>
                )}
              </Button>
            </form>
          ) : (
            /* ── SUMMARY VIEW ── */
            <div className="px-6 py-5 space-y-5">
              <p className="text-sm text-gray-500">
                Review your route before confirming the ride.
              </p>

              {/* Route card */}
              <div className="bg-gray-50 rounded-2xl p-4 space-y-0">
                <div className="flex items-start gap-3 py-2">
                  <div className="flex flex-col items-center gap-1 pt-1 shrink-0">
                    <div className="h-3 w-3 rounded-full bg-green-500 ring-2 ring-green-100" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">
                      PICKUP
                    </p>
                    <p className="text-sm font-semibold text-gray-900">{pickup}</p>
                  </div>
                </div>

                <div className="ml-[7px] h-5 w-px border-l border-dashed border-gray-300" />

                <div className="flex items-start gap-3 py-2">
                  <div className="shrink-0 pt-1">
                    <div className="h-3 w-3 rounded-full bg-gray-900" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">
                      DROPOFF
                    </p>
                    <p className="text-sm font-semibold text-gray-900">{dropoff}</p>
                  </div>
                </div>

                {estimate?.reason && (
                  <div className="mt-3 pt-3 border-t border-gray-200 flex flex-wrap items-center gap-2">
                    <PriorityBadge priority={estimate.priority} />
                    <p className="text-xs text-gray-500 flex-1 min-w-0 truncate">
                      {estimate.reason}
                    </p>
                  </div>
                )}
              </div>

              {/* Ride tiers */}
              <div className="space-y-2">
                {tiers.map((tier) => (
                  <button
                    key={tier.id}
                    onClick={() => setSelectedTierId(tier.id)}
                    className={cn(
                      "w-full flex items-center gap-4 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                      selectedTierId === tier.id
                        ? "border-gray-900 bg-white shadow-md shadow-gray-900/8"
                        : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors",
                        selectedTierId === tier.id ? "bg-gray-900" : "bg-gray-100"
                      )}
                    >
                      <Car
                        className={cn(
                          "h-5 w-5 transition-colors",
                          selectedTierId === tier.id ? "text-white" : "text-gray-600"
                        )}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 text-sm">{tier.name}</span>
                        {selectedTierId === tier.id && (
                          <span className="rounded-full bg-gray-900 px-2 py-0.5 text-[10px] font-bold text-white">
                            Selected
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">{tier.passengers}</p>
                      <p className="text-xs text-gray-400">{tier.eta}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-gray-900 text-base">
                        {formatMoney(tier.fare)}
                      </p>
                      <p className="text-xs text-gray-400">est. fare</p>
                    </div>
                  </button>
                ))}
              </div>

              {bookingError && (
                <div className="flex items-center gap-2.5 rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {bookingError}
                </div>
              )}

              <Button
                onClick={handleConfirmRide}
                disabled={booking}
                className="w-full h-12 bg-gray-900 text-white hover:bg-gray-800 rounded-xl font-bold cursor-pointer"
              >
                {booking ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Confirming…
                  </span>
                ) : (
                  "Confirm Ride"
                )}
              </Button>

              <button
                type="button"
                onClick={() => {
                  setEstimate(null)
                  setTiers([])
                }}
                className="w-full text-sm text-gray-500 hover:text-gray-800 font-medium cursor-pointer transition-colors"
              >
                ← Edit route
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Right: Map ── */}
      <div className="flex-1 hidden lg:flex flex-col relative overflow-hidden">
        <RealMap
          className="w-full h-full rounded-none overflow-hidden"
          pickupAddress={pickup || undefined}
          dropoffAddress={dropoff || undefined}
        />

        {/* Live route preview overlay */}
        <div className="absolute bottom-6 left-6 right-6 pointer-events-none">
          <div className="bg-white rounded-2xl px-5 py-3.5 shadow-xl shadow-black/10 border border-gray-100 flex items-center gap-3 max-w-xs">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-100">
              <MapPin className="h-4 w-4 text-gray-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">Live route preview</p>
              <p className="text-xs text-gray-500">4 nearby drivers available</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

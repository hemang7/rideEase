"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import {
  Home,
  Clock,
  Bookmark,
  User,
  MapPin,
  Phone,
  MessageCircle,
  ChevronRight,
  FlaskConical,
  AlertTriangle,
  Star,
  XCircle,
} from "lucide-react"
import { RealMap } from "@/components/real-map"
import { PriorityBadge } from "@/components/priority-badge"
import { Skeleton } from "@/components/ui/skeleton"
import type { Ride, RideStatus } from "@/lib/types"
import { formatDate, formatMoney, cn } from "@/lib/utils"

const STATUS_PILL: Record<RideStatus, { label: string; className: string }> = {
  requested:   { label: "Finding your driver",  className: "bg-gray-100 text-gray-700" },
  assigned:    { label: "Driver Assigned",       className: "bg-blue-100 text-blue-700" },
  in_progress: { label: "Driver on the Way",     className: "bg-fuchsia-500 text-white" },
  completed:   { label: "Trip Completed",        className: "bg-green-100 text-green-700" },
  cancelled:   { label: "Ride Cancelled",        className: "bg-red-100 text-red-600" },
}

const STATUS_HEADING: Record<RideStatus, string> = {
  requested:   "Finding your\ndriver",
  assigned:    "Driver is\nassigned",
  in_progress: "Ride is in\nprogress",
  completed:   "You've\narrived!",
  cancelled:   "Ride\ncancelled",
}

const NEXT_STATUS: Record<string, string> = {
  requested:   "assigned",
  assigned:    "in_progress",
  in_progress: "completed",
}

const NEXT_LABEL: Record<string, string> = {
  requested:   "Accept Ride",
  assigned:    "Start Ride",
  in_progress: "Complete Ride",
}

export default function RideDetailPage() {
  const { id } = useParams<{ id: string }>()

  const [ride, setRide] = useState<Ride | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const [cancelError, setCancelError] = useState<string | null>(null)
  const [advancing, setAdvancing] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function fetchRide() {
      try {
        const res = await fetch(`/api/rides/${id}`)
        if (!res.ok) {
          const data = await res.json()
          throw new Error(data.error || "Ride not found")
        }
        const data = await res.json()
        if (!cancelled) setRide(data)
      } catch (err: unknown) {
        if (!cancelled)
          setError(err instanceof Error ? err.message : "Failed to load ride")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchRide()
    return () => {
      cancelled = true
    }
  }, [id])

  async function handleCancel() {
    setCancelling(true)
    setCancelError(null)
    try {
      const res = await fetch(`/api/rides/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to cancel")
      setRide(data)
    } catch (err: unknown) {
      setCancelError(err instanceof Error ? err.message : "Could not cancel ride")
    } finally {
      setCancelling(false)
    }
  }

  async function handleAdvance() {
    if (!ride) return
    const next = NEXT_STATUS[ride.status]
    if (!next) return
    setAdvancing(true)
    try {
      const res = await fetch(`/api/rides/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      const full = await fetch(`/api/rides/${id}`)
      if (full.ok) setRide(await full.json())
      else setRide(data)
    } catch (err: unknown) {
      console.error(err)
    } finally {
      setAdvancing(false)
    }
  }

  const pill = ride ? STATUS_PILL[ride.status] : null
  const heading = ride ? STATUS_HEADING[ride.status] : null

  const tabs = [
    { label: "Home", href: "/", icon: <Home className="h-3.5 w-3.5" />, active: false },
    { label: "Ride Details", href: `/rides/${id}`, icon: <Clock className="h-3.5 w-3.5" />, active: true },
    { label: "Saved Places", href: "/", icon: <Bookmark className="h-3.5 w-3.5" />, active: false },
    { label: "Account", href: "/", icon: <User className="h-3.5 w-3.5" />, active: false },
  ]

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-white">
      {/* Tab navigation */}
      <div className="border-b border-gray-100 bg-white shrink-0 overflow-x-auto">
        <div className="flex items-center px-6 min-w-max">
          {tabs.map((tab) => (
            <Link
              key={tab.label}
              href={tab.href}
              className={cn(
                "flex items-center gap-1.5 px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap",
                tab.active
                  ? "text-gray-900 border-gray-900"
                  : "text-gray-400 border-transparent hover:text-gray-600"
              )}
            >
              {tab.icon}
              {tab.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left panel */}
        <div className="w-full max-w-[420px] shrink-0 overflow-y-auto border-r border-gray-100">
          <div className="p-6 space-y-5">
            {/* Loading */}
            {loading && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <Skeleton className="h-8 w-36 rounded-full bg-gray-100" />
                  <Skeleton className="h-12 w-52 bg-gray-100 rounded-xl" />
                </div>
                <div className="rounded-2xl border border-gray-100 p-5 space-y-3">
                  <Skeleton className="h-14 w-14 rounded-full bg-gray-100" />
                  <Skeleton className="h-5 w-32 bg-gray-100" />
                  <Skeleton className="h-4 w-24 bg-gray-100" />
                </div>
                <div className="rounded-2xl border border-gray-100 p-5 space-y-3">
                  <Skeleton className="h-5 w-28 bg-gray-100" />
                  <Skeleton className="h-4 w-full bg-gray-100" />
                  <Skeleton className="h-4 w-3/4 bg-gray-100" />
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="flex flex-col items-center gap-4 rounded-2xl border border-red-100 bg-white p-10 text-center">
                <AlertTriangle className="h-10 w-10 text-red-400" />
                <div>
                  <p className="font-bold text-gray-900">Ride not found</p>
                  <p className="text-sm text-gray-500 mt-1">{error}</p>
                </div>
                <Link href="/" className="text-sm font-bold text-gray-900 hover:underline underline-offset-4">
                  Back to home
                </Link>
              </div>
            )}

            {/* Ride loaded */}
            {!loading && ride && (
              <>
                {/* Status pill + heading */}
                <div className="space-y-3">
                  {pill && (
                    <span
                      className={cn(
                        "inline-block rounded-full px-4 py-1.5 text-sm font-bold",
                        pill.className
                      )}
                    >
                      {pill.label}
                    </span>
                  )}
                  {heading && (
                    <h1 className="text-4xl font-black text-gray-900 leading-[1.1] whitespace-pre-line">
                      {heading}
                    </h1>
                  )}
                  <p className="text-xs text-gray-400">
                    Booked {formatDate(ride.created_at)}
                  </p>
                </div>

                {/* Driver card */}
                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                  {ride.driver ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gray-900 text-white font-bold text-lg">
                          {ride.driver.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-gray-900 text-base">
                            {ride.driver.name}
                          </p>
                          <div className="flex items-center gap-0.5 mt-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400"
                              />
                            ))}
                            <span className="text-xs text-gray-400 ml-1.5">4.9</span>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-gray-400">
                        Professional driver · RideEase verified
                      </p>

                      <div className="flex items-center gap-4 pt-1 border-t border-gray-100">
                        <a
                          href={`tel:${ride.driver.phone}`}
                          className="flex items-center gap-2 text-sm font-semibold text-fuchsia-600 hover:text-fuchsia-700 transition-colors"
                        >
                          <Phone className="h-4 w-4" />
                          Call
                        </a>
                        <button className="flex items-center gap-2 text-sm font-semibold text-fuchsia-600 hover:text-fuchsia-700 transition-colors cursor-pointer">
                          <MessageCircle className="h-4 w-4" />
                          Message
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gray-100 animate-pulse">
                        <User className="h-6 w-6 text-gray-400" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-700">Finding nearby drivers</p>
                        <p className="text-sm text-gray-400 mt-0.5">
                          Usually takes less than a minute
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Trip summary card */}
                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm space-y-4">
                  <h2 className="font-bold text-gray-900">Trip Summary</h2>

                  <div className="flex items-stretch gap-3">
                    <div className="flex flex-col items-center pt-0.5">
                      <div className="flex h-5 w-5 items-center justify-center shrink-0">
                        <div className="h-3 w-3 rounded-full bg-green-500 ring-2 ring-green-100" />
                      </div>
                      <div className="flex-1 w-px bg-gray-200 my-1 min-h-[1.5rem]" />
                      <div className="flex h-5 w-5 items-center justify-center shrink-0">
                        <MapPin className="h-4 w-4 text-red-400" />
                      </div>
                    </div>
                    <div className="flex-1 flex flex-col justify-between gap-3 min-w-0">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">
                          Pickup
                        </p>
                        <p className="text-sm font-semibold text-gray-900 break-words">
                          {ride.pickup_location}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">
                          Dropoff
                        </p>
                        <p className="text-sm font-medium text-gray-600 break-words">
                          {ride.dropoff_location}
                        </p>
                      </div>
                    </div>
                  </div>

                  {ride.fare_estimate && (
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                      <span className="text-sm text-gray-500">Confirmed fare</span>
                      <span className="text-xl font-black text-gray-900">
                        {formatMoney(ride.fare_estimate)}
                      </span>
                    </div>
                  )}

                  {ride.priority && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Priority</span>
                      <PriorityBadge priority={ride.priority} />
                    </div>
                  )}

                  {ride.notes && (
                    <div className="pt-3 border-t border-gray-100">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">
                        Notes
                      </p>
                      <p className="text-sm text-gray-600">{ride.notes}</p>
                    </div>
                  )}
                </div>

                {/* Demo controls */}
                {ride.status !== "completed" && ride.status !== "cancelled" && (
                  <div className="rounded-xl border border-dashed border-gray-200 px-4 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <FlaskConical className="h-3.5 w-3.5 shrink-0" />
                      <span>Demo: simulate driver actions</span>
                    </div>
                    <button
                      onClick={handleAdvance}
                      disabled={advancing}
                      className="text-xs font-bold text-gray-700 hover:text-gray-900 flex items-center gap-1 cursor-pointer disabled:opacity-50 transition-colors"
                    >
                      {advancing ? (
                        <svg className="animate-spin h-3 w-3 mr-1" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                      ) : null}
                      {NEXT_LABEL[ride.status] ?? "Advance"}
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                )}

                {/* Cancel ride */}
                {(ride.status === "requested" || ride.status === "assigned") && (
                  <div className="text-center space-y-1.5 pb-2">
                    {cancelError && (
                      <p className="text-xs text-red-500">{cancelError}</p>
                    )}
                    <button
                      onClick={handleCancel}
                      disabled={cancelling}
                      className="flex items-center justify-center gap-1.5 mx-auto text-sm font-semibold text-red-500 hover:text-red-700 cursor-pointer disabled:opacity-50 transition-colors"
                    >
                      <XCircle className="h-4 w-4" />
                      {cancelling ? "Cancelling…" : "Cancel Ride"}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right: Map */}
        <div className="flex-1 hidden lg:flex overflow-hidden">
          <RealMap
            className="w-full h-full overflow-hidden"
            pickupAddress={ride?.pickup_location}
            dropoffAddress={ride?.dropoff_location}
          />
        </div>
      </div>
    </div>
  )
}

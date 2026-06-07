"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Zap, ShieldCheck, Tag, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { RealMap } from "@/components/real-map"
import { RideCard } from "@/components/ride-card"
import { RideSkeletonList } from "@/components/ride-skeleton"
import { EmptyState } from "@/components/empty-state"
import { createClient } from "@/lib/supabase/client"
import type { Ride } from "@/lib/types"

const FEATURES = [
  {
    icon: <Zap className="h-5 w-5" />,
    title: "Fast Pickup",
    desc: "Get matched with nearby drivers in seconds and start your trip without delay.",
  },
  {
    icon: <ShieldCheck className="h-5 w-5" />,
    title: "Safe Rides",
    desc: "Verified drivers, live tracking, and secure trip details keep every ride protected.",
  },
  {
    icon: <Tag className="h-5 w-5" />,
    title: "Best Prices",
    desc: "Transparent fares and smart route optimization help you save on every ride.",
  },
]

export default function HomePage() {
  const router = useRouter()
  const [pickup, setPickup] = useState("")
  const [dropoff, setDropoff] = useState("")
  const [rides, setRides] = useState<Ride[]>([])
  const [ridesLoading, setRidesLoading] = useState(true)
  const [ridesError, setRidesError] = useState<string | null>(null)
  const [userName, setUserName] = useState("there")

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        const { data: profile } = await supabase
          .from("users")
          .select("name")
          .eq("id", user.id)
          .single()
        if (profile?.name) setUserName(profile.name.split(" ")[0])
      }

      try {
        const res = await fetch("/api/rides")
        if (!res.ok) throw new Error("Failed to load")
        const data = await res.json()
        setRides(data)
      } catch (err: unknown) {
        setRidesError(err instanceof Error ? err.message : "Failed to load rides")
      } finally {
        setRidesLoading(false)
      }
    }

    load()
  }, [])

  function handleFindRide(e: React.FormEvent) {
    e.preventDefault()
    if (pickup.trim()) localStorage.setItem("rideease_pickup", pickup.trim())
    if (dropoff.trim()) localStorage.setItem("rideease_dropoff", dropoff.trim())
    router.push("/book")
  }

  return (
    <div className="flex-1 overflow-y-auto bg-white">
      {/* ── Hero ── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-14 lg:py-20">
          <div className="flex flex-col gap-12 lg:flex-row lg:items-center">
            {/* Left */}
            <div className="w-full lg:w-[44%] space-y-8">
              <div className="space-y-4">
                <h1 className="text-5xl lg:text-[3.75rem] font-black text-gray-900 leading-[1.05] tracking-tight">
                  Your Ride,
                  <br />
                  Your Way
                </h1>
                <p className="text-lg text-gray-500 leading-relaxed">
                  Affordable, fast, and reliable cab booking at your fingertips.
                </p>
              </div>

              {/* Booking card */}
              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Book your ride</h2>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Enter your trip details to get started
                  </p>
                </div>

                <form onSubmit={handleFindRide} className="space-y-3">
                  {/* Pickup */}
                  <label className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 bg-white cursor-text focus-within:border-gray-400 focus-within:ring-2 focus-within:ring-gray-900/10 transition-all">
                    <div className="h-3 w-3 rounded-full bg-green-500 shrink-0 ring-2 ring-green-100" />
                    <input
                      type="text"
                      placeholder="Pickup Location"
                      value={pickup}
                      onChange={(e) => setPickup(e.target.value)}
                      className="flex-1 text-sm bg-transparent outline-none placeholder:text-gray-400 text-gray-900 font-medium"
                    />
                  </label>

                  {/* Dropoff */}
                  <label className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 bg-white cursor-text focus-within:border-gray-400 focus-within:ring-2 focus-within:ring-gray-900/10 transition-all">
                    <div className="h-3 w-3 rounded-full bg-gray-900 shrink-0" />
                    <input
                      type="text"
                      placeholder="Dropoff Location"
                      value={dropoff}
                      onChange={(e) => setDropoff(e.target.value)}
                      className="flex-1 text-sm bg-transparent outline-none placeholder:text-gray-400 text-gray-900 font-medium"
                    />
                  </label>

                  <Button
                    type="submit"
                    className="w-full h-12 bg-gray-900 text-white hover:bg-gray-800 rounded-xl font-bold text-sm cursor-pointer shadow-sm"
                  >
                    Find a Ride
                  </Button>
                </form>
              </div>
            </div>

            {/* Right — map */}
            <div className="hidden lg:block lg:w-[56%]">
              <RealMap
                className="w-full h-[440px] rounded-3xl shadow-xl shadow-gray-300/60 overflow-hidden"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="bg-[#F8F9FA] py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10">
            <h2 className="text-3xl font-black text-gray-900">Why Choose Us</h2>
            <p className="text-gray-500 mt-2">Everything you need for a smooth ride experience</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4 hover:shadow-md transition-shadow"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100">
                  <span className="text-gray-700">{f.icon}</span>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">{f.title}</h3>
                  <p className="text-sm text-gray-500 mt-1 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Your Rides ── */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black text-gray-900">
                {userName !== "there" ? `${userName}'s Rides` : "Your Rides"}
              </h2>
              <p className="text-sm text-gray-500 mt-1">Track and manage your bookings</p>
            </div>
            <Link href="/book">
              <Button
                variant="outline"
                size="sm"
                className="cursor-pointer rounded-full font-semibold border-gray-200 hover:border-gray-400 text-gray-700"
              >
                New Ride
                <ChevronRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </Link>
          </div>

          {ridesLoading && <RideSkeletonList count={3} />}

          {!ridesLoading && ridesError && (
            <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
              <p className="text-sm text-red-600">{ridesError}</p>
              <Button
                variant="ghost"
                size="sm"
                className="mt-3 cursor-pointer text-gray-500"
                onClick={() => window.location.reload()}
              >
                Try again
              </Button>
            </div>
          )}

          {!ridesLoading && !ridesError && rides.length === 0 && (
            <EmptyState
              title="No rides yet"
              description="Book your first ride above and it will appear here."
              actionLabel={undefined}
              actionHref={undefined}
            />
          )}

          {!ridesLoading && !ridesError && rides.length > 0 && (
            <div className="space-y-3">
              {rides.slice(0, 6).map((ride) => (
                <RideCard key={ride.id} ride={ride} />
              ))}
              {rides.length > 6 && (
                <p className="text-center text-sm text-gray-500 pt-2">
                  Showing 6 of {rides.length} rides
                </p>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

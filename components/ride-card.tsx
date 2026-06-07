import Link from "next/link"
import { MapPin, ChevronRight } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { StatusBadge } from "@/components/status-badge"
import { PriorityBadge } from "@/components/priority-badge"
import type { Ride } from "@/lib/types"
import { formatDate, formatMoney } from "@/lib/utils"

interface RideCardProps {
  ride: Ride
}

export function RideCard({ ride }: RideCardProps) {
  return (
    <Link href={`/rides/${ride.id}`} className="block group">
      <Card className="border border-gray-100 bg-white shadow-sm transition-all duration-200 hover:shadow-md hover:border-gray-200 group-hover:-translate-y-0.5">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0 space-y-3">
              {/* Status + Priority badges */}
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={ride.status} />
                {ride.priority && <PriorityBadge priority={ride.priority} />}
              </div>

              {/* Route */}
              <div className="space-y-2">
                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center">
                    <div className="h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-green-100" />
                  </div>
                  <p className="truncate text-sm font-semibold text-gray-900">
                    {ride.pickup_location}
                  </p>
                </div>
                {/* Connector */}
                <div className="ml-[9px] h-4 w-px bg-gray-200" />
                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center">
                    <MapPin className="h-4 w-4 text-gray-400" />
                  </div>
                  <p className="truncate text-sm text-gray-500">
                    {ride.dropoff_location}
                  </p>
                </div>
              </div>

              {/* Meta */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400">
                <span>{formatDate(ride.created_at)}</span>
                {ride.fare_estimate && (
                  <span className="font-semibold text-gray-700">
                    {formatMoney(ride.fare_estimate)}
                  </span>
                )}
                {ride.driver?.name && (
                  <span className="text-gray-500">· {ride.driver.name}</span>
                )}
              </div>
            </div>

            <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-gray-500" />
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

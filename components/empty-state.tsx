import { Car } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

interface EmptyStateProps {
  title?: string
  description?: string
  actionLabel?: string
  actionHref?: string
}

export function EmptyState({
  title = "No rides yet",
  description = "Book your first ride to get started.",
  actionLabel = "Book a Ride",
  actionHref = "/book",
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-5 rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-50 border border-gray-100">
        <Car className="h-6 w-6 text-gray-400" />
      </div>
      <div className="space-y-1.5">
        <h3 className="text-base font-semibold text-gray-900">{title}</h3>
        <p className="max-w-xs text-sm text-gray-500">{description}</p>
      </div>
      {actionHref && actionLabel && (
        <Link href={actionHref}>
          <Button
            size="sm"
            className="cursor-pointer bg-gray-900 text-white hover:bg-gray-800 font-semibold px-5 rounded-full"
          >
            {actionLabel}
          </Button>
        </Link>
      )}
    </div>
  )
}

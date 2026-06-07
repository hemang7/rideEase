import { Badge } from "@/components/ui/badge"
import type { RideStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

interface StatusBadgeProps {
  status: RideStatus
  className?: string
}

const statusConfig: Record<
  RideStatus,
  { label: string; className: string }
> = {
  requested: {
    label: "Requested",
    className:
      "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100",
  },
  assigned: {
    label: "Assigned",
    className:
      "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100",
  },
  in_progress: {
    label: "In Progress",
    className:
      "bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100",
  },
  completed: {
    label: "Completed",
    className:
      "bg-green-50 text-green-700 border-green-200 hover:bg-green-100",
  },
  cancelled: {
    label: "Cancelled",
    className:
      "bg-red-50 text-red-600 border-red-200 hover:bg-red-100",
  },
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] ?? {
    label: status,
    className: "bg-gray-50 text-gray-600 border-gray-200",
  }

  return (
    <Badge
      variant="outline"
      className={cn(
        "border font-semibold text-xs px-2.5 py-0.5 rounded-full",
        config.className,
        className
      )}
    >
      {config.label}
    </Badge>
  )
}

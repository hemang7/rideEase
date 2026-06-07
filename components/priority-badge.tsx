import { Badge } from "@/components/ui/badge"
import type { RidePriority } from "@/lib/types"
import { cn } from "@/lib/utils"

interface PriorityBadgeProps {
  priority: RidePriority
  className?: string
}

const priorityConfig: Record<
  RidePriority,
  { label: string; className: string }
> = {
  low: {
    label: "Low",
    className:
      "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100",
  },
  medium: {
    label: "Medium",
    className:
      "bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100",
  },
  high: {
    label: "High",
    className:
      "bg-orange-50 text-orange-600 border-orange-200 hover:bg-orange-100",
  },
  urgent: {
    label: "Urgent",
    className:
      "bg-red-50 text-red-600 border-red-200 hover:bg-red-100",
  },
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const config = priorityConfig[priority] ?? {
    label: priority,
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
      {config.label} Priority
    </Badge>
  )
}

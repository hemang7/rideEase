import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"

export function RideSkeleton() {
  return (
    <Card className="border border-gray-100 bg-white shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-20 rounded-full bg-gray-100" />
              <Skeleton className="h-5 w-16 rounded-full bg-gray-100" />
            </div>
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-3/4 bg-gray-100" />
              <Skeleton className="h-3 w-px ml-[8px] bg-gray-100" />
              <Skeleton className="h-4 w-1/2 bg-gray-100" />
            </div>
            <div className="flex items-center gap-4">
              <Skeleton className="h-3.5 w-24 bg-gray-100" />
              <Skeleton className="h-3.5 w-16 bg-gray-100" />
            </div>
          </div>
          <Skeleton className="h-5 w-5 rounded bg-gray-100" />
        </div>
      </CardContent>
    </Card>
  )
}

export function RideSkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <RideSkeleton key={i} />
      ))}
    </div>
  )
}

"use client"

/**
 * SSR-safe wrapper around RealMapClient.
 * Leaflet accesses `window` so it must be dynamically imported with ssr:false.
 */
import dynamic from "next/dynamic"
import type { RealMapClientProps } from "./real-map-client"

const RealMapDynamic = dynamic(
  () => import("./real-map-client").then((m) => m.RealMapClient),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-[#E8EEF4] animate-pulse" />
    ),
  }
)

export function RealMap(props: RealMapClientProps) {
  return <RealMapDynamic {...props} />
}

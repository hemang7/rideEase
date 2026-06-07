"use client"

import { useEffect, useRef, useState } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import { cn } from "@/lib/utils"
import { geocodeAddress } from "@/lib/geocode"

export interface RealMapClientProps {
  className?: string
  pickupAddress?: string
  dropoffAddress?: string
  defaultCenter?: [number, number]
  defaultZoom?: number
}

// CartoDB Positron — clean, minimal, light-gray style (no API key needed)
const TILE_URL =
  "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'

const DEFAULT_CENTER: [number, number] = [40.7128, -74.006] // New York City
const DEFAULT_ZOOM = 13

function makePin(type: "pickup" | "dropoff", label: string): L.DivIcon {
  const isPickup = type === "pickup"

  const bubble = isPickup
    ? `style="
        background:white;
        border-radius:20px;
        padding:5px 12px;
        font-size:11px;
        font-weight:700;
        color:#111;
        box-shadow:0 2px 10px rgba(0,0,0,0.18);
        white-space:nowrap;
        display:flex;
        align-items:center;
        gap:5px;
        border:1px solid rgba(0,0,0,0.07);
        font-family:Inter,ui-sans-serif,system-ui,sans-serif;
      "`
    : `style="
        background:#111;
        border-radius:20px;
        padding:5px 12px;
        font-size:11px;
        font-weight:700;
        color:white;
        box-shadow:0 2px 10px rgba(0,0,0,0.28);
        white-space:nowrap;
        font-family:Inter,ui-sans-serif,system-ui,sans-serif;
      "`

  const dot = isPickup
    ? `<div style="width:8px;height:8px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 2px #dcfce7;flex-shrink:0"></div>`
    : ""

  const stem = isPickup
    ? `<div style="width:1px;height:7px;background:rgba(0,0,0,0.2);margin:0 auto"></div>`
    : `<div style="width:1px;height:7px;background:#374151;margin:0 auto"></div>`

  const tip = isPickup
    ? `<div style="width:6px;height:6px;border-radius:50%;background:#374151;margin:0 auto"></div>`
    : `<div style="width:7px;height:7px;border-radius:50%;background:#111;margin:0 auto"></div>`

  const html = `
    <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);gap:1px">
      <div ${bubble}>
        ${dot}
        <span>${label}</span>
      </div>
      ${stem}
      ${tip}
    </div>`

  return L.divIcon({ html, iconSize: [0, 0], iconAnchor: [0, 0], className: "" })
}

export function RealMapClient({
  className,
  pickupAddress,
  dropoffAddress,
  defaultCenter = DEFAULT_CENTER,
  defaultZoom = DEFAULT_ZOOM,
}: RealMapClientProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const pickupMarkerRef = useRef<L.Marker | null>(null)
  const dropoffMarkerRef = useRef<L.Marker | null>(null)
  const polylineRef = useRef<L.Polyline | null>(null)

  const [pickupCoords, setPickupCoords] = useState<[number, number] | null>(null)
  const [dropoffCoords, setDropoffCoords] = useState<[number, number] | null>(null)
  const [geocoding, setGeocoding] = useState(false)

  // Initialize Leaflet map once on mount
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, {
      center: defaultCenter,
      zoom: defaultZoom,
      zoomControl: true,
      attributionControl: true,
    })

    L.tileLayer(TILE_URL, {
      attribution: TILE_ATTRIBUTION,
      subdomains: "abcd",
      maxZoom: 19,
    }).addTo(map)

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [defaultCenter, defaultZoom])

  // Geocode both addresses whenever they change (debounced 700 ms)
  useEffect(() => {
    let cancelled = false

    async function geocodeBoth() {
      // yield first so all setState calls are async (satisfies react-hooks/set-state-in-effect)
      await Promise.resolve()
      if (cancelled) return

      if (!pickupAddress && !dropoffAddress) {
        setPickupCoords(null)
        setDropoffCoords(null)
        setGeocoding(false)
        return
      }

      setGeocoding(true)

      await new Promise<void>((resolve) => setTimeout(resolve, 700))
      if (cancelled) return

      const [pc, dc] = await Promise.all([
        pickupAddress ? geocodeAddress(pickupAddress) : Promise.resolve(null),
        dropoffAddress ? geocodeAddress(dropoffAddress) : Promise.resolve(null),
      ])

      if (cancelled) return
      setPickupCoords(pc)
      setDropoffCoords(dc)
      setGeocoding(false)
    }

    geocodeBoth()
    return () => {
      cancelled = true
    }
  }, [pickupAddress, dropoffAddress])

  // Update map markers whenever coords change
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    // Remove stale layers
    if (pickupMarkerRef.current) {
      pickupMarkerRef.current.remove()
      pickupMarkerRef.current = null
    }
    if (dropoffMarkerRef.current) {
      dropoffMarkerRef.current.remove()
      dropoffMarkerRef.current = null
    }
    if (polylineRef.current) {
      polylineRef.current.remove()
      polylineRef.current = null
    }

    const shortPickup = pickupAddress?.split(",")[0].trim() ?? "Pickup"
    const shortDropoff = dropoffAddress?.split(",")[0].trim() ?? "Dropoff"

    if (pickupCoords) {
      pickupMarkerRef.current = L.marker(pickupCoords, {
        icon: makePin("pickup", shortPickup),
      }).addTo(map)
    }

    if (dropoffCoords) {
      dropoffMarkerRef.current = L.marker(dropoffCoords, {
        icon: makePin("dropoff", shortDropoff),
      }).addTo(map)
    }

    if (pickupCoords && dropoffCoords) {
      polylineRef.current = L.polyline([pickupCoords, dropoffCoords], {
        color: "#1f2937",
        weight: 2,
        dashArray: "7 5",
        opacity: 0.55,
      }).addTo(map)

      const bounds = L.latLngBounds([pickupCoords, dropoffCoords])
      map.fitBounds(bounds, { padding: [70, 70], animate: true })
    } else if (pickupCoords) {
      map.flyTo(pickupCoords, 14, { animate: true, duration: 0.8 })
    } else if (dropoffCoords) {
      map.flyTo(dropoffCoords, 14, { animate: true, duration: 0.8 })
    }
  }, [pickupCoords, dropoffCoords, pickupAddress, dropoffAddress])

  return (
    <div className={cn("relative", className)}>
      <div ref={containerRef} className="w-full h-full" />

      {/* Geocoding spinner overlay */}
      {geocoding && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none">
          <div className="bg-white rounded-full px-4 py-2 text-xs font-semibold text-gray-600 shadow-lg border border-gray-100 flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-full border-2 border-gray-300 border-t-gray-700 animate-spin" />
            Locating on map…
          </div>
        </div>
      )}
    </div>
  )
}

import { cn } from "@/lib/utils"
import { Car } from "lucide-react"

interface MapPin {
  type: "pickup" | "dropoff" | "driver" | "you"
  label?: string
  x: number // 0–100 percentage
  y: number // 0–100 percentage
}

interface MapPlaceholderProps {
  className?: string
  pins?: MapPin[]
}

export function MapPlaceholder({ className, pins = [] }: MapPlaceholderProps) {
  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{
        backgroundColor: "#E2E8F0",
        backgroundImage: [
          "repeating-linear-gradient(0deg, transparent 0px, transparent 66px, rgba(255,255,255,0.72) 66px, rgba(255,255,255,0.72) 76px)",
          "repeating-linear-gradient(90deg, transparent 0px, transparent 86px, rgba(255,255,255,0.72) 86px, rgba(255,255,255,0.72) 96px)",
        ].join(", "),
      }}
    >
      {/* SVG overlay — major roads, river, park */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 600 480"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {/* Park */}
        <rect x="295" y="152" width="132" height="108" rx="10" fill="#A7F3D0" />
        <rect x="304" y="161" width="114" height="90" rx="8" fill="#6EE7B7" />

        {/* Blue highway + lane marker */}
        <path d="M-20 388 Q110 350 256 364 Q378 376 622 292" stroke="#93C5FD" strokeWidth="18" fill="none" strokeLinecap="round" />
        <path d="M-20 403 Q110 365 256 379 Q378 391 622 307" stroke="#BFDBFE" strokeWidth="6" fill="none" strokeLinecap="round" />

        {/* Red highway + lane marker */}
        <path d="M152 -20 Q224 182 264 490" stroke="#FCA5A5" strokeWidth="18" fill="none" strokeLinecap="round" />
        <path d="M167 -20 Q239 182 279 490" stroke="#FECACA" strokeWidth="6" fill="none" strokeLinecap="round" />

        {/* Yellow road */}
        <path d="M-20 213 Q194 198 398 208 T622 237" stroke="#FCD34D" strokeWidth="11" fill="none" strokeLinecap="round" />
      </svg>

      {/* Pins */}
      {pins.map((pin, i) => (
        <div
          key={i}
          className="absolute z-10 pointer-events-none"
          style={{
            left: `${pin.x}%`,
            top: `${pin.y}%`,
            transform: "translate(-50%, -100%)",
          }}
        >
          {pin.type === "pickup" && (
            <div className="flex flex-col items-center">
              <div className="bg-white rounded-full px-3 py-1.5 text-xs font-bold text-gray-900 shadow-lg shadow-black/15 border border-gray-100 whitespace-nowrap flex items-center gap-1.5">
                <div className="h-2 w-2 rounded-full bg-green-500 shrink-0" />
                {pin.label ?? "Pickup"}
              </div>
              <div className="h-3 w-px bg-gray-500/40 mx-auto" />
              <div className="h-2 w-2 rounded-full bg-gray-700" />
            </div>
          )}

          {pin.type === "dropoff" && (
            <div className="flex flex-col items-center">
              <div className="bg-gray-900 rounded-full px-3 py-1.5 text-xs font-bold text-white shadow-lg shadow-black/20 whitespace-nowrap">
                {pin.label ?? "Dropoff"}
              </div>
              <div className="h-3 w-px bg-gray-700 mx-auto" />
              <div className="h-2.5 w-2.5 rounded-full bg-gray-900 ring-2 ring-white shadow" />
            </div>
          )}

          {pin.type === "driver" && (
            <div className="flex flex-col items-center">
              <div className="bg-white rounded-full px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-lg shadow-black/15 border border-gray-100 whitespace-nowrap flex items-center gap-1.5">
                <Car className="h-3 w-3 text-gray-500 shrink-0" />
                {pin.label ?? "Driver"}
              </div>
              <div className="h-3 w-px bg-gray-400/40 mx-auto" />
              <div className="h-2 w-2 rounded-full bg-gray-600 ring-2 ring-white shadow" />
            </div>
          )}

          {pin.type === "you" && (
            <div className="flex flex-col items-center">
              <div className="bg-fuchsia-500 rounded-full px-3 py-1.5 text-xs font-bold text-white shadow-lg shadow-fuchsia-500/30 whitespace-nowrap">
                {pin.label ?? "You"}
              </div>
              <div className="h-3 w-px bg-fuchsia-500 mx-auto" />
              <div className="h-3 w-3 rounded-full bg-fuchsia-500 ring-2 ring-white shadow-md" />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

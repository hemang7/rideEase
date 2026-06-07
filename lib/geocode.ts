/**
 * Geocodes an address string to [lat, lng] using OpenStreetMap's Nominatim API.
 * Free, no API key required. Rate-limited to ~1 req/sec; callers should debounce.
 */
export async function geocodeAddress(
  address: string
): Promise<[number, number] | null> {
  if (!address.trim() || address.length < 3) return null

  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1&addressdetails=0`
    const res = await fetch(url, {
      headers: {
        "User-Agent": "RideEase/1.0",
        "Accept-Language": "en",
      },
    })
    if (!res.ok) return null
    const data: Array<{ lat: string; lon: string }> = await res.json()
    if (!data || data.length === 0) return null
    return [Number.parseFloat(data[0].lat), Number.parseFloat(data[0].lon)]
  } catch {
    return null
  }
}

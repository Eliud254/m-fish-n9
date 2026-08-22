"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { MapPin, Search, Loader2, X, Navigation } from "lucide-react"

interface NominatimResult {
  place_id: number
  display_name: string
  lat: string
  lon: string
  type: string
  address?: {
    city?: string
    town?: string
    suburb?: string
    county?: string
    state?: string
    country?: string
  }
}

interface AddressAutocompleteProps {
  /** Placeholder text for the input */
  placeholder?: string
  /** Called when user selects or submits an address */
  onSelect: (address: string, lat?: string, lon?: string) => void
  /** Optional initial value */
  defaultValue?: string
  /** Whether to show a "Use current location" button */
  showLocationButton?: boolean
  /** Extra className for the container */
  className?: string
  /** Input extra className */
  inputClassName?: string
  /** Restrict results to a country ISO code (e.g. "ke" for Kenya) */
  countryCode?: string
  /** Whether to auto-focus the input */
  autoFocus?: boolean
  /** Called when user clicks "Use current location" */
  onUseLocation?: () => void
  /** Variant: "hero" (large, prominent) | "compact" (inline dropdown) */
  variant?: "hero" | "compact"
}

export function AddressAutocomplete({
  placeholder = "Enter delivery address",
  onSelect,
  defaultValue = "",
  showLocationButton = false,
  className = "",
  inputClassName = "",
  countryCode = "ke",
  autoFocus = false,
  onUseLocation,
  variant = "compact",
}: AddressAutocompleteProps) {
  const [query, setQuery] = useState(defaultValue)
  const [results, setResults] = useState<NominatimResult[]>([])
  const [loading, setLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<AbortController | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", onOutside)
    return () => document.removeEventListener("mousedown", onOutside)
  }, [])

  const fetchResults = useCallback(async (q: string) => {
    if (q.trim().length < 2) {
      setResults([])
      setIsOpen(false)
      return
    }

    // Cancel any previous request
    if (abortRef.current) abortRef.current.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    try {
      const params = new URLSearchParams({
        q: q.trim(),
        format: "json",
        limit: "6",
        addressdetails: "1",
        ...(countryCode ? { countrycodes: countryCode } : {}),
      })

      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?${params.toString()}`,
        {
          signal: abortRef.current.signal,
          headers: {
            "Accept-Language": "en",
            // Nominatim requires a User-Agent identifying your app
            "User-Agent": "m-FISH-App/1.0 (seafood-delivery@mfish.co.ke)",
          },
        }
      )

      if (!res.ok) throw new Error("Network error")
      const data: NominatimResult[] = await res.json()
      setResults(data)
      setIsOpen(data.length > 0)
      setActiveIndex(-1)
    } catch (err: any) {
      if (err.name !== "AbortError") {
        setResults([])
        setIsOpen(false)
      }
    } finally {
      setLoading(false)
    }
  }, [countryCode])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setQuery(val)

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => fetchResults(val), 350)
  }

  const handleSelect = (result: NominatimResult) => {
    // Build a friendly short label
    const addr = result.address
    const parts = [
      addr?.suburb ?? addr?.town ?? addr?.city,
      addr?.county,
      addr?.state ?? addr?.country,
    ].filter(Boolean)
    const friendly = parts.length > 0 ? parts.join(", ") : result.display_name.split(",").slice(0, 3).join(",")

    setQuery(friendly)
    setIsOpen(false)
    setResults([])
    onSelect(friendly, result.lat, result.lon)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === "Enter") {
        onSelect(query.trim())
      }
      return
    }
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActiveIndex(i => Math.min(i + 1, results.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActiveIndex(i => Math.max(i - 1, -1))
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (activeIndex >= 0 && results[activeIndex]) {
        handleSelect(results[activeIndex])
      } else {
        setIsOpen(false)
        onSelect(query.trim())
      }
    } else if (e.key === "Escape") {
      setIsOpen(false)
    }
  }

  const handleClear = () => {
    setQuery("")
    setResults([])
    setIsOpen(false)
    inputRef.current?.focus()
  }

  // Shorten display_name for readability
  const shortenName = (name: string) => {
    const parts = name.split(",").map(s => s.trim())
    return parts.slice(0, 4).join(", ")
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Input row */}
      <div className="flex items-center w-full">
        <div className={`
          relative flex items-center gap-2 w-full
          ${variant === "hero"
            ? "bg-white rounded-full pl-4 pr-2 py-2 shadow-2xl border border-white/20 focus-within:ring-2 focus-within:ring-[#EA3E28]/30 transition-all duration-200"
            : "bg-transparent"
          }
        `}>
          <MapPin className="w-5 h-5 text-gray-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            autoFocus={autoFocus}
            autoComplete="off"
            spellCheck={false}
            className={`
              flex-1 bg-transparent border-none outline-none text-sm font-medium text-gray-800 placeholder-gray-400
              ${variant === "hero" ? "h-11 text-base" : "h-10 text-sm"}
              ${inputClassName}
            `}
          />
          {loading && (
            <Loader2 className="w-4 h-4 text-gray-400 shrink-0 animate-spin" />
          )}
          {query && !loading && (
            <button
              onClick={handleClear}
              className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5 text-gray-400" />
            </button>
          )}
          {showLocationButton && variant !== "hero" && (
            <button
              onClick={onUseLocation}
              title="Use current location"
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors shrink-0"
            >
              <Navigation className="w-4 h-4 text-[#EA3E28]" />
            </button>
          )}
        </div>

        {/* Hero: Submit arrow button rendered outside the pill in the parent (hero.tsx) */}
      </div>

      {/* Suggestions dropdown */}
      {isOpen && results.length > 0 && (
        <div
          className={`
            absolute z-[200] bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden
            animate-fadeIn
            ${variant === "hero"
              ? "top-[calc(100%+10px)] left-0 right-0"
              : "top-[calc(100%+4px)] left-0 right-0"
            }
          `}
        >
          <div className="px-3 pt-2.5 pb-1">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Suggested locations
            </p>
          </div>
          <div className="py-1">
            {results.map((result, idx) => {
              const addr = result.address
              const mainLine = (addr?.suburb ?? addr?.town ?? addr?.city ?? result.display_name.split(",")[0]).trim()
              const subLine = shortenName(
                [addr?.county, addr?.state ?? addr?.country].filter(Boolean).join(", ") ||
                result.display_name.split(",").slice(1, 4).join(",").trim()
              )
              return (
                <button
                  key={result.place_id}
                  onMouseDown={(e) => { e.preventDefault(); handleSelect(result) }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`
                    w-full flex items-start gap-3 px-4 py-2.5 text-left transition-colors duration-100
                    ${activeIndex === idx ? "bg-[#FFF2F0]" : "hover:bg-gray-50"}
                  `}
                >
                  <div className={`
                    mt-0.5 w-7 h-7 rounded-full flex items-center justify-center shrink-0
                    ${activeIndex === idx ? "bg-[#EA3E28]" : "bg-gray-100"}
                  `}>
                    <MapPin className={`w-3.5 h-3.5 ${activeIndex === idx ? "text-white" : "text-gray-400"}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-bold leading-tight truncate ${activeIndex === idx ? "text-[#EA3E28]" : "text-gray-900"}`}>
                      {mainLine}
                    </p>
                    {subLine && (
                      <p className="text-[11px] text-gray-500 mt-0.5 truncate">{subLine}</p>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
          <div className="border-t border-gray-50 px-4 py-2 flex items-center gap-1.5">
            <Search className="w-3 h-3 text-gray-300" />
            <p className="text-[10px] text-gray-400">Powered by OpenStreetMap</p>
          </div>
        </div>
      )}
    </div>
  )
}

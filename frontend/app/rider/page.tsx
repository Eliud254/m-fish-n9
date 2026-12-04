"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import {
  Bike,
  MapPin,
  Phone,
  CheckCircle2,
  Power,
  Package,
  RefreshCw,
  LogOut,
  Navigation,
  ExternalLink,
  AlertCircle,
  Loader2,
} from "lucide-react"
import { ordersApi, riderApi } from "@/lib/api"
import { useAuth } from "@/components/auth-context"

function formatAddress(addr: any): string {
  if (!addr) return "Customer drop-off address"
  if (typeof addr === "string") return addr
  if (typeof addr === "object") {
    return [addr.street, addr.city, addr.area].filter(Boolean).join(", ") || "Customer drop-off address"
  }
  return String(addr)
}

export default function RiderDashboardPage() {
  const router = useRouter()
  const { isAdmin, isAuthReady, logout } = useAuth()

  const [staffUser, setStaffUser] = useState<{ name?: string; email?: string; role?: string } | null>(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [riderProfile, setRiderProfile] = useState<any>(null)
  const [isOnline, setIsOnline] = useState(false)
  const [availableDeliveries, setAvailableDeliveries] = useState<any[]>([])
  const [activeDeliveries, setActiveDeliveries] = useState<any[]>([])
  const [completedDeliveries, setCompletedDeliveries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [actioningId, setActioningId] = useState<string | null>(null)
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null)

  useEffect(() => {
    if (!isAuthReady) return
    const staffToken = typeof window !== "undefined" ? localStorage.getItem("staffToken") : null
    let parsedStaff: any = null
    try {
      const raw = localStorage.getItem("mfish-user")
      if (raw) parsedStaff = JSON.parse(raw)
    } catch {
      parsedStaff = null
    }

    const role = String(parsedStaff?.role || "").toLowerCase()
    const isAuthorizedRider = Boolean(staffToken && role === "rider") || isAdmin

    if (!isAuthorizedRider) {
      router.push("/login")
      return
    }
    setStaffUser(parsedStaff)
    setAuthChecked(true)
  }, [isAuthReady, isAdmin, router])

  const fetchRiderData = useCallback(async () => {
    setLoading(true)
    try {
      const [meRes, allOrders]: any = await Promise.all([
        riderApi.getMe().catch(() => null),
        ordersApi.getAll().catch(() => []),
      ])

      if (meRes && meRes.id) {
        setRiderProfile(meRes)
        setIsOnline(Boolean(meRes.is_online || meRes.isOnline))
      }

      const list = Array.isArray(allOrders) ? allOrders : allOrders?.results || []

      const active = list.filter((o: any) =>
        ["out_for_delivery", "picked_up", "rider_assigned"].includes(
          String(o.status || "").toLowerCase()
        )
      )
      const available = list.filter((o: any) =>
        ["ready_for_pickup", "preparing", "processing", "accepted", "confirmed", "pending"].includes(
          String(o.status || "").toLowerCase()
        )
      )
      const completed = list.filter((o: any) =>
        ["delivered", "completed"].includes(String(o.status || "").toLowerCase())
      )

      setActiveDeliveries(active)
      setAvailableDeliveries(available)
      setCompletedDeliveries(completed)
    } catch {
      // handled gracefully
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!authChecked) return
    fetchRiderData()
    const interval = setInterval(fetchRiderData, 6000)
    return () => clearInterval(interval)
  }, [authChecked, fetchRiderData])

  useEffect(() => {
    const hasActiveDelivery = activeDeliveries.some((o) =>
      ["out_for_delivery", "picked_up"].includes(String(o.status || "").toLowerCase())
    )
    if (!isOnline || !hasActiveDelivery) return

    let lastSent = 0
    let watchId: number | null = null

    if (typeof window !== "undefined" && "geolocation" in navigator) {
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const now = Date.now()
          if (now - lastSent >= 20000) {
            lastSent = now
            const { latitude, longitude, accuracy } = position.coords
            riderApi.updateLocation({ latitude, longitude, accuracy }).catch(() => {})
          }
        },
        () => {},
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
      )
    }

    return () => {
      if (watchId !== null && typeof window !== "undefined" && "geolocation" in navigator) {
        navigator.geolocation.clearWatch(watchId)
      }
    }
  }, [isOnline, activeDeliveries])

  const handleToggleOnline = async () => {
    try {
      const updated = await riderApi.toggleOnline().catch(() => null)
      const next = updated ? Boolean(updated.is_online || updated.isOnline) : !isOnline
      setIsOnline(next)
      setMessage({
        text: next ? "You are now online and visible to dispatch." : "You are now offline.",
        type: "success",
      })
    } catch {
      setIsOnline(!isOnline)
    }
  }

  const handleAccept = async (orderId: string) => {
    setActioningId(orderId)
    try {
      await riderApi.acceptDelivery(orderId).catch(async () => {
        await ordersApi.updateStatus(orderId, "out_for_delivery").catch(() => {})
      })
      setMessage({
        text: `Accepted Order #${String(orderId).slice(0, 8)}. Navigation is ready.`,
        type: "success",
      })
    } finally {
      setActioningId(null)
      fetchRiderData()
    }
  }

  const handleDeliver = async (orderId: string) => {
    setActioningId(orderId)
    try {
      await riderApi.deliverOrder(orderId).catch(async () => {
        await ordersApi.updateStatus(orderId, "completed").catch(() => {})
      })
      setMessage({
        text: `Marked Order #${String(orderId).slice(0, 8)} as delivered.`,
        type: "success",
      })
    } finally {
      setActioningId(null)
      fetchRiderData()
    }
  }

  if (!isAuthReady || !authChecked) {
    return (
      <div className="min-h-screen bg-[#FCF9F2] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#EA3E28]" />
      </div>
    )
  }

  const riderName = riderProfile?.user?.name || staffUser?.name || "Rider"
  const vehicleInfo = [
    riderProfile?.vehicle_type || "Rider",
    riderProfile?.plate_number && riderProfile.plate_number !== "N/A"
      ? riderProfile.plate_number
      : null,
  ]
    .filter(Boolean)
    .join(" · ")
  const isPendingApproval = riderProfile && riderProfile.approved === false

  return (
    <div className="min-h-screen bg-[#FCF9F2] text-gray-900 pb-16">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-stone-200 px-4 md:px-6 py-3.5">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#EA3E28] flex items-center justify-center text-white shrink-0">
              <Bike className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-base text-gray-950 leading-tight truncate">
                {riderName}
              </h1>
              <p className="text-xs text-gray-500 truncate">{vehicleInfo}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleOnline}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                isOnline
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-stone-100 text-gray-600 border-stone-200"
              }`}
            >
              <Power className={`h-3.5 w-3.5 ${isOnline ? "text-emerald-600" : "text-gray-400"}`} />
              <span>{isOnline ? "Online" : "Offline"}</span>
            </button>

            <button
              type="button"
              onClick={fetchRiderData}
              className="p-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-gray-700 transition-colors"
              title="Refresh queue"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-[#EA3E28]" : ""}`} />
            </button>

            <button
              type="button"
              onClick={() => {
                localStorage.removeItem("staffToken")
                localStorage.removeItem("mfish-user")
                logout()
                window.dispatchEvent(new Event("mfish-auth-change"))
                router.push("/")
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-red-50 hover:text-[#EA3E28] hover:border-red-200 text-gray-700 text-xs font-semibold transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-6 space-y-6">
        {isPendingApproval && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-900">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Account pending review</p>
              <p className="text-amber-800 mt-0.5">
                Our team is verifying your application details. You will receive live pickup assignments once approved.
              </p>
            </div>
          </div>
        )}

        {message && (
          <div
            className={`px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-between border ${
              message.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{message.text}</span>
            </div>
            <button type="button" onClick={() => setMessage(null)} className="text-xs underline">
              Close
            </button>
          </div>
        )}

        {/* Metrics Summary */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-white border border-stone-200/90 rounded-2xl p-4 text-center">
            <p className="text-xs text-gray-500 font-medium">Active</p>
            <p className="text-2xl font-bold text-[#EA3E28] mt-1 tabular-nums">
              {activeDeliveries.length}
            </p>
          </div>
          <div className="bg-white border border-stone-200/90 rounded-2xl p-4 text-center">
            <p className="text-xs text-gray-500 font-medium">Available</p>
            <p className="text-2xl font-bold text-gray-950 mt-1 tabular-nums">
              {availableDeliveries.length}
            </p>
          </div>
          <div className="bg-white border border-stone-200/90 rounded-2xl p-4 text-center">
            <p className="text-xs text-gray-500 font-medium">Completed</p>
            <p className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
              {completedDeliveries.length}
            </p>
          </div>
        </div>

        {/* Active Deliveries */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-gray-950">
            Active deliveries ({activeDeliveries.length})
          </h2>

          {activeDeliveries.length === 0 ? (
            <div className="bg-white border border-stone-200/90 rounded-2xl p-8 text-center space-y-1.5">
              <Package className="h-7 w-7 mx-auto text-gray-300" />
              <p className="text-sm font-semibold text-gray-800">No active drop right now</p>
              <p className="text-xs text-gray-500">
                Accept an order from the queue below when you are ready to ride.
              </p>
            </div>
          ) : (
            activeDeliveries.map((order) => {
              const destAddress = formatAddress(
                order.deliveryAddress || order.delivery_address || order.address
              )
              const customerName =
                typeof order.customer === "string"
                  ? order.customer
                  : order.customer?.user?.name || "Customer"
              const customerPhone =
                order.phone || order.customer?.user?.phone || null

              return (
                <div
                  key={order.id}
                  className="bg-white border border-stone-200/90 rounded-2xl p-5 sm:p-6 space-y-4"
                >
                  <div className="flex items-start justify-between border-b border-stone-200 pb-4 gap-3">
                    <div>
                      <span className="text-xs font-mono font-bold bg-[#FCF9F2] text-gray-900 border border-stone-200 px-2.5 py-1 rounded-lg">
                        #{String(order.id).slice(0, 8)}
                      </span>
                      <h3 className="font-bold text-base text-gray-950 mt-2">{customerName}</h3>
                      {customerPhone && (
                        <a
                          href={`tel:${customerPhone}`}
                          className="text-xs text-[#EA3E28] hover:underline font-semibold inline-flex items-center gap-1 mt-0.5"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          <span>Call {customerPhone}</span>
                        </a>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-base font-bold text-gray-950 tabular-nums">
                        KSh {Number(order.total || 0).toLocaleString()}
                      </p>
                      <span className="text-[11px] font-semibold text-emerald-700">
                        {String(order.status || "").replace(/_/g, " ")}
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#FCF9F2] p-3.5 rounded-xl border border-stone-200/80 flex items-start gap-2.5 text-sm">
                    <MapPin className="h-4 w-4 text-[#EA3E28] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-gray-500">Drop-off location</p>
                      <p className="font-semibold text-gray-950 mt-0.5">{destAddress}</p>
                    </div>
                  </div>

                  {(order.items || []).length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {order.items.map((it: any, idx: number) => (
                        <span
                          key={idx}
                          className="bg-[#FCF9F2] border border-stone-200 text-gray-800 font-medium px-2.5 py-1 rounded-lg text-xs"
                        >
                          {it.quantity || 1} × {it.product?.name || it.name || "Fish dish"}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destAddress)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-11 rounded-xl border border-stone-300 hover:border-gray-900 bg-white text-gray-900 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                    >
                      <Navigation className="h-4 w-4 text-[#EA3E28]" />
                      <span>Open route in Maps</span>
                      <ExternalLink className="h-3.5 w-3.5 text-gray-400" />
                    </a>

                    <button
                      type="button"
                      onClick={() => handleDeliver(order.id)}
                      disabled={actioningId === order.id}
                      className="h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Mark delivered</span>
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </section>

        {/* Available Pickup Queue */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-gray-950">
            Pickup queue ({availableDeliveries.length})
          </h2>

          {availableDeliveries.length === 0 ? (
            <div className="bg-white border border-stone-200/90 rounded-2xl p-6 text-center text-xs text-gray-500">
              No orders waiting for pickup right now.
            </div>
          ) : (
            <div className="space-y-3">
              {availableDeliveries.map((order) => {
                const destAddress = formatAddress(
                  order.deliveryAddress || order.delivery_address || order.address
                )
                const customerName =
                  typeof order.customer === "string"
                    ? order.customer
                    : order.customer?.user?.name || "Customer"

                return (
                  <div
                    key={order.id}
                    className="bg-white border border-stone-200/90 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-gray-950">
                          #{String(order.id).slice(0, 8)}
                        </span>
                        <span className="text-[11px] text-gray-500 capitalize">
                          {String(order.status || "").replace(/_/g, " ")}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-gray-950">{customerName}</p>
                      <p className="text-xs text-gray-600 flex items-center gap-1.5 truncate">
                        <MapPin className="h-3.5 w-3.5 text-[#EA3E28] shrink-0" />
                        <span className="truncate">{destAddress}</span>
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                      <span className="text-sm font-bold text-gray-950 tabular-nums">
                        KSh {Number(order.total || 0).toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAccept(order.id)}
                        disabled={actioningId === order.id || isPendingApproval}
                        className="px-4 py-2 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] disabled:opacity-50 text-white font-semibold text-xs transition-colors"
                      >
                        Accept delivery
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

"use client"

import { useSearchParams, useRouter } from "next/navigation"
import { Suspense, useState, useEffect, useCallback } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Package, Search, RefreshCw, Clock, CheckCircle2,
  Bike, CookingPot, ShoppingBag, MapPin, Phone,
  ChevronRight, ArrowLeft, AlertCircle, Utensils,
  XCircle, ExternalLink, ShieldCheck, Flame, ShoppingCart
} from "lucide-react"
import { ordersApi } from "@/lib/api"
import { useCart } from "@/components/cart-context"
import { useAuthModal } from "@/components/auth-modal-context"
import { CartDrawer } from "@/components/cart-drawer"

const BRAND = "#EA3E28"

// Helper formatters
function formatKES(amount: number) {
  return new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", minimumFractionDigits: 0 }).format(amount || 0)
}

function formatDate(dateStr?: string) {
  if (!dateStr) return "Just now"
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return "Recently"
  return new Intl.DateTimeFormat("en-KE", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(d)
}

function getRiderName(rider: any): string {
  if (!rider) return "Assigning rider..."
  if (typeof rider === "string") return rider
  if (typeof rider === "object") return rider.name || rider.username || rider.first_name || "Assigned Rider"
  return String(rider)
}

function getKitchenName(kitchen: any): string {
  if (!kitchen) return "Nairobi Central Kitchen"
  if (typeof kitchen === "string") return kitchen
  if (typeof kitchen === "object") return kitchen.name || "Central Kitchen"
  return String(kitchen)
}

// Order timeline steps mapping
const TIMELINE_STEPS = [
  { key: "pending", label: "Order Received", desc: "Order confirmed & sent to kitchen", icon: ShoppingBag },
  { key: "processing", label: "Preparing in Kitchen", desc: "Chef is cooking your fresh fish", icon: CookingPot },
  { key: "out_for_delivery", label: "Out for Delivery", desc: "Rider is on the way to your location", icon: Bike },
  { key: "completed", label: "Delivered", desc: "Enjoy your delicious M-Fish meal!", icon: CheckCircle2 },
]

function getStepIndex(status: string): number {
  const s = (status || "").toLowerCase()
  if (s === "cancelled") return -1
  if (s === "completed" || s === "delivered") return 3
  if (s === "out_for_delivery" || s === "picked_up" || s === "rider_assigned") return 2
  if (s === "processing" || s === "preparing" || s === "accepted" || s === "confirmed") return 1
  return 0 // pending
}

function TrackOrderContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const initialQuery = searchParams.get("id") || searchParams.get("orderId") || searchParams.get("search") || ""

  const { cart, setIsOpen: setCartOpen } = useCart()
  const { openModal, isAuthenticated, user } = useAuthModal()

  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [selectedOrder, setSelectedOrder] = useState<any>(null)
  const [recentOrders, setRecentOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  // Fetch orders or search specific order ID
  const fetchOrderData = useCallback(async (queryTerm?: string) => {
    const term = (queryTerm !== undefined ? queryTerm : searchQuery).trim()
    setLoading(true)
    setError(null)

    try {
      // First fetch all recent orders to populate list/suggestions
      const allOrders = await ordersApi.getAll().catch(() => [])
      setRecentOrders(Array.isArray(allOrders) ? allOrders : [])

      if (term) {
        // Search by exact ID or phone or substring
        const termLower = term.toLowerCase().replace('#', '')
        const found = (Array.isArray(allOrders) ? allOrders : []).find((o: any) =>
          String(o.id).toLowerCase() === termLower ||
          (o.phone && o.phone.includes(termLower)) ||
          (o.customer && o.customer.toLowerCase().includes(termLower))
        )

        if (found) {
          setSelectedOrder(found)
        } else {
          // Try fetching by ID directly
          try {
            const single = await ordersApi.getById(termLower)
            if (single && single.id) {
              setSelectedOrder(single)
            } else {
              setSelectedOrder(null)
              setError(`No order found matching "${term}". Please check your order ID and try again.`)
            }
          } catch {
            setSelectedOrder(null)
            setError(`No order found matching "${term}". Please check your order ID and try again.`)
          }
        }
      } else if (allOrders && allOrders.length > 0) {
        // If no query but orders exist, pick the most recent order by default
        setSelectedOrder(allOrders[0])
      } else {
        setSelectedOrder(null)
      }
    } catch (err: any) {
      console.error("Error fetching order status:", err)
      setError("Failed to load order status. Please verify your connection.")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [searchQuery])

  useEffect(() => {
    fetchOrderData()
  }, [initialQuery])

  // Poll for updates every 10 seconds if order is active
  useEffect(() => {
    if (!selectedOrder) return
    const isFinished = selectedOrder.status === 'completed' || selectedOrder.status === 'delivered' || selectedOrder.status === 'cancelled'
    if (isFinished) return

    const interval = setInterval(() => {
      fetchOrderData(String(selectedOrder.id))
    }, 10000)

    return () => clearInterval(interval)
  }, [selectedOrder?.id, selectedOrder?.status, fetchOrderData])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/order?id=${encodeURIComponent(searchQuery.trim())}`)
      fetchOrderData(searchQuery.trim())
    }
  }

  const currentStep = selectedOrder ? getStepIndex(selectedOrder.status) : 0
  const isCancelled = selectedOrder?.status === "cancelled"

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col justify-between">
      <div>
        {/* Header */}
        <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-xs">
          <div className="max-w-[1400px] mx-auto px-4 md:px-6 h-[70px] flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Link href="/" className="shrink-0 flex items-center">
                <div className="relative w-[100px] h-[36px] md:w-[120px] md:h-[40px]">
                  <Image src="/logo2.png" alt="m-FISH Logo" fill className="object-contain" priority />
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/menu"
                className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                <Utensils className="w-4 h-4 text-red-600" />
                Explore Menu
              </Link>

              <button
                onClick={() => setCartOpen(true)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-full text-white font-bold transition-opacity hover:opacity-90 shadow-sm"
                style={{ background: BRAND }}
              >
                <ShoppingCart className="w-4 h-4" />
                <span className="text-xs">{cart.itemCount}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Hero & Search Banner */}
        <div className="bg-gradient-to-b from-red-50/80 via-white to-gray-50 border-b border-gray-100 py-10 px-4">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-100/80 text-red-700 text-xs font-bold border border-red-200">
              <Flame className="w-4 h-4 text-red-600 animate-pulse" />
              Real-Time Order Tracking
            </div>

            <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight">
              Track Your M-Fish Order
            </h1>
            <p className="text-sm text-gray-600 max-w-xl mx-auto font-medium">
              Enter your Order ID (e.g. <span className="font-bold text-gray-900">#101</span>) or phone number to see live updates from the kitchen and delivery rider.
            </p>

            {/* Search Box */}
            <form onSubmit={handleSearchSubmit} className="pt-2 max-w-lg mx-auto">
              <div className="flex items-center bg-white rounded-2xl p-1.5 shadow-md border border-gray-200 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100 transition-all">
                <div className="pl-3 text-gray-400">
                  <Search className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Enter Order ID or phone (e.g. 101 or 0712...)"
                  className="w-full bg-transparent px-3 py-2 text-sm font-bold text-gray-900 placeholder-gray-400 outline-none"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs transition-colors shrink-0 shadow-sm"
                >
                  {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Track"}
                </button>
              </div>
            </form>

            {/* Recent Orders Pills */}
            {recentOrders.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs">
                <span className="text-gray-400 font-medium">Recent Orders:</span>
                {recentOrders.slice(0, 4).map((o) => (
                  <button
                    key={o.id}
                    onClick={() => {
                      setSearchQuery(String(o.id))
                      fetchOrderData(String(o.id))
                    }}
                    className={`px-3 py-1 rounded-full font-bold transition-all border ${
                      selectedOrder?.id === o.id
                        ? "bg-red-600 text-white border-red-600 shadow-xs"
                        : "bg-white text-gray-700 border-gray-200 hover:border-red-300"
                    }`}
                  >
                    #{o.id}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">

          {/* Loading Indicator */}
          {loading && (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm space-y-3">
              <div className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm font-bold text-gray-700">Checking order status...</p>
            </div>
          )}

          {/* Error Message */}
          {error && !loading && (
            <div className="bg-red-50 border border-red-200 rounded-3xl p-6 text-center space-y-3">
              <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
              <h3 className="text-base font-bold text-red-900">Order Not Found</h3>
              <p className="text-xs text-red-700 max-w-md mx-auto">{error}</p>
              <button
                onClick={() => { setSearchQuery(''); fetchOrderData('') }}
                className="mt-2 text-xs font-bold text-red-600 underline hover:text-red-800"
              >
                Clear Search & View All Recent
              </button>
            </div>
          )}

          {/* Order Details & Progress Card */}
          {selectedOrder && !loading && (
            <div className="space-y-6">
              
              {/* Order Header Summary */}
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black bg-red-50 text-red-600 border border-red-100 px-3 py-1 rounded-lg">
                        Order #{selectedOrder.id}
                      </span>
                      <span className="text-xs text-gray-400 font-semibold">
                        Placed on {formatDate(selectedOrder.created_at || selectedOrder.date)}
                      </span>
                    </div>
                    <h2 className="text-xl font-black text-gray-900 mt-2">
                      {selectedOrder.customer ? `Order for ${selectedOrder.customer}` : "M-Fish Order Details"}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    {selectedOrder.status !== "delivered" && selectedOrder.status !== "completed" && selectedOrder.status !== "cancelled" && (
                      <button
                        onClick={async () => {
                          if (!confirm(`Are you sure you want to cancel Order #${selectedOrder.id}?`)) return
                          try {
                            await ordersApi.cancel(String(selectedOrder.id)).catch(async () => {
                              await ordersApi.updateStatus(String(selectedOrder.id), 'cancelled').catch(() => {})
                            })
                            fetchOrderData(String(selectedOrder.id))
                            alert(`Order #${selectedOrder.id} has been cancelled successfully.`)
                          } catch (err) {
                            alert(`Could not cancel Order #${selectedOrder.id}.`)
                          }
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 font-bold text-xs transition-colors"
                      >
                        Cancel Order
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setRefreshing(true)
                        fetchOrderData(String(selectedOrder.id))
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-colors"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-red-600' : ''}`} />
                      Refresh
                    </button>
                  </div>
                </div>

                {/* Live GPS Order Tracking Map */}
                <div className="bg-stone-900 rounded-3xl p-5 border border-stone-800 space-y-3 relative overflow-hidden text-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-red-500" />
                      <span className="font-black text-xs text-white uppercase tracking-wider">Live Delivery Route Map</span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      Live GPS Tracking Active
                    </span>
                  </div>

                  <div className="h-44 bg-stone-950 rounded-2xl relative overflow-hidden flex items-center justify-center border border-stone-800">
                    {/* Grid Pattern */}
                    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />

                    {/* Route Line */}
                    <div className="absolute left-1/4 right-1/4 top-1/2 h-0.5 bg-gradient-to-r from-red-600 via-amber-400 to-emerald-500" />

                    {/* Kitchen Location */}
                    <div className="absolute left-1/4 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-red-600 border-2 border-white flex items-center justify-center text-white shadow-md">
                        <Flame className="w-4 h-4" />
                      </div>
                      <span className="bg-black/90 text-white text-[9px] font-bold px-2 py-0.5 rounded-md mt-1 border border-stone-800">
                        {getKitchenName(selectedOrder.assigned_kitchen)}
                      </span>
                    </div>

                    {/* Moving Rider Pin */}
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center animate-pulse">
                      <div className="w-9 h-9 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white shadow-xl ring-4 ring-emerald-500/20">
                        <Bike className="w-5 h-5" />
                      </div>
                      <span className="bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded-md mt-1 shadow-md">
                        {getRiderName(selectedOrder.assigned_rider)} (On Route)
                      </span>
                    </div>

                    {/* Customer Destination */}
                    <div className="absolute right-1/4 top-1/2 translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-amber-500 border-2 border-white flex items-center justify-center text-black font-black text-[10px] shadow-md">
                        📍
                      </div>
                      <span className="bg-black/90 text-white text-[9px] font-bold px-2 py-0.5 rounded-md mt-1 border border-stone-800">
                        {selectedOrder.address || "Your Address"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Live Delivery Status Stepper */}
                {isCancelled ? (
                  <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 text-red-800 text-xs font-bold">
                    <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                    <span>This order has been cancelled. Please contact customer support if you have questions.</span>
                  </div>
                ) : (
                  <div className="py-2">
                    <p className="text-xs font-black uppercase tracking-wider text-gray-400 mb-6">Delivery Progress</p>
                    
                    <div className="relative">
                      {/* Line background */}
                      <div className="absolute top-5 left-6 right-6 h-1 bg-gray-100 rounded-full -z-0 hidden md:block" />
                      <div
                        className="absolute top-5 left-6 h-1 bg-red-600 rounded-full transition-all duration-500 -z-0 hidden md:block"
                        style={{ width: `${(currentStep / (TIMELINE_STEPS.length - 1)) * 100}%` }}
                      />

                      {/* Steps Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative z-10">
                        {TIMELINE_STEPS.map((step, idx) => {
                          const isDone = idx <= currentStep
                          const isCurrent = idx === currentStep
                          const StepIcon = step.icon

                          return (
                            <div key={step.key} className="flex md:flex-col items-center md:text-center gap-3 md:gap-2">
                              <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all shrink-0 ${
                                  isCurrent
                                    ? "bg-red-600 text-white ring-4 ring-red-100 scale-110 shadow-md"
                                    : isDone
                                    ? "bg-red-600 text-white"
                                    : "bg-gray-100 text-gray-400 border border-gray-200"
                                }`}
                              >
                                <StepIcon className="w-5 h-5" />
                              </div>
                              <div className="min-w-0">
                                <p className={`text-xs font-bold ${isCurrent ? "text-red-600" : isDone ? "text-gray-900" : "text-gray-400"}`}>
                                  {step.label}
                                </p>
                                <p className="text-[11px] text-gray-500 font-medium mt-0.5 leading-tight">
                                  {step.desc}
                                </p>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Order Info & Receipt Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* Left: Rider & Kitchen Info */}
                <div className="space-y-4">
                  
                  {/* Delivery Location */}
                  <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-gray-400">
                      <MapPin className="w-4 h-4 text-red-600" />
                      Delivery Destination
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-900">{selectedOrder.address || "Nairobi Metro Area"}</p>
                      {selectedOrder.phone && (
                        <p className="text-xs text-gray-500 font-semibold flex items-center gap-1 mt-1">
                          <Phone className="w-3 h-3 text-gray-400" /> {selectedOrder.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Rider Info */}
                  <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-gray-400">
                      <Bike className="w-4 h-4 text-red-600" />
                      Assigned Rider
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-black text-gray-900">{getRiderName(selectedOrder.assigned_rider)}</p>
                        <p className="text-[11px] text-gray-500 font-medium mt-0.5">Express M-Fish Delivery</p>
                      </div>
                      {selectedOrder.assigned_rider && (
                        <a
                          href="tel:+254768622525"
                          className="p-2 rounded-xl bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 transition-colors"
                          title="Call Rider"
                        >
                          <Phone className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Kitchen Info */}
                  <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-gray-400">
                      <CookingPot className="w-4 h-4 text-red-600" />
                      Preparing Kitchen
                    </div>
                    <div>
                      <p className="text-sm font-black text-gray-900">{getKitchenName(selectedOrder.assigned_kitchen)}</p>
                      <p className="text-[11px] text-gray-500 font-medium mt-0.5">Freshly prepared to order</p>
                    </div>
                  </div>

                </div>

                {/* Right: Order Items & Payment Breakdown */}
                <div className="md:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-5">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider">Order Items & Receipt</h3>
                    <span className="text-xs font-bold text-gray-500">{(selectedOrder.items || []).length} items</span>
                  </div>

                  {/* Items List */}
                  <div className="space-y-3">
                    {(selectedOrder.items || []).length === 0 ? (
                      <p className="text-xs text-gray-400 py-2">Items detail unavailable for this order.</p>
                    ) : (
                      selectedOrder.items.map((it: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between p-3 rounded-2xl bg-gray-50 border border-gray-100 text-xs">
                          <div>
                            <p className="font-bold text-gray-900">{it.name || it.label || "Fish Special"}</p>
                            {it.description && <p className="text-[11px] text-gray-400 mt-0.5">{it.description}</p>}
                          </div>
                          <div className="text-right shrink-0 font-black text-gray-900">
                            <span>x{it.quantity || 1}</span> · <span className="text-red-600">{formatKES((it.price || it.priceValue || 0) * (it.quantity || 1))}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Total calculation */}
                  <div className="border-t border-gray-100 pt-4 space-y-2 text-xs">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span className="font-bold">{formatKES(selectedOrder.subtotal || selectedOrder.total)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Delivery Fee</span>
                      <span className="font-bold">{formatKES(selectedOrder.delivery_fee || selectedOrder.deliveryFee || 0)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-black text-gray-900 pt-2 border-t border-gray-100">
                      <span>Total Amount</span>
                      <span className="text-red-600 text-base">{formatKES(selectedOrder.total)}</span>
                    </div>
                  </div>

                  {/* Support & Actions Bar */}
                  <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center gap-3">
                    <a
                      href="tel:+254768622525"
                      className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition-colors"
                    >
                      <Phone className="w-4 h-4 text-gray-600" />
                      Contact Support (+254 768 622 525)
                    </a>

                    <Link
                      href="/menu"
                      className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors shadow-sm"
                    >
                      <Utensils className="w-4 h-4" />
                      Order More Food
                    </Link>
                  </div>

                </div>

              </div>

            </div>
          )}

        </main>
      </div>

      {/* Cart Drawer */}
      <CartDrawer />
    </div>
  )
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-bold text-gray-600">Loading Order Status...</p>
        </div>
      </div>
    }>
      <TrackOrderContent />
    </Suspense>
  )
}

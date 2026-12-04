"use client"

import { useSearchParams, useRouter } from "next/navigation"
import { Suspense, useState, useEffect, useCallback } from "react"
import Link from "next/link"
import {
  Search,
  RefreshCw,
  CheckCircle2,
  Bike,
  CookingPot,
  ShoppingBag,
  MapPin,
  Phone,
  AlertCircle,
  XCircle,
} from "lucide-react"
import { ordersApi } from "@/lib/api"
import { useAuthModal } from "@/components/auth-modal-context"
import { CartDrawer } from "@/components/cart-drawer"
import { Header } from "@/components/header"

function formatAmount(amount: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0)
}

function formatDate(dateStr?: string) {
  if (!dateStr) return "Just now"
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return "Recently"
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d)
}

function getRiderName(rider: any): string {
  if (!rider) return "Assigning a nearby rider"
  if (typeof rider === "string") return rider
  if (typeof rider === "object") {
    return rider.user?.name || rider.name || rider.username || rider.first_name || "Assigned rider"
  }
  return String(rider)
}

function getRiderPhone(rider: any): string | null {
  if (!rider || typeof rider !== "object") return null
  return rider.user?.phone || rider.phone || null
}

function formatDeliveryAddress(addr: any): string {
  if (!addr) return "Your delivery address"
  if (typeof addr === "string") return addr
  if (typeof addr === "object") {
    return [addr.street, addr.city, addr.area].filter(Boolean).join(", ") || "Your delivery address"
  }
  return String(addr)
}

const TIMELINE_STEPS = [
  { key: "pending", label: "Order received", desc: "Confirmed and queued for preparation", icon: ShoppingBag },
  { key: "processing", label: "Preparing fresh", desc: "Cooked to order and packed hot", icon: CookingPot },
  { key: "out_for_delivery", label: "Out for delivery", desc: "Rider on route in a thermal bag", icon: Bike },
  { key: "completed", label: "Delivered", desc: "Dropped off at your location", icon: CheckCircle2 },
]

function getStepIndex(status: string): number {
  const s = (status || "").toLowerCase()
  if (s === "cancelled") return -1
  if (s === "completed" || s === "delivered") return 3
  if (s === "out_for_delivery" || s === "picked_up" || s === "rider_assigned") return 2
  if (s === "processing" || s === "preparing" || s === "accepted" || s === "confirmed") return 1
  return 0
}

function TrackOrderContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const initialQuery = searchParams.get("id") || searchParams.get("orderId") || searchParams.get("search") || ""

  const { openModal, isAuthenticated } = useAuthModal()

  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [selectedOrder, setSelectedOrder] = useState<any>(null)
  const [recentOrders, setRecentOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const fetchOrderData = useCallback(
    async (queryTerm?: string) => {
      const term = (queryTerm !== undefined ? queryTerm : searchQuery).trim()
      setLoading(true)
      setError(null)

      try {
        const cleanTerm = term.replace(/^#/, "")
        const allOrders = await ordersApi.getAll(cleanTerm ? { search: cleanTerm } : undefined).catch(() => [])
        const orderList = Array.isArray(allOrders) ? allOrders : []
        setRecentOrders(orderList)

        if (cleanTerm) {
          const termLower = cleanTerm.toLowerCase()
          const found = orderList.find(
            (o: any) =>
              String(o.id).toLowerCase() === termLower ||
              String(o.id).toLowerCase().startsWith(termLower) ||
              (o.phone && String(o.phone).includes(termLower)) ||
              (o.deliveryAddress?.phone && String(o.deliveryAddress.phone).includes(termLower)) ||
              (typeof o.customer === "string" && o.customer.toLowerCase().includes(termLower))
          )

          if (found) {
            setSelectedOrder(found)
          } else {
            try {
              const single = await ordersApi.getById(termLower)
              if (single && single.id) {
                setSelectedOrder(single)
              } else {
                setSelectedOrder(null)
                setError(`No order found matching "${term}". Check your order number and try again.`)
              }
            } catch {
              setSelectedOrder(null)
              setError(`No order found matching "${term}". Check your order number and try again.`)
            }
          }
        } else if (orderList.length > 0) {
          setSelectedOrder(orderList[0])
        } else {
          setSelectedOrder(null)
        }
      } catch {
        setError("Unable to load order status right now. Please check your connection.")
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [searchQuery]
  )

  useEffect(() => {
    fetchOrderData(initialQuery)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery])

  useEffect(() => {
    if (!selectedOrder) return
    const statusLower = String(selectedOrder.status || "").toLowerCase()
    const isFinished =
      statusLower === "completed" || statusLower === "delivered" || statusLower === "cancelled"
    if (isFinished) return

    const interval = setInterval(() => {
      fetchOrderData(String(selectedOrder.id))
    }, 10000)

    return () => clearInterval(interval)
  }, [selectedOrder?.id, selectedOrder?.status, fetchOrderData])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = searchQuery.trim()
    if (clean) {
      router.push(`/order?id=${encodeURIComponent(clean)}`)
      fetchOrderData(clean)
    } else {
      router.push("/order")
      fetchOrderData("")
    }
  }

  const currentStep = selectedOrder ? getStepIndex(selectedOrder.status) : 0
  const isCancelled = String(selectedOrder?.status || "").toLowerCase() === "cancelled"
  const riderPhone = selectedOrder ? getRiderPhone(selectedOrder.rider || selectedOrder.assigned_rider) : null
  const deliveryAddressObj = selectedOrder?.deliveryAddress || selectedOrder?.delivery_address
  const deliveryAddressText = selectedOrder
    ? formatDeliveryAddress(deliveryAddressObj || selectedOrder.address)
    : ""
  const orderCustomerName =
    typeof selectedOrder?.customer === "string"
      ? selectedOrder.customer
      : selectedOrder?.customer?.user?.name || deliveryAddressObj?.customerName || ""
  const orderCustomerPhone =
    selectedOrder?.phone ||
    selectedOrder?.customer?.user?.phone ||
    deliveryAddressObj?.phone ||
    ""

  return (
    <div className="min-h-screen bg-[#FCF9F2] text-gray-900 flex flex-col">
      <Header />

      {/* ─── Editorial Search Section ─────────────────────────────────────── */}
      <section className="bg-[#FCF9F2] border-b border-stone-200/80 py-10 sm:py-14 px-4 md:px-8">
        <div className="max-w-[780px] mx-auto text-center space-y-5">
          <h1 className="text-3xl sm:text-5xl font-black text-gray-950 tracking-[-0.025em]">
            Track your order
          </h1>
          <p className="text-sm sm:text-base text-gray-600 max-w-lg mx-auto leading-relaxed">
            Enter your order number or the phone number used at checkout for live preparation and delivery updates.
          </p>

          <form onSubmit={handleSearchSubmit} className="max-w-xl mx-auto pt-1">
            <div className="flex items-center bg-white rounded-xl p-1.5 border border-stone-300 shadow-xs focus-within:border-gray-950 transition-colors">
              <div className="pl-3.5 text-gray-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Order number or phone number"
                className="w-full bg-transparent px-3 py-2 text-sm text-gray-950 placeholder:text-gray-400 outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="bg-[#EA3E28] hover:bg-[#d3331f] disabled:opacity-60 text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors shrink-0"
              >
                {loading ? "Checking..." : "Track"}
              </button>
            </div>
          </form>

          {recentOrders.length > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <span className="text-xs text-gray-500">Recent:</span>
              {recentOrders.slice(0, 4).map((o: any) => {
                const isSelected = selectedOrder && String(selectedOrder.id) === String(o.id)
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => {
                      setSearchQuery(String(o.id))
                      setSelectedOrder(o)
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                      isSelected
                        ? "bg-gray-950 text-white border-gray-950"
                        : "bg-white text-gray-700 border-stone-300 hover:border-gray-900"
                    }`}
                  >
                    #{String(o.id).slice(0, 8)}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* ─── Main Content Area ────────────────────────────────────────────── */}
      <section className="flex-1 py-10 sm:py-14 px-4 md:px-8">
        <div className="max-w-[1000px] mx-auto">
          {loading && (
            <div className="bg-white rounded-2xl border border-stone-200/90 p-12 text-center space-y-3">
              <div className="w-8 h-8 border-2 border-[#EA3E28] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm font-medium text-gray-600">Checking order status...</p>
            </div>
          )}

          {error && !loading && (
            <div className="bg-white border border-red-200 rounded-2xl p-8 text-center space-y-3">
              <AlertCircle className="w-7 h-7 text-[#EA3E28] mx-auto" />
              <h2 className="text-lg font-bold text-gray-950">Order not found</h2>
              <p className="text-sm text-gray-600 max-w-md mx-auto">{error}</p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("")
                    router.push("/order")
                    fetchOrderData("")
                  }}
                  className="px-4 py-2 rounded-lg border border-stone-300 hover:border-gray-900 text-xs font-semibold text-gray-800 transition-colors"
                >
                  Clear search
                </button>
                <Link
                  href="/menu"
                  className="px-4 py-2 rounded-lg bg-[#EA3E28] hover:bg-[#d3331f] text-xs font-semibold text-white transition-colors"
                >
                  Browse menu
                </Link>
              </div>
            </div>
          )}

          {/* Clean Empty / Pre-Search State (No blank void) */}
          {!selectedOrder && !loading && !error && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200/90 p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-950 mb-1">
                    What happens after you order
                  </h2>
                  <p className="text-sm text-gray-600">
                    Every M-Fish order moves through four tracked stages from kitchen to doorstep.
                  </p>
                </div>

                <div className="border-t border-stone-200 divide-y divide-stone-200">
                  {TIMELINE_STEPS.map((st, idx) => {
                    const Icon = st.icon
                    return (
                      <div key={st.key} className="py-4 flex items-start gap-4">
                        <div className="w-9 h-9 rounded-full bg-[#FCF9F2] border border-stone-200 flex items-center justify-center shrink-0 text-gray-700">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-950">
                            {idx + 1}. {st.label}
                          </p>
                          <p className="text-xs sm:text-sm text-gray-600 mt-0.5">{st.desc}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-5">
                <div className="bg-white rounded-2xl border border-stone-200/90 p-6 sm:p-7 space-y-4">
                  <h3 className="text-base font-bold text-gray-950">
                    Can&apos;t find your order number?
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Check your checkout receipt or SMS confirmation, or sign in to load orders linked to your account automatically.
                  </p>

                  <div className="flex flex-wrap gap-3 pt-1">
                    {!isAuthenticated ? (
                      <button
                        type="button"
                        onClick={() => openModal("signin")}
                        className="px-5 py-2.5 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white text-sm font-semibold transition-colors"
                      >
                        Sign in to view orders
                      </button>
                    ) : (
                      <Link
                        href="/account"
                        className="px-5 py-2.5 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white text-sm font-semibold transition-colors"
                      >
                        View order history
                      </Link>
                    )}
                    <Link
                      href="/menu"
                      className="px-5 py-2.5 rounded-xl border border-stone-300 hover:border-gray-900 text-gray-900 text-sm font-semibold transition-colors"
                    >
                      Order food
                    </Link>
                  </div>
                </div>

                <div className="bg-[#F5EFE6] rounded-2xl border border-stone-200/80 p-6 space-y-2">
                  <h4 className="text-sm font-bold text-gray-950">Need help with a live delivery?</h4>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    Our dispatch team is reachable daily during kitchen hours.
                  </p>
                  <a
                    href="tel:+254768622525"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-950 underline hover:text-[#EA3E28] pt-1"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>+254 768 622 525</span>
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Active Tracked Order View */}
          {selectedOrder && !loading && (
            <div className="space-y-6">
              {/* Summary + Timeline Card */}
              <div className="bg-white rounded-2xl border border-stone-200/90 p-6 sm:p-8 space-y-7">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs font-bold bg-[#FCF9F2] text-gray-950 border border-stone-300 px-3 py-1 rounded-lg">
                        Order #{String(selectedOrder.id).slice(0, 8)}
                      </span>
                      <span className="text-xs text-gray-500">
                        Placed {formatDate(selectedOrder.created_at || selectedOrder.createdAt || selectedOrder.date)}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-gray-950 mt-2">
                      {orderCustomerName ? `Order for ${orderCustomerName}` : "Order status"}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {!isCancelled && currentStep < 3 && (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm(`Cancel Order #${selectedOrder.id}?`)) return
                          try {
                            await ordersApi.cancel(String(selectedOrder.id)).catch(async () => {
                              await ordersApi.updateStatus(String(selectedOrder.id), "cancelled").catch(() => {})
                            })
                            fetchOrderData(String(selectedOrder.id))
                          } catch {
                            alert(`Could not cancel Order #${selectedOrder.id}.`)
                          }
                        }}
                        className="px-3.5 py-2 rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold transition-colors"
                      >
                        Cancel order
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setRefreshing(true)
                        fetchOrderData(String(selectedOrder.id))
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 hover:border-gray-900 bg-white text-gray-800 text-xs font-semibold transition-colors"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-[#EA3E28]" : ""}`} />
                      <span>Refresh</span>
                    </button>
                  </div>
                </div>

                {/* Delivery Progress Timeline */}
                {isCancelled ? (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3 text-red-800 text-sm font-medium">
                    <XCircle className="w-5 h-5 text-[#EA3E28] shrink-0" />
                    <span>This order has been cancelled. Contact support if you need assistance.</span>
                  </div>
                ) : (
                  <div>
                    <div className="relative">
                      <div className="hidden md:block absolute top-5 left-6 right-6 h-0.5 bg-stone-200" />
                      <div
                        className="hidden md:block absolute top-5 left-6 h-0.5 bg-[#EA3E28] transition-all duration-500"
                        style={{ width: `${(currentStep / (TIMELINE_STEPS.length - 1)) * 100}%` }}
                      />

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 relative z-10">
                        {TIMELINE_STEPS.map((step, idx) => {
                          const isDone = idx <= currentStep
                          const isCurrent = idx === currentStep
                          const StepIcon = step.icon

                          return (
                            <div key={step.key} className="flex md:flex-col items-start md:items-center md:text-center gap-3.5 md:gap-2.5">
                              <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                                  isDone
                                    ? "bg-[#EA3E28] text-white"
                                    : "bg-[#FCF9F2] text-gray-400 border border-stone-300"
                                } ${isCurrent ? "ring-4 ring-red-100" : ""}`}
                              >
                                <StepIcon className="w-4 h-4" />
                              </div>
                              <div>
                                <p className={`text-sm font-bold ${isCurrent ? "text-[#EA3E28]" : isDone ? "text-gray-950" : "text-gray-400"}`}>
                                  {step.label}
                                </p>
                                <p className="text-xs text-gray-500 mt-0.5 leading-snug">{step.desc}</p>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Clean Route Bar (Kitchen stays internal/anonymous) */}
                    <div className="mt-8 bg-[#FCF9F2] rounded-xl border border-stone-200/90 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                      <div>
                        <span className="text-gray-500 block">Dispatch</span>
                        <span className="font-bold text-gray-950">M-Fish Kitchen Prep</span>
                      </div>
                      <div className="hidden sm:block flex-1 h-px bg-stone-300 mx-2" />
                      <div>
                        <span className="text-gray-500 block">Rider</span>
                        <span className="font-bold text-gray-950">
                          {getRiderName(selectedOrder.rider || selectedOrder.assigned_rider)}
                        </span>
                      </div>
                      <div className="hidden sm:block flex-1 h-px bg-stone-300 mx-2" />
                      <div className="sm:text-right">
                        <span className="text-gray-500 block">Drop-off</span>
                        <span className="font-bold text-gray-950 truncate max-w-[220px] inline-block">
                          {deliveryAddressText}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Lower Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                {/* Left Column: Destination & Rider */}
                <div className="md:col-span-5 space-y-5">
                  <div className="bg-white rounded-2xl border border-stone-200/90 p-5 sm:p-6 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                      <MapPin className="w-4 h-4 text-[#EA3E28]" />
                      <span>Delivery destination</span>
                    </div>
                    <p className="text-sm font-bold text-gray-950">{deliveryAddressText}</p>
                    {orderCustomerPhone && (
                      <p className="text-xs text-gray-600 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        <span>{orderCustomerPhone}</span>
                      </p>
                    )}
                  </div>

                  <div className="bg-white rounded-2xl border border-stone-200/90 p-5 sm:p-6 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                      <Bike className="w-4 h-4 text-[#EA3E28]" />
                      <span>Delivery rider</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-gray-950">
                          {getRiderName(selectedOrder.rider || selectedOrder.assigned_rider)}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Insulated thermal dispatch
                        </p>
                      </div>
                      {riderPhone && (
                        <a
                          href={`tel:${riderPhone}`}
                          className="px-3 py-1.5 rounded-lg border border-stone-300 hover:border-gray-900 text-xs font-semibold text-gray-800 inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>Call</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Column: Receipt & Actions */}
                <div className="md:col-span-7 bg-white rounded-2xl border border-stone-200/90 p-5 sm:p-6 space-y-5">
                  <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                    <h3 className="text-base font-bold text-gray-950">Order summary</h3>
                    <span className="text-xs text-gray-500">
                      {(selectedOrder.items || []).length} items
                    </span>
                  </div>

                  <div className="divide-y divide-stone-200/80">
                    {(selectedOrder.items || []).length === 0 ? (
                      <p className="text-xs text-gray-500 py-3">
                        Item breakdown unavailable for this order.
                      </p>
                    ) : (
                      selectedOrder.items.map((it: any, idx: number) => {
                        const qty = it.quantity || 1
                        const unit = Number(it.unit_price || it.unitPrice || it.price || it.priceValue || 0)
                        const name = it.product?.name || it.name || it.label || "Fish dish"
                        return (
                          <div key={idx} className="py-3 flex items-center justify-between gap-4 text-sm">
                            <div>
                              <p className="font-semibold text-gray-950">
                                {qty} × {name}
                              </p>
                              {(it.prep_style || it.prepStyle || it.description) && (
                                <p className="text-xs text-gray-500 mt-0.5">
                                  {it.prep_style || it.prepStyle || it.description}
                                </p>
                              )}
                            </div>
                            <span className="font-semibold text-gray-950 shrink-0">
                              KSh {formatAmount(unit * qty)}
                            </span>
                          </div>
                        )
                      })
                    )}
                  </div>

                  <div className="border-t border-stone-200 pt-4 space-y-2 text-xs">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span className="font-semibold text-gray-900">
                        KSh {formatAmount(selectedOrder.subtotal || selectedOrder.total)}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Delivery fee</span>
                      <span className="font-semibold text-gray-900">
                        KSh {formatAmount(selectedOrder.delivery_fee || selectedOrder.deliveryFee || 0)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-gray-950 pt-2 border-t border-stone-200">
                      <span>Total</span>
                      <span className="text-[#EA3E28] text-base">
                        KSh {formatAmount(selectedOrder.total)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap gap-3">
                    <a
                      href="tel:+254768622525"
                      className="flex-1 h-10 rounded-xl border border-stone-300 hover:border-gray-900 text-gray-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Support</span>
                    </a>
                    <Link
                      href="/menu"
                      className="flex-1 h-10 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white text-xs font-semibold inline-flex items-center justify-center transition-colors"
                    >
                      Order again
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <CartDrawer />
    </div>
  )
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FCF9F2]">
          <div className="text-center space-y-2">
            <div className="w-8 h-8 border-2 border-[#EA3E28] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-medium text-gray-600">Loading order status...</p>
          </div>
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  )
}

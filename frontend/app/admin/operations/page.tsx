"use client"

import { useState, useEffect, useCallback } from "react"
import {
  RefreshCw, X, Phone, MapPin, Clock, Bike, CreditCard,
  AlertTriangle, MessageSquare, RotateCcw, UserX, User,
  UtensilsCrossed, Pencil, ChevronDown, CheckCircle2,
  ArrowRight, Search, Filter,
} from "lucide-react"
import { ordersApi } from "@/lib/api"

const fKES = (n: number) =>
  new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", minimumFractionDigits: 0 }).format(n)

const minsAgo = (d: string) =>
  d ? Math.floor((Date.now() - new Date(d).getTime()) / 60000) : 0

const getRiderName = (rider: any): string => {
  if (!rider) return ""
  if (typeof rider === "string") return rider
  if (typeof rider === "object") return rider.name || rider.username || rider.first_name || String(rider.id || "")
  return String(rider)
}

const COLUMNS = [
  { key: "pending",    label: "NEW",       color: "bg-amber-500",  light: "bg-amber-50 border-amber-200",   text: "text-amber-700" },
  { key: "processing", label: "PREPARING", color: "bg-blue-500",   light: "bg-blue-50 border-blue-200",     text: "text-blue-700" },
  { key: "ready",      label: "READY",     color: "bg-purple-500", light: "bg-purple-50 border-purple-200", text: "text-purple-700" },
  { key: "rider",      label: "RIDER",     color: "bg-indigo-500", light: "bg-indigo-50 border-indigo-200", text: "text-indigo-700" },
  { key: "delivering", label: "DELIVERY",  color: "bg-green-500",  light: "bg-green-50 border-green-200",   text: "text-green-700" },
]

// Map backend statuses to our Kanban columns
function mapStatus(status: string) {
  const map: Record<string, string> = {
    pending: "pending",
    processing: "processing",
    ready: "ready",
    assigned: "rider",
    out_for_delivery: "delivering",
    delivering: "delivering",
    completed: "completed",
    cancelled: "cancelled",
  }
  return map[status] || status
}

function OrderCard({ order, onClick }: { order: any; onClick: () => void }) {
  const dateStr = order.created_at || order.date || ""
  const m = minsAgo(dateStr)
  const isUrgent = m > 25 && (order.status === "pending" || order.status === "processing")
  const isWarning = m > 15 && !isUrgent && (order.status === "pending" || order.status === "processing")

  return (
    <div
      onClick={onClick}
      className={`
        premium-card p-3.5 cursor-pointer hover:-translate-y-0.5
        ${isUrgent ? "border-red-300 ring-1 ring-red-200 bg-red-50/10" : isWarning ? "border-amber-200" : "hover:border-gray-300"}
      `}
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="text-sm font-bold text-gray-800">#{order.id}</p>
          {isUrgent && (
            <div className="flex items-center gap-1 mt-0.5">
              <AlertTriangle className="h-3 w-3 text-red-500" />
              <span className="text-[10px] font-semibold text-red-600">URGENT — {m}m</span>
            </div>
          )}
        </div>
        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${isUrgent ? "bg-red-100 text-red-600" : isWarning ? "bg-amber-100 text-amber-600" : "bg-gray-100 text-gray-500"}`}>
          {m}m ago
        </span>
      </div>

      <p className="text-xs font-medium text-gray-700 truncate mb-1">{order.customer || order.customer_name || "—"}</p>

      {order.phone && (
        <div className="flex items-center gap-1 mb-2">
          <Phone className="h-3 w-3 text-gray-400" />
          <span className="text-[10px] text-gray-500">{order.phone}</span>
        </div>
      )}

      {Array.isArray(order.items) && order.items.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-2 mb-2 space-y-0.5">
          {order.items.slice(0, 2).map((item: any, i: number) => (
            <div key={i} className="flex items-center justify-between">
              <span className="text-[10px] text-gray-600 truncate">{item.name || item.product_name}</span>
              <span className="text-[10px] font-semibold text-gray-700 ml-2">×{item.quantity || 1}</span>
            </div>
          ))}
          {order.items.length > 2 && (
            <p className="text-[10px] text-gray-400">+{order.items.length - 2} more</p>
          )}
        </div>
      )}

      <div className="flex items-center justify-between mt-2">
        <span className="text-xs font-bold text-gray-900">{fKES(Number(order.total) || 0)}</span>
        {order.assigned_rider && (
          <span className="text-[10px] text-green-600 flex items-center gap-0.5">
            <Bike className="h-3 w-3" />
            {getRiderName(order.assigned_rider).split(" ")[0]}
          </span>
        )}
      </div>
    </div>
  )
}

function OrderDetailModal({ order, onClose, onAction }: {
  order: any; onClose: () => void;
  onAction: (action: string, orderId: string) => void
}) {
  const [note, setNote] = useState("")
  const [showNoteInput, setShowNoteInput] = useState(false)
  const dateStr = order.created_at || order.date || ""
  const m = minsAgo(dateStr)

  const timeline = [
    { label: "Order placed", time: dateStr ? new Date(dateStr).toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" }) : "—", done: true },
    { label: "Kitchen accepted", time: order.status !== "pending" ? "Processing" : "—", done: order.status !== "pending" },
    { label: "Food ready", time: ["ready", "rider", "delivering", "completed"].includes(order.status) ? "Ready" : "—", done: ["ready", "rider", "delivering", "completed"].includes(order.status) },
    { label: "Rider picked up", time: ["rider", "delivering", "completed"].includes(order.status) ? "Picked up" : "—", done: ["rider", "delivering", "completed"].includes(order.status) },
    { label: "Delivered", time: order.status === "completed" ? "Done" : "—", done: order.status === "completed" },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="premium-card rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.08)] w-full max-w-2xl max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100 sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Order #{order.id}</h2>
            <p className="text-xs text-gray-500 mt-0.5">{m} minutes ago · {order.status}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-5">

          {/* Customer */}
          <div className="space-y-1">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Customer</p>
            <div className="bg-gray-50 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center">
                  <User className="h-4 w-4 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{order.customer || order.customer_name || "—"}</p>
                  <p className="text-xs text-gray-500">{order.phone || order.customer_phone || "No phone"}</p>
                </div>
              </div>
              {order.delivery_address && (
                <div className="flex items-start gap-2">
                  <MapPin className="h-3.5 w-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-gray-600">{order.delivery_address}</p>
                </div>
              )}
            </div>
          </div>

          {/* Payment */}
          <div className="space-y-1">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Payment</p>
            <div className="bg-gray-50 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-semibold text-gray-800">{order.payment_method || "M-Pesa"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Amount</span>
                <span className="text-sm font-bold text-gray-900">{fKES(Number(order.total) || 0)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Status</span>
                <span className={`text-xs font-semibold ${order.payment_status === "paid" ? "text-green-600" : "text-amber-600"}`}>
                  {order.payment_status || "Pending"}
                </span>
              </div>
              {order.payment_reference && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Ref</span>
                  <span className="text-xs font-mono text-gray-700">{order.payment_reference}</span>
                </div>
              )}
            </div>
          </div>

          {/* Products */}
          <div className="space-y-1">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Products</p>
            <div className="bg-gray-50 rounded-xl p-3.5 space-y-2">
              {Array.isArray(order.items) && order.items.length > 0 ? (
                order.items.map((item: any, i: number) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-xs text-gray-700">{item.name || item.product_name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-gray-500">×{item.quantity || 1}</span>
                      <span className="text-xs font-semibold text-gray-800">{fKES((item.price || 0) * (item.quantity || 1))}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-400">No items</p>
              )}
              <div className="border-t border-gray-200 pt-2 flex justify-between">
                <span className="text-xs font-semibold text-gray-700">Total</span>
                <span className="text-sm font-bold text-gray-900">{fKES(Number(order.total) || 0)}</span>
              </div>
            </div>
          </div>

          {/* Rider */}
          <div className="space-y-1">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Rider</p>
            <div className="bg-gray-50 rounded-xl p-3.5">
              {order.assigned_rider ? (
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                    <Bike className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{getRiderName(order.assigned_rider)}</p>
                    <p className="text-xs text-green-600">Active · On the way</p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-2">
                  <Bike className="h-6 w-6 text-gray-300 mx-auto mb-1" />
                  <p className="text-xs text-gray-400">No rider assigned</p>
                </div>
              )}
            </div>
          </div>

          {/* Timeline */}
          <div className="sm:col-span-2 space-y-1">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Timeline</p>
            <div className="bg-gray-50 rounded-xl p-3.5">
              <div className="flex items-center justify-between relative">
                {timeline.map((step, i) => (
                  <div key={i} className="flex flex-col items-center gap-1.5 flex-1 relative">
                    {i < timeline.length - 1 && (
                      <div className={`absolute left-1/2 top-3 w-full h-0.5 ${step.done && timeline[i + 1]?.done ? "bg-green-400" : "bg-gray-200"}`} />
                    )}
                    <div className={`relative z-10 h-6 w-6 rounded-full flex items-center justify-center ${step.done ? "bg-green-500" : "bg-gray-200"}`}>
                      {step.done ? <CheckCircle2 className="h-3.5 w-3.5 text-white" /> : <Clock className="h-3 w-3 text-gray-400" />}
                    </div>
                    <p className="text-[9px] text-center text-gray-600 font-medium leading-tight">{step.label}</p>
                    <p className="text-[9px] text-gray-400">{step.time}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Internal Note */}
        {showNoteInput && (
          <div className="px-5 pb-2">
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Add internal note..."
              className="w-full border border-gray-200 rounded-xl p-3 text-sm text-gray-700 resize-none focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              rows={2}
            />
            <div className="flex gap-2 mt-2">
              <button onClick={() => { setShowNoteInput(false); setNote("") }} className="flex-1 py-2 text-xs font-semibold text-gray-500 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">Cancel</button>
              <button onClick={() => { onAction("note", order.id); setShowNoteInput(false); setNote("") }} className="flex-1 py-2 text-xs font-semibold text-white bg-gray-800 rounded-lg hover:bg-gray-900 transition-colors">Save Note</button>
            </div>
          </div>
        )}

        {/* Admin Actions */}
        <div className="p-5 pt-0">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Admin Actions</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <button onClick={() => onAction("reassign", order.id)} className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors">
              <Bike className="h-3.5 w-3.5" /> Reassign Rider
            </button>
            <button onClick={() => onAction("cancel", order.id)} className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 transition-colors">
              <UserX className="h-3.5 w-3.5" /> Cancel Order
            </button>
            <button onClick={() => onAction("refund", order.id)} className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 transition-colors">
              <RotateCcw className="h-3.5 w-3.5" /> Refund
            </button>
            <button onClick={() => onAction("contact_customer", order.id)} className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-gray-700 bg-gray-50 hover:bg-gray-100 transition-colors">
              <Phone className="h-3.5 w-3.5" /> Contact Customer
            </button>
            <button onClick={() => onAction("contact_rider", order.id)} className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-green-700 bg-green-50 hover:bg-green-100 transition-colors">
              <Bike className="h-3.5 w-3.5" /> Contact Rider
            </button>
            <button onClick={() => onAction("contact_kitchen", order.id)} className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-orange-700 bg-orange-50 hover:bg-orange-100 transition-colors">
              <UtensilsCrossed className="h-3.5 w-3.5" /> Contact Kitchen
            </button>
            <button onClick={() => setShowNoteInput(true)} className="sm:col-span-3 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors">
              <Pencil className="h-3.5 w-3.5" /> Add Internal Note
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LiveOperationsPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null)
  const [search, setSearch] = useState("")
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10000)
    return () => clearInterval(t)
  }, [])

  const fetchData = useCallback(async () => {
    try {
      const data = await ordersApi.getAll()
      setOrders(Array.isArray(data) ? data : [])
    } catch { setOrders([]) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    fetchData()
    const t = setInterval(fetchData, 15000)
    return () => clearInterval(t)
  }, [fetchData])

  const handleAction = (action: string, orderId: string) => {
    console.log("Action:", action, "Order:", orderId)
    // TODO: wire to real API actions
    if (action === "cancel") {
      ordersApi.updateStatus(orderId, "cancelled").then(fetchData).catch(console.error)
    }
    setSelectedOrder(null)
  }

  const filteredOrders = orders.filter(o => {
    const q = search.toLowerCase()
    if (!q) return true
    return (
      String(o.id).includes(q) ||
      (o.customer || o.customer_name || "").toLowerCase().includes(q) ||
      (o.phone || "").includes(q)
    )
  })

  const activeOrders = filteredOrders.filter(o => !["completed", "cancelled"].includes(o.status))
  const activeCount = orders.filter(o => !["completed", "cancelled"].includes(o.status)).length

  const getColumnOrders = (colKey: string) =>
    activeOrders.filter(o => mapStatus(o.status) === colKey)

  return (
    <div className="space-y-5 pb-10">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Live Operations</h1>
            {activeCount > 0 && (
              <span className="flex items-center gap-1.5 bg-red-100 text-red-700 text-xs font-bold px-3 py-1 rounded-full">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                </span>
                {activeCount} active
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1 font-medium">Real-time order board · Auto-refreshes every 15s</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search orders..."
              className="pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent w-48 shadow-sm"
            />
          </div>
          <button
            onClick={() => { setLoading(true); fetchData() }}
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg px-4 py-2.5 shadow-sm hover:border-gray-300 transition-all"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-red-500" : "text-gray-400"}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-5 gap-2">
        {COLUMNS.map(col => {
          const count = getColumnOrders(col.key).length
          return (
            <div key={col.key} className={`border rounded-xl p-3 text-center ${col.light}`}>
              <p className={`text-xs font-bold ${col.text}`}>{col.label}</p>
              <p className={`text-2xl font-bold mt-1 ${col.text}`}>{count}</p>
              <p className={`text-[10px] ${col.text} opacity-70`}>{count === 1 ? "order" : "orders"}</p>
            </div>
          )
        })}
      </div>

      {/* Kanban Board */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="h-8 w-8 animate-spin text-red-400" />
        </div>
      ) : (
        <div className="grid grid-cols-5 gap-3 min-h-[500px]">
          {COLUMNS.map(col => {
            const colOrders = getColumnOrders(col.key)
            return (
              <div key={col.key} className="flex flex-col gap-2">
                {/* Column Header */}
                <div className={`flex items-center justify-between px-3 py-2 rounded-xl ${col.light} border`}>
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${col.color}`} />
                    <span className={`text-xs font-bold ${col.text}`}>{col.label}</span>
                  </div>
                  <span className={`text-xs font-bold ${col.text} bg-white/60 px-1.5 py-0.5 rounded-full`}>
                    {colOrders.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="flex flex-col gap-2">
                  {colOrders.map(order => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      onClick={() => setSelectedOrder(order)}
                    />
                  ))}
                  {colOrders.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-8 text-gray-300 border-2 border-dashed border-gray-100 rounded-xl">
                      <CheckCircle2 className="h-8 w-8 mb-2" />
                      <p className="text-xs">Empty</p>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* No results */}
      {!loading && activeOrders.length === 0 && activeCount === 0 && (
        <div className="text-center py-20 text-gray-400">
          <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-green-200" />
          <p className="text-sm font-medium">All caught up!</p>
          <p className="text-xs">No active orders right now.</p>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onAction={handleAction}
        />
      )}
    </div>
  )
}

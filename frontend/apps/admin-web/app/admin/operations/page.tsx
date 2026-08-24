"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Kanban,
  MapPin,
  Clock,
  AlertTriangle,
  RefreshCw,
  UserCheck,
  Bike,
  Flame,
  CheckCircle2,
  XCircle,
  Phone,
  Search,
  Filter,
  ChevronRight,
  ShieldAlert,
  ArrowRight,
} from "lucide-react"
import { ordersApi } from "@/lib/api"
import Link from "next/link"

export default function AdminOperationsPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [reassignRiderName, setReassignRiderName] = useState("")
  const [actionMessage, setActionMessage] = useState<string | null>(null)

  // Fetch all orders for live operations board
  const fetchOperationsData = useCallback(async () => {
    setLoading(true)
    try {
      const data = await ordersApi.getAll().catch(() => [])
      setOrders(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error("Error fetching operations data:", err)
    } fontally: {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOperationsData()
    const interval = setInterval(fetchOperationsData, 5000)
    return () => clearInterval(interval)
  }, [fetchOperationsData])

  // Filter orders into 4 Kanban stages
  const newOrders = orders.filter((o) => o.status === "pending" || o.status === "confirmed")
  const preparingOrders = orders.filter((o) => o.status === "preparing" || o.status === "processing" || o.status === "accepted")
  const readyOrders = orders.filter((o) => o.status === "ready_for_pickup")
  const deliveryOrders = orders.filter((o) => o.status === "out_for_delivery" || o.status === "picked_up" || o.status === "rider_assigned")

  // SLA Alert Calculation (> 20 mins since created)
  const isDelayedSLA = (order: any) => {
    if (order.status === "delivered" || order.status === "completed" || order.status === "cancelled") return false
    const orderTime = new Date(order.date || order.created_at || Date.now()).getTime()
    const now = Date.now()
    const elapsedMinutes = (now - orderTime) / (1000 * 60)
    return elapsedMinutes > 20
  }

  // Handle Rider Re-assignment
  const handleReassignRider = async () => {
    if (!selectedOrder || !reassignRiderName.trim()) return
    try {
      await ordersApi.update(selectedOrder.id, {
        assigned_rider_name: reassignRiderName.trim(),
        status: "out_for_delivery",
      })
      setActionMessage(`Assigned rider ${reassignRiderName} to Order #${selectedOrder.id}`)
      setIsDrawerOpen(false)
      fetchOperationsData()
    } catch (err: any) {
      setActionMessage(`Error reassigning rider: ${err.message}`)
    }
  }

  // Handle Order Cancellation Override
  const handleCancelOrder = async () => {
    if (!selectedOrder) return
    if (confirm(`Are you sure you want to cancel Order #${selectedOrder.id}?`)) {
      try {
        await ordersApi.updateStatus(selectedOrder.id, "cancelled")
        setActionMessage(`Cancelled Order #${selectedOrder.id}`)
        setIsDrawerOpen(false)
        fetchOperationsData()
      } catch (err: any) {
        setActionMessage(`Error cancelling order: ${err.message}`)
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-16">
      {/* Top Red Accent Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-40 shadow-2xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-600 flex items-center justify-center font-bold text-white shadow-md shadow-red-200">
              <Kanban className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-black text-lg text-gray-900 tracking-tight">Live Operations & Dispatch Center</h1>
                <span className="bg-red-100 text-red-600 font-black text-[10px] uppercase px-2 py-0.5 rounded-full">
                  Real-time HQ
                </span>
              </div>
              <p className="text-xs text-gray-500">Live order queue, dispatch map, and rider SLA monitoring</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchOperationsData}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-black transition-colors"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-red-600" : ""}`} />
              Live Refresh
            </button>
            <Link
              href="/admin/orders"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 font-black text-xs transition-colors"
            >
              Orders Table
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 pt-6 space-y-6">
        {/* Action Message Banner */}
        {actionMessage && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center justify-between shadow-2xs">
            <span>{actionMessage}</span>
            <button onClick={() => setActionMessage(null)} className="text-emerald-700 hover:text-emerald-950 font-black">
              ✕
            </button>
          </div>
        )}

        {/* SLA Alerts Banner */}
        {orders.some(isDelayedSLA) && (
          <div className="p-4 bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl text-xs font-bold flex items-center justify-between shadow-xs animate-pulse">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <p className="font-black text-amber-900">SLA Warning: Delayed Orders Detected</p>
                <p className="text-[11px] text-amber-700 font-medium">
                  {orders.filter(isDelayedSLA).length} order(s) have been in prep/delivery for over 20 minutes. Please reassign riders or contact the kitchen.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Dispatch Map & Active Stats Widget */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Live Dispatch Map Mockup */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-600" />
                <h3 className="font-black text-sm text-gray-900">Nairobi Live Dispatch Map</h3>
              </div>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                Live Rider Breadcrumbs Active
              </span>
            </div>

            {/* Stylized Interactive Map Layout */}
            <div className="h-48 bg-stone-900 rounded-2xl relative overflow-hidden flex items-center justify-center border border-stone-800">
              {/* Map grid lines */}
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />

              {/* Kitchen Marker */}
              <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer">
                <div className="w-8 h-8 rounded-full bg-red-600 border-2 border-white flex items-center justify-center text-white shadow-lg">
                  <Flame className="w-4 h-4" />
                </div>
                <span className="bg-black/80 text-white text-[9px] font-bold px-2 py-0.5 rounded-md mt-1 shadow-md">
                  Nairobi Central Kitchen
                </span>
              </div>

              {/* Rider Marker 1 */}
              <div className="absolute top-1/3 left-2/3 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer animate-bounce">
                <div className="w-8 h-8 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white shadow-lg">
                  <Bike className="w-4 h-4" />
                </div>
                <span className="bg-black/80 text-white text-[9px] font-bold px-2 py-0.5 rounded-md mt-1 shadow-md">
                  Otieno Rider (En-Route)
                </span>
              </div>

              {/* Order Marker */}
              <div className="absolute top-2/3 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer">
                <div className="w-6 h-6 rounded-full bg-amber-400 border-2 border-white flex items-center justify-center text-black font-black text-[10px] shadow-lg">
                  📍
                </div>
                <span className="bg-black/80 text-white text-[9px] font-bold px-2 py-0.5 rounded-md mt-1 shadow-md">
                  Kilimani Delivery
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-4">
            <h3 className="font-black text-sm text-gray-900 border-b border-gray-100 pb-3">Operational Status</h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-red-50/50 rounded-2xl border border-red-100">
                <span className="text-xs font-bold text-gray-700">Awaiting Kitchen Acceptance</span>
                <span className="font-black text-sm text-red-600">{newOrders.length}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-amber-50/50 rounded-2xl border border-amber-100">
                <span className="text-xs font-bold text-gray-700">Currently Cooking</span>
                <span className="font-black text-sm text-amber-600">{preparingOrders.length}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-emerald-50/50 rounded-2xl border border-emerald-100">
                <span className="text-xs font-bold text-gray-700">Out for Delivery</span>
                <span className="font-black text-sm text-emerald-600">{deliveryOrders.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 4-COLUMN KANBAN BOARD */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {/* COLUMN 1: NEW ORDERS */}
          <div className="bg-gray-100/70 rounded-3xl p-4 space-y-3 border border-gray-200/60">
            <div className="flex items-center justify-between px-1">
              <h3 className="font-black text-xs uppercase tracking-wider text-gray-700 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                New Orders ({newOrders.length})
              </h3>
            </div>

            <div className="space-y-3 min-h-[400px]">
              {newOrders.map((order) => {
                const delayed = isDelayedSLA(order)
                return (
                  <div
                    key={order.id}
                    onClick={() => {
                      setSelectedOrder(order)
                      setIsDrawerOpen(true)
                    }}
                    className={`bg-white rounded-2xl p-4 border shadow-xs hover:shadow-md cursor-pointer transition-all space-y-2 relative ${
                      delayed ? "border-amber-400 bg-amber-50/20" : "border-gray-100"
                    }`}
                  >
                    {delayed && (
                      <span className="absolute top-2 right-2 text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500 text-white flex items-center gap-1 shadow-2xs">
                        <Clock className="w-2.5 h-2.5" /> Delayed
                      </span>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="font-black text-xs text-gray-900">#{order.id}</span>
                      <span className="font-black text-xs text-red-600">KES {Number(order.total || 0).toLocaleString()}</span>
                    </div>

                    <p className="text-xs font-bold text-gray-800 line-clamp-1">{order.customer}</p>
                    <p className="text-[11px] text-gray-400 line-clamp-1">📍 {order.address || "Nairobi"}</p>

                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-400 font-semibold">
                      <span>{new Date(order.date || order.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      <span className="text-red-600 font-bold hover:underline flex items-center gap-0.5">
                        Details <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* COLUMN 2: PREPARING */}
          <div className="bg-gray-100/70 rounded-3xl p-4 space-y-3 border border-gray-200/60">
            <div className="flex items-center justify-between px-1">
              <h3 className="font-black text-xs uppercase tracking-wider text-gray-700 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                Preparing ({preparingOrders.length})
              </h3>
            </div>

            <div className="space-y-3 min-h-[400px]">
              {preparingOrders.map((order) => {
                const delayed = isDelayedSLA(order)
                return (
                  <div
                    key={order.id}
                    onClick={() => {
                      setSelectedOrder(order)
                      setIsDrawerOpen(true)
                    }}
                    className={`bg-white rounded-2xl p-4 border shadow-xs hover:shadow-md cursor-pointer transition-all space-y-2 relative ${
                      delayed ? "border-amber-400 bg-amber-50/20" : "border-gray-100"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-black text-xs text-gray-900">#{order.id}</span>
                      <span className="font-black text-xs text-[#EA3E28]">KES {Number(order.total || 0).toLocaleString()}</span>
                    </div>

                    <p className="text-xs font-bold text-gray-800 line-clamp-1">{order.customer}</p>
                    <p className="text-[11px] text-gray-500 font-semibold">🔥 Chef Preparing in Kitchen</p>

                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-400 font-semibold">
                      <span>{new Date(order.date || order.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      <span className="text-red-600 font-bold hover:underline flex items-center gap-0.5">
                        Details <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* COLUMN 3: READY FOR PICKUP */}
          <div className="bg-gray-100/70 rounded-3xl p-4 space-y-3 border border-gray-200/60">
            <div className="flex items-center justify-between px-1">
              <h3 className="font-black text-xs uppercase tracking-wider text-gray-700 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                Ready for Pickup ({readyOrders.length})
              </h3>
            </div>

            <div className="space-y-3 min-h-[400px]">
              {readyOrders.map((order) => (
                <div
                  key={order.id}
                  onClick={() => {
                    setSelectedOrder(order)
                    setIsDrawerOpen(true)
                  }}
                  className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs hover:shadow-md cursor-pointer transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-gray-900">#{order.id}</span>
                    <span className="font-black text-xs text-[#EA3E28]">KES {Number(order.total || 0).toLocaleString()}</span>
                  </div>

                  <p className="text-xs font-bold text-gray-800 line-clamp-1">{order.customer}</p>
                  <p className="text-[11px] text-emerald-600 font-bold">✓ Ready on Counter</p>

                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-400 font-semibold">
                    <span>{new Date(order.date || order.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    <span className="text-red-600 font-bold hover:underline flex items-center gap-0.5">
                      Assign Rider <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* COLUMN 4: OUT FOR DELIVERY */}
          <div className="bg-gray-100/70 rounded-3xl p-4 space-y-3 border border-gray-200/60">
            <div className="flex items-center justify-between px-1">
              <h3 className="font-black text-xs uppercase tracking-wider text-gray-700 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Out for Delivery ({deliveryOrders.length})
              </h3>
            </div>

            <div className="space-y-3 min-h-[400px]">
              {deliveryOrders.map((order) => (
                <div
                  key={order.id}
                  onClick={() => {
                    setSelectedOrder(order)
                    setIsDrawerOpen(true)
                  }}
                  className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs hover:shadow-md cursor-pointer transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-gray-900">#{order.id}</span>
                    <span className="font-black text-xs text-[#EA3E28]">KES {Number(order.total || 0).toLocaleString()}</span>
                  </div>

                  <p className="text-xs font-bold text-gray-800 line-clamp-1">{order.customer}</p>
                  <p className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                    <Bike className="w-3.5 h-3.5" /> {order.assigned_rider_name || "Rider Otieno"}
                  </p>

                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-400 font-semibold">
                    <span>{new Date(order.date || order.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    <span className="text-red-600 font-bold hover:underline flex items-center gap-0.5">
                      Track <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* ORDER DETAIL & ADMIN OVERRIDE DRAWER */}
      {isDrawerOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-lg h-full overflow-y-auto p-6 space-y-6 shadow-2xl animate-slideLeft">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <h3 className="font-black text-lg text-gray-900">Order #{selectedOrder.id}</h3>
                <span className="text-xs text-gray-500">Live Dispatch Override Drawer</span>
              </div>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="text-gray-400 hover:text-gray-600 font-bold text-lg p-2"
              >
                ✕
              </button>
            </div>

            {/* Customer & Address Details */}
            <div className="bg-gray-50 rounded-2xl p-4 space-y-2 text-xs">
              <p className="font-black text-gray-900 text-sm">{selectedOrder.customer}</p>
              <p className="text-gray-600 font-medium">📞 {selectedOrder.phone || "No phone provided"}</p>
              <p className="text-gray-600 font-medium">📍 {selectedOrder.address || "Nairobi"}</p>
              {selectedOrder.delivery_instructions && (
                <p className="text-amber-800 bg-amber-50 p-2 rounded-xl border border-amber-200 font-semibold">
                  Note: "{selectedOrder.delivery_instructions}"
                </p>
              )}
            </div>

            {/* Admin Override Action 1: Reassign Rider */}
            <div className="space-y-3 pt-2">
              <h4 className="font-black text-xs text-gray-900 uppercase tracking-wider">Dispatch / Reassign Rider</h4>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter rider name (e.g. Rider Otieno)..."
                  value={reassignRiderName}
                  onChange={(e) => setReassignRiderName(e.target.value)}
                  className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold outline-none focus:border-red-600"
                />
                <button
                  onClick={handleReassignRider}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-md shadow-red-200"
                >
                  Assign Rider
                </button>
              </div>
            </div>

            {/* Admin Override Action 2: Cancel / Refund Order */}
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <h4 className="font-black text-xs text-gray-900 uppercase tracking-wider">Administrative Overrides</h4>
              <div className="flex gap-3">
                <button
                  onClick={handleCancelOrder}
                  className="w-full py-2.5 bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 font-bold text-xs rounded-xl"
                >
                  Cancel Order
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

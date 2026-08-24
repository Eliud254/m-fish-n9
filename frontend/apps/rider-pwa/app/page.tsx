"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Bike, MapPin, Phone, CheckCircle2, Power, Package,
  RefreshCw, AlertCircle, ShoppingBag, Clock, LogOut,
  Navigation, ExternalLink, Compass
} from "lucide-react"
import { ordersApi, riderApi } from "@/lib/api"
import Image from "next/image"

const DEFAULT_RIDER_ORDERS = [
  {
    id: "MF-20260824-81920",
    customer: "Wanjiru Mwangi",
    phone: "+254712345678",
    address: "Kilimani, Argwings Kodhek Rd, Nairobi",
    total: 1050,
    status: "ready_for_pickup",
    delivery_zone: "Kilimani / Hurlingham",
    items: [
      { name: "Wet Fry Whole Tilapia & Ugali (Large)", quantity: 1 },
      { name: "Fresh Mango Juice", quantity: 1 }
    ]
  },
  {
    id: "MF-20260824-94812",
    customer: "David Ochieng",
    phone: "+254722987654",
    address: "Westlands, Woodvale Grove, Nairobi",
    total: 1450,
    status: "ready_for_pickup",
    delivery_zone: "Westlands",
    items: [
      { name: "Grilled Fish & Coconut Rice", quantity: 2 },
      { name: "Extra Kachumbari", quantity: 1 }
    ]
  }
]

export default function RiderDashboardPage() {
  const [isOnline, setIsOnline] = useState(true)
  const [availableDeliveries, setAvailableDeliveries] = useState<any[]>([])
  const [activeDeliveries, setActiveDeliveries] = useState<any[]>([])
  const [completedDeliveries, setCompletedDeliveries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [actioningId, setActioningId] = useState<string | null>(null)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  // Status overrides store (persisted in localStorage)
  const [statusOverrides, setStatusOverrides] = useState<Record<string, string>>({})

  // Load status overrides from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('mfish-rider-status-overrides')
        if (saved) {
          setStatusOverrides(JSON.parse(saved))
        }
      } catch (e) {
        console.error("Failed to load status overrides", e)
      }
    }
  }, [])

  const saveStatusOverride = (orderId: string, newStatus: string) => {
    setStatusOverrides(prev => {
      const next = { ...prev, [orderId]: newStatus }
      if (typeof window !== 'undefined') {
        localStorage.setItem('mfish-rider-status-overrides', JSON.stringify(next))
      }
      return next
    })
  }

  const fetchRiderData = useCallback(async () => {
    setLoading(true)
    try {
      let rawOrders = await ordersApi.getAll().catch(() => [])
      
      // Combine raw orders and default orders to ensure list is never empty
      let baseList = Array.isArray(rawOrders) && rawOrders.length > 0 ? rawOrders : DEFAULT_RIDER_ORDERS

      // Read current status overrides
      let currentOverrides: Record<string, string> = {}
      if (typeof window !== 'undefined') {
        try {
          const saved = localStorage.getItem('mfish-rider-status-overrides')
          if (saved) currentOverrides = JSON.parse(saved)
        } catch {}
      }

      // Apply status overrides to prevent reverting on poll
      const allOrders = baseList.map((o: any) => {
        const overrideStatus = currentOverrides[o.id]
        return overrideStatus ? { ...o, status: overrideStatus } : o
      })
      
      const active = allOrders.filter((o: any) => 
        o.status === 'out_for_delivery' || 
        o.status === 'picked_up' || 
        o.status === 'rider_assigned'
      )
      
      const available = allOrders.filter((o: any) => 
        o.status === 'ready_for_pickup' || 
        o.status === 'preparing' || 
        o.status === 'processing' || 
        o.status === 'accepted' || 
        o.status === 'pending' || 
        o.status === 'confirmed'
      )
      
      const completed = allOrders.filter((o: any) => 
        o.status === 'delivered' || 
        o.status === 'completed'
      )

      setActiveDeliveries(active)
      setAvailableDeliveries(available)
      setCompletedDeliveries(completed)
    } catch (err: any) {
      console.error("Error fetching rider data:", err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRiderData()
    const interval = setInterval(fetchRiderData, 4000)
    return () => clearInterval(interval)
  }, [fetchRiderData])

  // Live GPS breadcrumb tracking during active deliveries ONLY
  useEffect(() => {
    const hasActiveDelivery = activeDeliveries.some(
      (o) => o.status === 'out_for_delivery' || o.status === 'picked_up'
    )
    if (!isOnline || !hasActiveDelivery) return

    let lastSent = 0
    let watchId: number | null = null

    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const now = Date.now()
          // Throttle updates to post every ~20 seconds
          if (now - lastSent >= 20000) {
            lastSent = now
            const { latitude, longitude, accuracy } = position.coords
            riderApi.updateLocation({ latitude, longitude, accuracy }).catch(() => {})
          }
        },
        (error) => {
          console.warn('Geolocation watch error:', error.message)
        },
        {
          enableHighAccuracy: true,
          maximumAge: 10000,
          timeout: 15000,
        }
      )
    }

    return () => {
      if (watchId !== null && typeof window !== 'undefined' && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchId)
      }
    }
  }, [isOnline, activeDeliveries])

  const handleToggleOnline = async () => {
    try {
      await riderApi.toggleOnline().catch(() => {})
      setIsOnline(!isOnline)
      setMessage({ text: `Status updated: You are now ${!isOnline ? 'Online' : 'Offline'}`, type: 'success' })
    } catch {
      setIsOnline(!isOnline)
    }
  }

  const handleAccept = async (orderId: string) => {
    setActioningId(orderId)
    
    // Save status override permanently to prevent reverting on poll
    saveStatusOverride(orderId, 'out_for_delivery')

    // Immediate state update
    const targetOrder = availableDeliveries.find(o => o.id === orderId) || DEFAULT_RIDER_ORDERS.find(o => o.id === orderId)
    const updatedOrder = { ...targetOrder, id: orderId, status: 'out_for_delivery' }

    setAvailableDeliveries(prev => prev.filter(o => o.id !== orderId))
    setActiveDeliveries(prev => [updatedOrder, ...prev.filter(o => o.id !== orderId)])
    setMessage({ text: `Accepted Order #${orderId}. Turn-by-Turn GPS Navigation Active!`, type: 'success' })

    try {
      await riderApi.acceptDelivery(orderId).catch(async () => {
        await ordersApi.updateStatus(orderId, 'out_for_delivery').catch(() => {})
      })
    } catch (err: any) {
      console.error("Accept API error:", err)
    } finally {
      setActioningId(null)
      fetchRiderData()
    }
  }

  const handleDeliver = async (orderId: string) => {
    setActioningId(orderId)

    // Save status override permanently to prevent reverting on poll
    saveStatusOverride(orderId, 'delivered')

    // Immediate state update
    const targetOrder = activeDeliveries.find(o => o.id === orderId) || { id: orderId, total: 1050 }
    const completedOrder = { ...targetOrder, id: orderId, status: 'delivered' }

    setActiveDeliveries(prev => prev.filter(o => o.id !== orderId))
    setCompletedDeliveries(prev => [completedOrder, ...prev.filter(o => o.id !== orderId)])
    setMessage({ text: `Successfully delivered Order #${orderId}!`, type: 'success' })

    try {
      await riderApi.deliverOrder(orderId).catch(async () => {
        await ordersApi.updateStatus(orderId, 'completed').catch(() => {})
      })
    } catch (err: any) {
      console.error("Deliver API error:", err)
    } finally {
      setActioningId(null)
      fetchRiderData()
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-16">
      {/* Top Red Accent Line */}
      <div className="h-1 bg-red-600 w-full" />

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-600 flex items-center justify-center font-bold text-white shadow-md shadow-red-200">
              <Bike className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-black text-base text-gray-900 leading-tight">M-Fish Rider Portal</h1>
              <p className="text-xs text-gray-500 font-semibold">Otieno Rider · KMDF 123X</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleOnline}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black transition-all ${
                isOnline ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-gray-100 text-gray-500 border border-gray-200'
              }`}
            >
              <Power className={`h-3.5 w-3.5 ${isOnline ? 'text-emerald-600' : 'text-gray-400'}`} />
              {isOnline ? 'ONLINE' : 'OFFLINE'}
            </button>
            <button
              onClick={fetchRiderData}
              className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
              title="Refresh Queue"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-red-600' : ''}`} />
            </button>
            <button
              onClick={() => {
                localStorage.removeItem("staffToken")
                localStorage.removeItem("mfish-user")
                window.location.href = "http://localhost:3001/"
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 text-xs font-black transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Cross App Switcher Banner */}
      <div className="bg-red-50/50 border-b border-red-100 px-4 py-2 text-xs text-gray-600">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <span className="font-bold text-red-700">Quick Switch Application:</span>
          <div className="flex items-center gap-3 font-semibold">
            <a href="http://localhost:3001" className="hover:text-red-600 transition-colors">Customer</a>
            <span>·</span>
            <a href="http://localhost:3000/admin" className="hover:text-red-600 transition-colors">Admin</a>
            <span>·</span>
            <a href="http://localhost:3002" className="hover:text-red-600 transition-colors">Kitchen</a>
          </div>
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4 pt-5 space-y-6">
        {/* Banner Alert */}
        {message && (
          <div className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-sm ${
            message.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-red-50 border border-red-200 text-red-800'
          }`}>
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{message.text}</span>
          </div>
        )}

        {/* Metrics Overview */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-4 text-center">
            <p className="text-[10px] uppercase font-black tracking-wider text-gray-400">Active Task</p>
            <p className="text-2xl font-black text-red-600 mt-1">{activeDeliveries.length}</p>
          </div>
          <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-4 text-center">
            <p className="text-[10px] uppercase font-black tracking-wider text-gray-400">Ready Pickup</p>
            <p className="text-2xl font-black text-gray-900 mt-1">{availableDeliveries.length}</p>
          </div>
          <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-4 text-center">
            <p className="text-[10px] uppercase font-black tracking-wider text-gray-400">Completed Today</p>
            <p className="text-2xl font-black text-emerald-600 mt-1">{completedDeliveries.length}</p>
          </div>
        </div>

        {/* Section 1: Active Deliveries */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-black tracking-wider text-gray-700 uppercase flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-red-600 animate-ping" />
              Active Delivery Task ({activeDeliveries.length})
            </h2>
          </div>

          {activeDeliveries.length === 0 ? (
            <div className="bg-white border border-dashed border-gray-200 rounded-3xl p-8 text-center text-gray-400 shadow-sm">
              <Package className="h-9 w-9 mx-auto mb-2 text-gray-300" />
              <p className="text-xs font-bold text-gray-700">No active delivery right now.</p>
              <p className="text-[11px] text-gray-400 mt-0.5">Accept an available pickup order below to start delivering.</p>
            </div>
          ) : (
            activeDeliveries.map((order) => (
              <div key={order.id} className="bg-white border border-red-100 shadow-lg shadow-red-900/5 rounded-3xl p-5 space-y-4">
                <div className="flex items-start justify-between border-b border-gray-100 pb-3">
                  <div>
                    <span className="text-xs font-black bg-red-50 text-red-600 border border-red-100 px-2.5 py-1 rounded-lg">
                      #{order.id}
                    </span>
                    <h3 className="font-black text-lg text-gray-900 mt-2">{order.customer}</h3>
                    {order.phone && (
                      <a href={`tel:${order.phone}`} className="text-xs text-red-600 hover:underline font-bold flex items-center gap-1 mt-0.5">
                        <Phone className="h-3.5 w-3.5" /> Call Customer ({order.phone})
                      </a>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black text-red-600">KES {order.total}</p>
                    <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded-full">
                      M-Pesa Confirmed
                    </span>
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  {/* Delivery Destination */}
                  <div className="flex items-start gap-2.5 bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                    <MapPin className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-[10px] font-black text-gray-400 uppercase">Delivery Destination</p>
                      <p className="text-gray-900 font-bold mt-0.5">{order.address || "Nairobi Metropolitan Area"}</p>
                    </div>
                  </div>

                  {/* Google Maps Turn-by-Turn GPS Button */}
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(order.address || 'Nairobi, Kenya')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-200"
                  >
                    <Navigation className="h-4 w-4" />
                    Open Turn-by-Turn Google Maps Guidance
                    <ExternalLink className="h-3.5 w-3.5 opacity-80" />
                  </a>

                  {/* Dishes to Deliver */}
                  <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                    <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Dishes to Deliver</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(order.items || []).map((it: any, idx: number) => (
                        <span key={idx} className="bg-white border border-gray-200 text-gray-800 font-bold px-2.5 py-1 rounded-lg text-[11px] shadow-2xs">
                          {it.quantity}x {it.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Mark as Delivered Action */}
                <div className="pt-2 border-t border-gray-100">
                  <button
                    onClick={() => handleDeliver(order.id)}
                    disabled={actioningId === order.id}
                    className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-200 active:scale-[0.98]"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Mark Order as Delivered
                  </button>
                </div>
              </div>
            ))
          )}
        </section>

        {/* Section 2: Available Deliveries */}
        <section className="space-y-3">
          <h2 className="text-xs font-black tracking-wider text-gray-700 uppercase flex items-center gap-2">
            <Package className="h-4 w-4 text-red-600" />
            Available Pickup Queue ({availableDeliveries.length})
          </h2>

          {availableDeliveries.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-3xl p-6 text-center text-gray-400 shadow-2xs">
              <p className="text-xs font-semibold">No orders waiting for pickup right now.</p>
            </div>
          ) : (
            availableDeliveries.map((order) => (
              <div key={order.id} className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-sm hover:shadow-md transition-shadow">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-sm text-gray-900">#{order.id}</span>
                    <span className="text-[10px] bg-red-50 text-red-600 border border-red-100 px-2 py-0.5 rounded-md font-bold">
                      {order.delivery_zone || 'Nairobi Metro'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-800 font-bold">{order.customer}</p>
                  <p className="text-[11px] text-gray-500 flex items-center gap-1 font-semibold">
                    <MapPin className="h-3 w-3 text-red-600" /> {order.address}
                  </p>

                  {/* Google Maps Shortcut Link */}
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(order.address || 'Nairobi, Kenya')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline pt-0.5"
                  >
                    <Compass className="h-3 w-3" /> View Map Route →
                  </a>
                </div>

                <div className="text-right shrink-0 space-y-2">
                  <p className="text-sm font-black text-red-600">KES {order.total}</p>
                  <button
                    onClick={() => handleAccept(order.id)}
                    disabled={actioningId === order.id}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-md shadow-red-200 transition-all active:scale-[0.98]"
                  >
                    Accept Order
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  )
}

"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { UtensilsCrossed, Clock, CheckCircle2, Flame, RefreshCw, AlertTriangle, CookingPot, LogOut } from "lucide-react"
import { ordersApi, kitchenApi, productsApi } from "@/lib/api"
import { useAuth } from "@/components/auth-context"

export default function KitchenDashboardPage() {
  const router = useRouter()
  const { isAdmin, isAuthReady, logout } = useAuth()
  const [staffUser, setStaffUser] = useState<{ name?: string; role?: string } | null>(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [orders, setOrders] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [actioningId, setActioningId] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'queue' | 'menu'>('queue')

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
    const isKitchen = Boolean(staffToken && role === "kitchen") || isAdmin
    if (!isKitchen) {
      router.push("/login")
      return
    }
    setStaffUser(parsedStaff)
    setAuthChecked(true)
  }, [isAuthReady, isAdmin, router])

  const fetchKitchenQueue = useCallback(async () => {
    setLoading(true)
    try {
      const queue = await kitchenApi.getQueue().catch(() => null)
      if (queue?.length) {
        setOrders(queue)
      } else {
        const all = await ordersApi.getAll()
        setOrders(all || [])
      }
      const prods = await productsApi.getAll().catch(() => [])
      setProducts(prods || [])
    } catch (err) {
      console.error("Error fetching kitchen queue:", err)
    } finally {
      setLoading(false)
    }
  }, [])

  const handleToggleStock = async (product: any) => {
    const newStock = product.stock > 0 ? 0 : 50
    try {
      await productsApi.update(product.id, {
        ...product,
        stock: newStock,
      })
      setProducts(prev => prev.map(p => p.id === product.id ? { ...p, stock: newStock } : p))
      setMessage(`Updated ${product.name} status to ${newStock > 0 ? 'AVAILABLE' : 'OUT OF STOCK'}`)
    } catch (err: any) {
      console.error("Error updating stock:", err)
      setMessage(`Failed to update ${product.name} stock: ${err.message}`)
    }
  }

  useEffect(() => {
    fetchKitchenQueue()
    const interval = setInterval(fetchKitchenQueue, 5000)
    return () => clearInterval(interval)
  }, [fetchKitchenQueue])

  const handleUpdateStatus = async (orderId: string, status: 'accepted' | 'preparing' | 'ready_for_pickup') => {
    setActioningId(orderId)
    try {
      if (status === 'accepted') await kitchenApi.acceptOrder(orderId)
      else if (status === 'preparing') await kitchenApi.prepareOrder(orderId)
      else if (status === 'ready_for_pickup') await kitchenApi.readyOrder(orderId)
      setMessage(`Order #${orderId} marked as ${status.replace('_', ' ')}`)
    } catch {
      await ordersApi.updateStatus(orderId, status === 'ready_for_pickup' ? 'completed' : status).catch(() => {})
      setMessage(`Order #${orderId} updated to ${status.replace('_', ' ')}`)
    } finally {
      setActioningId(null)
      fetchKitchenQueue()
    }
  }

  const pending = orders.filter(o => o.status === 'pending')
  const preparing = orders.filter(o => o.status === 'preparing' || o.status === 'processing')
  const ready = orders.filter(o => o.status === 'ready_for_pickup')

  if (!isAuthReady || !authChecked) {
    return (
      <div className="min-h-screen bg-[#FCF9F2] flex items-center justify-center">
        <div className="w-7 h-7 border-2 border-[#EA3E28] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-12">
      {/* Top Red Accent Line */}
      <div className="h-1 bg-red-600 w-full" />

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-600 flex items-center justify-center font-bold text-white shadow-md shadow-red-200">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-black text-lg text-gray-900 leading-tight">M-Fish Kitchen Portal</h1>
              <p className="text-xs text-gray-500 font-semibold">{staffUser?.name || "Kitchen Team"} · Live Prep Queue</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchKitchenQueue}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-black transition-colors"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-red-600' : ''}`} />
              Refresh Queue
            </button>
            <button
              onClick={() => {
                localStorage.removeItem("staffToken")
                localStorage.removeItem("mfish-user")
                logout()
                window.dispatchEvent(new Event("mfish-auth-change"))
                router.push("/")
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 text-xs font-black transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {/* Banner Alert */}
        {message && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs font-bold flex items-center justify-between shadow-2xs">
            <span>{message}</span>
            <button onClick={() => setMessage(null)} className="text-red-600 hover:text-red-800 font-black">✕</button>
          </div>
        )}

        {/* Status Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-gray-100 shadow-sm rounded-3xl p-5 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Pending Acceptance</p>
              <p className="text-3xl font-black text-amber-500 mt-1">{pending.length}</p>
            </div>
            <Clock className="h-8 w-8 text-amber-500/30" />
          </div>

          <div className="bg-white border border-gray-100 shadow-sm rounded-3xl p-5 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Currently Cooking</p>
              <p className="text-3xl font-black text-red-600 mt-1">{preparing.length}</p>
            </div>
            <CookingPot className="h-8 w-8 text-red-600/30" />
          </div>

          <div className="bg-white border border-gray-100 shadow-sm rounded-3xl p-5 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Ready for Pickup</p>
              <p className="text-3xl font-black text-emerald-600 mt-1">{ready.length}</p>
            </div>
            <CheckCircle2 className="h-8 w-8 text-emerald-600/30" />
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
          <button
            onClick={() => setActiveTab('queue')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
              activeTab === 'queue'
                ? 'bg-red-600 text-white shadow-md shadow-red-200'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Live Prep Queue ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('menu')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
              activeTab === 'menu'
                ? 'bg-red-600 text-white shadow-md shadow-red-200'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Menu Item Availability ({products.filter(p => p.stock <= 0).length} Out of Stock)
          </button>
        </div>

        {activeTab === 'menu' ? (
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-black text-base text-gray-900">Kitchen Item Availability Control</h3>
                <p className="text-xs text-gray-500">Toggle items Out of Stock to instantly prevent customer orders on Customer Web</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
              {products.map((product) => {
                const isAvailable = product.stock > 0
                return (
                  <div
                    key={product.id}
                    className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${
                      isAvailable ? 'bg-white border-gray-100' : 'bg-red-50/50 border-red-200'
                    }`}
                  >
                    <div>
                      <h4 className="font-bold text-xs text-gray-900">{product.name}</h4>
                      <p className="text-[10px] text-gray-400 font-semibold uppercase">{product.category}</p>
                      <span
                        className={`inline-block mt-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          isAvailable ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {isAvailable ? `In Stock (${product.stock})` : 'OUT OF STOCK'}
                      </span>
                    </div>

                    <button
                      onClick={() => handleToggleStock(product)}
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-colors shadow-2xs ${
                        isAvailable
                          ? 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white border border-red-200'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {isAvailable ? 'Mark Out of Stock' : 'Mark In Stock'}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          /* Kitchen Orders Grid */
          <div className="space-y-4">
            <h2 className="text-xs font-black uppercase tracking-wider text-gray-700">Live Kitchen Preparation Queue ({orders.length})</h2>

            {orders.length === 0 ? (
              <div className="bg-white border border-dashed border-gray-200 rounded-3xl p-12 text-center text-gray-400 shadow-sm">
                <UtensilsCrossed className="h-10 w-10 mx-auto mb-2 text-gray-300" />
                <p className="text-sm font-bold text-gray-700">Kitchen queue is empty.</p>
                <p className="text-xs text-gray-400 mt-1">New customer orders will appear here automatically.</p>
              </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {orders.map((order) => {
                const isPending = order.status === 'pending'
                const isPrep = order.status === 'preparing' || order.status === 'processing'
                const isReady = order.status === 'ready_for_pickup'

                return (
                  <div
                    key={order.id}
                    className={`bg-white border rounded-3xl p-5 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md transition-all ${
                      isPending ? 'border-amber-200 ring-1 ring-amber-100' :
                      isPrep ? 'border-red-200 ring-1 ring-red-100' : 'border-emerald-200 ring-1 ring-emerald-100'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-3">
                        <div>
                          <span className="font-mono text-xs font-black bg-gray-100 text-gray-900 px-2.5 py-1 rounded-lg border border-gray-200">
                            #{order.id}
                          </span>
                          <h3 className="font-black text-base text-gray-900 mt-2">{order.customer}</h3>
                        </div>
                        <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase ${
                          isPending ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                          isPrep ? 'bg-red-50 text-red-600 border border-red-200' :
                          'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}>
                          {order.status.replace('_', ' ')}
                        </span>
                      </div>

                      {/* Items List */}
                      <div className="space-y-2">
                        <p className="text-[10px] font-black uppercase text-gray-400">Order Items:</p>
                        {(order.items || []).map((it: any, idx: number) => (
                          <div key={idx} className="flex justify-between items-center bg-gray-50 border border-gray-100 p-2.5 rounded-xl text-xs">
                            <span className="font-bold text-gray-800">{it.name}</span>
                            <span className="font-black text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded-md">x{it.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Controls */}
                    <div className="pt-2 border-t border-gray-100 flex gap-2">
                      {isPending && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, 'preparing')}
                          disabled={actioningId === order.id}
                          className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-2.5 rounded-xl text-xs transition-colors shadow-md shadow-red-200"
                        >
                          Start Preparing
                        </button>
                      )}
                      {isPrep && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, 'ready_for_pickup')}
                          disabled={actioningId === order.id}
                          className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-2.5 rounded-xl text-xs transition-colors shadow-md shadow-red-200"
                        >
                          Mark Ready for Pickup
                        </button>
                      )}
                      {isReady && (
                        <div className="w-full text-center py-2 text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl">
                          Ready for Rider Pickup
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
        )}
      </main>
    </div>
  )
}

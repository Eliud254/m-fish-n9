"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import {
  Search,
  RefreshCw,
  ShoppingBag,
  Bike,
  UtensilsCrossed,
  ArrowRight,
  CheckCircle2,
  Package,
} from "lucide-react"
import { ordersApi, ridersApi, productsApi } from "@/lib/api"

function formatKES(n: number) {
  return `KSh ${Math.round(n || 0).toLocaleString()}`
}

function formatTime(iso?: string) {
  if (!iso) return "Recent"
  const d = new Date(iso)
  if (isNaN(d.getTime())) return "Recent"
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export default function AdminDashboard() {
  const [orders, setOrders] = useState<any[]>([])
  const [riders, setRiders] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [approvingId, setApprovingId] = useState<string | null>(null)

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    try {
      const [ordRes, ridRes, prodRes]: any = await Promise.all([
        ordersApi.getAll().catch(() => []),
        ridersApi.getAll().catch(() => []),
        productsApi.getAll().catch(() => []),
      ])
      setOrders(Array.isArray(ordRes) ? ordRes : ordRes?.results || [])
      setRiders(Array.isArray(ridRes) ? ridRes : ridRes?.results || [])
      setProducts(Array.isArray(prodRes) ? prodRes : prodRes?.results || [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const handleQuickApprove = async (riderId: string) => {
    setApprovingId(riderId)
    try {
      await ridersApi.approve(riderId)
      await loadDashboard()
    } finally {
      setApprovingId(null)
    }
  }

  const totalRevenue = orders
    .filter((o) => String(o.status || "").toLowerCase() !== "cancelled")
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0)

  const activeOrders = orders.filter((o) =>
    ["pending", "confirmed", "preparing", "processing", "ready_for_pickup", "out_for_delivery", "picked_up", "rider_assigned"].includes(
      String(o.status || "").toLowerCase()
    )
  )
  const completedOrders = orders.filter((o) =>
    ["completed", "delivered"].includes(String(o.status || "").toLowerCase())
  )
  const pendingRiders = riders.filter((r) => !r.approved && r.status !== "SUSPENDED")
  const approvedRiders = riders.filter((r) => r.approved && r.status !== "SUSPENDED")
  const onlineRiders = riders.filter((r) => r.is_online || r.isOnline)
  const availableProducts = products.filter((p) => (p.stock ?? 1) > 0 && p.is_available !== false)

  const q = search.trim().toLowerCase()
  const filteredOrders = orders
    .filter((o) => {
      if (!q) return true
      return (
        String(o.id || "").toLowerCase().includes(q) ||
        String(o.customer || "").toLowerCase().includes(q) ||
        String(o.address || "").toLowerCase().includes(q) ||
        String(o.status || "").toLowerCase().includes(q)
      )
    })
    .slice(0, 8)

  const statusBuckets = [
    {
      label: "Pending",
      count: orders.filter((o) => String(o.status || "").toLowerCase() === "pending").length,
      color: "bg-amber-500",
    },
    {
      label: "Preparing",
      count: orders.filter((o) =>
        ["preparing", "processing", "confirmed"].includes(String(o.status || "").toLowerCase())
      ).length,
      color: "bg-blue-500",
    },
    {
      label: "In transit",
      count: orders.filter((o) =>
        ["ready_for_pickup", "out_for_delivery", "picked_up", "rider_assigned"].includes(
          String(o.status || "").toLowerCase()
        )
      ).length,
      color: "bg-[#EA3E28]",
    },
    {
      label: "Delivered",
      count: completedOrders.length,
      color: "bg-emerald-600",
    },
  ]

  const maxBucket = Math.max(1, ...statusBuckets.map((b) => b.count))

  return (
    <div className="space-y-6 pb-12 max-w-[1280px] mx-auto">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            Operations Overview
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Live orders, rider onboarding approvals, and menu readiness across M-Fish.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-lg border border-gray-200 w-full sm:w-64">
            <Search className="w-4 h-4 text-gray-400 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search orders..."
              className="bg-transparent outline-none text-sm text-gray-900 w-full placeholder:text-gray-400"
            />
          </div>
          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[#EA3E28]" : ""}`} />
            <span>Refresh</span>
          </button>
          <Link
            href="/admin/operations"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#EA3E28] hover:bg-[#d3331f] text-white text-xs font-semibold transition-colors"
          >
            <span>Live operations</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Live KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-200/80 p-5 space-y-1">
          <span className="text-xs font-semibold text-gray-500">Order revenue</span>
          <p className="text-2xl font-bold text-gray-950 tabular-nums">{formatKES(totalRevenue)}</p>
          <p className="text-xs text-gray-500">{orders.length} total recorded orders</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200/80 p-5 space-y-1">
          <span className="text-xs font-semibold text-gray-500">Active queue</span>
          <p className="text-2xl font-bold text-[#EA3E28] tabular-nums">{activeOrders.length}</p>
          <p className="text-xs text-gray-500">{completedOrders.length} completed deliveries</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200/80 p-5 space-y-1">
          <span className="text-xs font-semibold text-gray-500">Rider fleet</span>
          <p className="text-2xl font-bold text-gray-950 tabular-nums">{approvedRiders.length}</p>
          <p className="text-xs text-gray-500">
            {onlineRiders.length} online · {pendingRiders.length} pending review
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200/80 p-5 space-y-1">
          <span className="text-xs font-semibold text-gray-500">Menu availability</span>
          <p className="text-2xl font-bold text-gray-950 tabular-nums">{availableProducts.length}</p>
          <p className="text-xs text-gray-500">of {products.length} listed menu dishes in stock</p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Recent Orders + Status Distribution */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-gray-950">Recent orders</h2>
              <Link href="/admin/orders" className="text-xs font-semibold text-[#EA3E28] hover:underline">
                Manage all orders
              </Link>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <ShoppingBag className="w-7 h-7 text-gray-300 mx-auto" />
                <p className="text-sm font-semibold text-gray-700">No matching orders</p>
                <p className="text-xs text-gray-500">
                  Orders placed by customers will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="py-3 flex items-center justify-between gap-4 text-sm"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-gray-950">
                          #{String(order.id).slice(0, 8)}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-semibold capitalize">
                          {String(order.status || "pending").replace(/_/g, " ")}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5 truncate">
                        {typeof order.customer === "string" ? order.customer : "Customer"} ·{" "}
                        {formatTime(order.created_at || order.createdAt || order.date)}
                      </p>
                    </div>
                    <span className="font-bold text-gray-950 text-sm shrink-0 tabular-nums">
                      {formatKES(Number(order.total) || 0)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-gray-950">Pipeline breakdown</h2>
            <div className="space-y-3">
              {statusBuckets.map((b) => (
                <div key={b.label} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-gray-700">
                    <span>{b.label}</span>
                    <span className="tabular-nums">{b.count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${b.color}`}
                      style={{ width: `${(b.count / maxBucket) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Pending Rider Applications + Quick Navigation */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-gray-950">
                Pending rider applications ({pendingRiders.length})
              </h2>
              <Link href="/admin/riders" className="text-xs font-semibold text-[#EA3E28] hover:underline">
                View all
              </Link>
            </div>

            {pendingRiders.length === 0 ? (
              <div className="py-6 text-center space-y-1.5">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto" />
                <p className="text-sm font-semibold text-gray-800">All applications reviewed</p>
                <p className="text-xs text-gray-500">
                  New applicants from /riders show up here for approval.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {pendingRiders.slice(0, 5).map((r) => (
                  <div key={r.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-950 truncate">
                        {r.user?.name || "Applicant"}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {r.vehicle_type || "Motorcycle"} · {r.delivery_zone || r.city || "Flexible"}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={approvingId === r.id}
                      onClick={() => handleQuickApprove(r.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#EA3E28] hover:bg-[#d3331f] disabled:opacity-60 text-white text-xs font-semibold shrink-0 transition-colors"
                    >
                      {approvingId === r.id ? "Approving..." : "Approve"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-bold text-gray-950">Quick links</h2>
            <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold">
              <Link
                href="/admin/orders"
                className="p-3 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200/70 flex items-center gap-2 text-gray-800"
              >
                <ShoppingBag className="w-4 h-4 text-[#EA3E28]" />
                <span>Orders</span>
              </Link>
              <Link
                href="/admin/riders"
                className="p-3 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200/70 flex items-center gap-2 text-gray-800"
              >
                <Bike className="w-4 h-4 text-[#EA3E28]" />
                <span>Riders</span>
              </Link>
              <Link
                href="/admin/kitchen"
                className="p-3 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200/70 flex items-center gap-2 text-gray-800"
              >
                <UtensilsCrossed className="w-4 h-4 text-[#EA3E28]" />
                <span>Kitchens</span>
              </Link>
              <Link
                href="/admin/products"
                className="p-3 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200/70 flex items-center gap-2 text-gray-800"
              >
                <Package className="w-4 h-4 text-[#EA3E28]" />
                <span>Products</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

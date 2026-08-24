"use client"

import { useState, useEffect, useCallback } from "react"
import {
  TrendingUp, ShoppingBag, Clock, CheckCircle2, XCircle,
  Bike, UtensilsCrossed, AlertTriangle, ChevronRight, Flame,
  RefreshCw, MapPin, DollarSign, Users, ArrowUpRight, ArrowDownRight
} from "lucide-react"
import Link from "next/link"
import { ordersApi } from "@/lib/api"
import { getZoneColor } from "@/lib/dummy-data"

// ─── Formatters ───────────────────────────────────────────────────────────────
const fKES = (n: number) =>
  new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", minimumFractionDigits: 0 }).format(n)

const fDate = (d: string) =>
  new Intl.DateTimeFormat("en-KE", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(d))

const minsAgo = (d: string) =>
  Math.floor((Date.now() - new Date(d).getTime()) / 60000)

const getRiderName = (rider: any): string => {
  if (!rider) return ""
  if (typeof rider === "string") return rider
  if (typeof rider === "object") return rider.name || rider.username || rider.first_name || (rider.id ? String(rider.id) : "")
  return String(rider)
}

// ─── Urgency ──────────────────────────────────────────────────────────────────
const urgency = (d: string, s: string) => {
  if (s !== "pending" && s !== "processing") return "ok"
  const m = minsAgo(d)
  return m > 25 ? "critical" : m > 15 ? "warning" : "ok"
}

// ─── Status Badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const cfg: Record<string, { bg: string; text: string; label: string }> = {
    pending: { bg: "bg-amber-100", text: "text-amber-700", label: "Pending" },
    processing: { bg: "bg-blue-100", text: "text-blue-700", label: "In Prep" },
    completed: { bg: "bg-green-100", text: "text-green-700", label: "Completed" },
    cancelled: { bg: "bg-red-100", text: "text-red-600", label: "Cancelled" },
  }
  const c = cfg[status] || cfg.pending
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold ${c.bg} ${c.text}`}>
      {c.label}
    </span>
  )
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KPICard({
  label, value, sub, positive, icon: Icon, iconBg, iconColor
}: {
  label: string; value: string; sub: string; positive?: boolean;
  icon: any; iconBg: string; iconColor: string
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1 leading-none">{value}</p>
        </div>
        <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${iconBg}`}>
          <Icon className={`h-5 w-5 ${iconColor}`} />
        </div>
      </div>
      <div className="flex items-center gap-1">
        {positive !== undefined && (
          positive
            ? <ArrowUpRight className="h-3.5 w-3.5 text-green-500" />
            : <ArrowDownRight className="h-3.5 w-3.5 text-red-500" />
        )}
        <p className={`text-xs font-medium ${positive ? "text-green-600" : positive === false ? "text-red-500" : "text-gray-500"}`}>{sub}</p>
      </div>
    </div>
  )
}

// ─── Peak Hours from Real Orders ──────────────────────────────────────────────
function PeakHoursChart({ orders }: { orders: any[] }) {
  // Build hourly counts from real orders
  const hourCounts: Record<number, number> = {}
  for (let h = 0; h < 24; h++) hourCounts[h] = 0
  orders.forEach(o => {
    const d = o.created_at || o.date
    if (!d) return
    const dt = new Date(d)
    if (!isNaN(dt.getTime())) {
      hourCounts[dt.getHours()] = (hourCounts[dt.getHours()] || 0) + 1
    }
  })

  // Show hours 8am-10pm
  const displayHours = [8,9,10,11,12,13,14,15,16,17,18,19,20,21,22]
  const data = displayHours.map(h => ({
    hour: h < 12 ? `${h}am` : h === 12 ? '12pm' : `${h - 12}pm`,
    orders: hourCounts[h] || 0,
  }))

  const max = Math.max(...data.map(d => d.orders), 1)

  if (orders.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
        No order data available yet
      </div>
    )
  }

  return (
    <div className="relative w-full" style={{ height: 180 }}>
      <div className="absolute left-7 right-0 bottom-6 top-0 flex items-end gap-0.5">
        {data.map((d, i) => {
          const pct = (d.orders / max) * 100
          const isPeak = d.orders >= max * 0.85
          const isHigh = d.orders >= max * 0.6
          const bg = isPeak ? "bg-red-500" : isHigh ? "bg-orange-400" : "bg-blue-400"
          return (
            <div key={i} className="flex-1 flex flex-col items-center justify-end group">
              <div
                className={`w-full rounded-t-sm ${bg} transition-all group-hover:opacity-80 relative`}
                style={{ height: `${pct}%`, minHeight: pct > 0 ? 2 : 0 }}
              >
                {d.orders > 0 && (
                  <div className="opacity-0 group-hover:opacity-100 absolute -top-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[9px] px-1 py-0.5 rounded whitespace-nowrap z-10">
                    {d.orders} orders
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
      <div className="absolute left-7 right-0 bottom-0 flex">
        {data.filter((_, i) => i % 2 === 0).map((d) => (
          <div key={d.hour} className="flex-1 text-center">
            <span className="text-[9px] text-gray-400">{d.hour.replace("am", "a").replace("pm", "p")}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Top Dishes from Real Orders ──────────────────────────────────────────────
function TopDishesFromOrders({ orders }: { orders: any[] }) {
  // Count item frequencies
  const itemCounts: Record<string, number> = {}
  orders.forEach(o => {
    if (Array.isArray(o.items)) {
      o.items.forEach((item: any) => {
        const name = item.name || item.product_name || 'Unknown item'
        itemCounts[name] = (itemCounts[name] || 0) + (item.quantity || 1)
      })
    }
  })

  const sorted = Object.entries(itemCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)

  const maxOrders = sorted.length > 0 ? sorted[0][1] : 1

  if (sorted.length === 0) {
    return (
      <div className="text-center text-gray-400 text-xs py-4">
        No dish data available yet
      </div>
    )
  }

  return (
    <div className="space-y-3.5">
      {sorted.map(([name, count], i) => (
        <div key={name}>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold w-4 ${i === 0 ? "text-amber-500" : "text-gray-300"}`}>
                {i === 0 ? "🥇" : `#${i + 1}`}
              </span>
              <span className="text-xs font-medium text-gray-700" style={{ maxWidth: 150, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block" }}>
                {name}
              </span>
            </div>
            <span className="text-xs font-bold text-gray-600">{count}</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${i === 0 ? "bg-red-500" : i === 1 ? "bg-orange-400" : "bg-blue-400"}`}
              style={{ width: `${(count / maxOrders) * 100}%`, transition: "width 0.6s ease" }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [now, setNow] = useState(new Date())

  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t) }, [])

  const fetchData = useCallback(async () => {
    try {
      const data = await ordersApi.getAll()
      setOrders(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error("Error loading dashboard orders:", err)
      setOrders([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData(); const t = setInterval(fetchData, 30000); return () => clearInterval(t) }, [fetchData])

  const activeOrders = orders.filter(o => o.status === "pending" || o.status === "processing")
  const completedOrders = orders.filter(o => o.status === "completed")
  const pendingOrders = orders.filter(o => o.status === "pending")
  const totalRevenue = completedOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0)

  const greeting = now.getHours() < 12 ? "Good morning" : now.getHours() < 17 ? "Good afternoon" : "Good evening"

  return (
    <div className="space-y-6 pb-10">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{greeting}, Admin 👋</h1>
          <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
              </span>
              Live
            </span>
            ·
            {now.toLocaleDateString("en-KE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            · {now.toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setLoading(true); fetchData() }}
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl px-4 py-2.5 shadow-sm hover:border-gray-300 transition-all"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-red-500" : "text-gray-400"}`} />
            Refresh
          </button>
          <Link
            href="/admin/loyalty"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 shadow-xs hover:bg-amber-100 transition-colors"
          >
            Loyalty Program
          </Link>
          <Link
            href="/admin/support"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-xl px-3 py-2 shadow-xs hover:bg-blue-100 transition-colors"
          >
            Support Tickets
          </Link>
          <Link
            href="/admin/promotions"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-xs hover:bg-gray-50 transition-colors"
          >
            Promotions
          </Link>
          <Link
            href="/admin/finance"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 shadow-xs hover:bg-emerald-100 transition-colors"
          >
            Finance & Payouts
          </Link>
          <Link
            href="/admin/audit-logs"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 bg-stone-100 border border-stone-200 rounded-xl px-3 py-2 shadow-xs hover:bg-stone-200 transition-colors"
          >
            Audit Logs
          </Link>
          <Link
            href="/admin/operations"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2 shadow-xs hover:bg-red-100 transition-colors"
          >
            <Flame className="h-4 w-4" />
            Live Operations
          </Link>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-red-600 rounded-xl px-3.5 py-2 shadow-sm hover:bg-red-700 transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
            Manage Orders
          </Link>
        </div>
      </div>

      {/* ── KPI Row ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KPICard
          label="Revenue (Completed)"
          value={fKES(totalRevenue)}
          sub={`From ${completedOrders.length} completed orders`}
          positive={totalRevenue > 0}
          icon={DollarSign}
          iconBg="bg-green-50"
          iconColor="text-green-600"
        />
        <KPICard
          label="Active Orders"
          value={String(activeOrders.length)}
          sub={`${pendingOrders.length} pending · ${orders.filter(o => o.status === "processing").length} in kitchen`}
          icon={ShoppingBag}
          iconBg="bg-red-50"
          iconColor="text-red-600"
        />
        <KPICard
          label="Completed Orders"
          value={String(completedOrders.length)}
          sub="Orders delivered"
          positive={completedOrders.length > 0}
          icon={CheckCircle2}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        />
        <KPICard
          label="Total Orders"
          value={String(orders.length)}
          sub="All orders in system"
          icon={Clock}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />
      </div>

      {/* ── Main: Live Feed + Top Dishes ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* Live Orders Table */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
                </span>
                <h2 className="text-base font-semibold text-gray-900">Live Orders Feed</h2>
              </div>
              {activeOrders.length > 0 && (
                <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded-full">
                  {activeOrders.length} active
                </span>
              )}
            </div>
            <Link href="/admin/orders" className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700 font-medium">
              View all <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-12 px-6 py-2.5 bg-gray-50 border-b border-gray-100">
            <p className="col-span-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Order</p>
            <p className="col-span-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Customer</p>
            <p className="col-span-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Area</p>
            <p className="col-span-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Status</p>
            <p className="col-span-1 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Time</p>
            <p className="col-span-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wider text-right">Total</p>
          </div>

          <div className="divide-y divide-gray-50">
            {orders.slice(0, 7).map((order) => {
              const dateStr = order.created_at || order.date || ''
              const m = dateStr ? minsAgo(dateStr) : 0
              const u = dateStr ? urgency(dateStr, order.status) : 'ok'
              return (
                <div
                  key={order.id}
                  className={`grid grid-cols-12 px-6 py-3.5 items-center hover:bg-gray-50/80 transition-colors ${u === "critical" ? "border-l-4 border-red-500" :
                    u === "warning" ? "border-l-4 border-amber-400" :
                      "border-l-4 border-transparent"
                    }`}
                >
                  <div className="col-span-2">
                    <p className="text-sm font-bold text-gray-800">{order.id}</p>
                    {u === "critical" && (
                      <div className="flex items-center gap-1 mt-0.5">
                        <AlertTriangle className="h-3 w-3 text-red-500" />
                        <span className="text-[10px] text-red-600 font-semibold">Urgent!</span>
                      </div>
                    )}
                  </div>
                  <div className="col-span-3">
                    <p className="text-sm text-gray-800 font-medium truncate">{order.customer || order.customer_name || '—'}</p>
                    <p className="text-[11px] text-gray-400">{order.phone || order.customer_phone || ''}</p>
                  </div>
                  <div className="col-span-2">
                    {order.delivery_zone ? (
                      <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-lg border ${getZoneColor(order.delivery_zone)}`}>
                        <MapPin className="h-2.5 w-2.5" />
                        {order.delivery_zone}
                      </span>
                    ) : <span className="text-gray-400 text-xs">—</span>}
                  </div>
                  <div className="col-span-2">
                    <StatusBadge status={order.status} />
                    <div className="mt-1 flex items-center gap-1">
                      {order.assigned_rider
                        ? <span className="text-[10px] text-green-600 flex items-center gap-0.5"><Bike className="h-2.5 w-2.5" />{(getRiderName(order.assigned_rider).split(" ")[0] || getRiderName(order.assigned_rider))}</span>
                        : <span className="text-[10px] text-gray-300">No rider</span>
                      }
                    </div>
                  </div>
                  <div className="col-span-1">
                    <span className={`text-xs font-semibold ${u === "critical" ? "text-red-600" :
                      u === "warning" ? "text-amber-600" :
                        "text-gray-400"
                      }`}>{dateStr ? `${m}m` : '—'}</span>
                  </div>
                  <div className="col-span-2 text-right">
                    <p className="text-sm font-bold text-gray-900">{fKES(Number(order.total) || 0)}</p>
                  </div>
                </div>
              )
            })}
          </div>

          {orders.length === 0 && !loading && (
            <div className="text-center py-12 text-gray-400">
              <CheckCircle2 className="h-10 w-10 mx-auto mb-2 text-green-200" />
              <p className="text-sm">No orders yet.</p>
            </div>
          )}
          {loading && (
            <div className="text-center py-12 text-gray-400">
              <RefreshCw className="h-8 w-8 mx-auto mb-2 animate-spin text-red-300" />
              <p className="text-sm">Loading orders...</p>
            </div>
          )}
        </div>

        {/* Top Dishes Panel (from real orders) */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-red-500" />
              <h2 className="text-base font-semibold text-gray-900">Top Dishes</h2>
            </div>
            <span className="text-xs text-gray-400">By orders</span>
          </div>
          <div className="px-6 py-4">
            <TopDishesFromOrders orders={orders} />
          </div>
        </div>
      </div>

      {/* ── Bottom: Peak Hours ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Order Activity by Hour</h2>
            <p className="text-sm text-gray-400 mt-0.5">Based on your real order history</p>
          </div>
        </div>
        <PeakHoursChart orders={orders} />
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-50">
          <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-red-500" /><span className="text-xs text-gray-500">Peak (85%+)</span></div>
          <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-orange-400" /><span className="text-xs text-gray-500">High (60%+)</span></div>
          <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-blue-400" /><span className="text-xs text-gray-500">Normal</span></div>
        </div>
      </div>

    </div>
  )
}

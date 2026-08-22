"use client"

import { useState, useEffect, useCallback } from "react"
import {
  TrendingUp, ShoppingBag, Clock, CheckCircle2, XCircle,
  Bike, UtensilsCrossed, AlertTriangle, ChevronRight, Flame,
  RefreshCw, MapPin, DollarSign, Users, ArrowUpRight, ArrowDownRight
} from "lucide-react"
import Link from "next/link"
import { ordersApi, analyticsApi } from "@/lib/api"
import {
  DUMMY_ORDERS, RIDERS, KITCHENS, PEAK_HOURS_DATA, TOP_DISHES, getZoneColor
} from "@/lib/dummy-data"

// ─── Formatters ───────────────────────────────────────────────────────────────
const fKES = (n: number) =>
  new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", minimumFractionDigits: 0 }).format(n)

const fDate = (d: string) =>
  new Intl.DateTimeFormat("en-KE", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(d))

const minsAgo = (d: string) =>
  Math.floor((Date.now() - new Date(d).getTime()) / 60000)

// ─── Urgency ──────────────────────────────────────────────────────────────────
const urgency = (d: string, s: string) => {
  if (s !== "pending" && s !== "processing") return "ok"
  const m = minsAgo(d)
  return m > 25 ? "critical" : m > 15 ? "warning" : "ok"
}

// ─── Mini Sparkline ───────────────────────────────────────────────────────────
function Sparkline({ values, color = "#22c55e" }: { values: number[]; color?: string }) {
  const max = Math.max(...values), min = Math.min(...values), range = max - min || 1
  const W = 64, H = 24
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * W},${H - ((v - min) / range) * H}`).join(" ")
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: 64, height: 24 }} preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// ─── Peak Hours Bar Chart ─────────────────────────────────────────────────────
function PeakHoursChart() {
  const data = PEAK_HOURS_DATA
  const max = Math.max(...data.map(d => d.orders))
  const gridLines = [0, 25, 50, 75, 100]
  const chartH = 140, chartW = 100

  return (
    <div className="relative w-full" style={{ height: 180 }}>
      {/* Grid lines */}
      <div className="absolute inset-0 flex flex-col justify-between pb-8 pr-0" style={{ top: 0 }}>
        {gridLines.reverse().map(g => (
          <div key={g} className="flex items-center gap-1">
            <span className="text-[9px] text-gray-300 w-6 text-right shrink-0">{g}</span>
            <div className="flex-1 border-t border-gray-100" />
          </div>
        ))}
      </div>
      {/* Bars */}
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
                <div className="opacity-0 group-hover:opacity-100 absolute -top-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[9px] px-1 py-0.5 rounded whitespace-nowrap z-10">
                  {d.orders} orders
                </div>
              </div>
            </div>
          )
        })}
      </div>
      {/* X labels */}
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

// ─── Status Badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const cfg: Record<string, { bg: string; text: string; label: string }> = {
    pending:    { bg: "bg-amber-100",  text: "text-amber-700",  label: "Pending" },
    processing: { bg: "bg-blue-100",   text: "text-blue-700",   label: "In Prep" },
    completed:  { bg: "bg-green-100",  text: "text-green-700",  label: "Completed" },
    cancelled:  { bg: "bg-red-100",    text: "text-red-600",    label: "Cancelled" },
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
  label, value, sub, positive, icon: Icon, iconBg, iconColor, sparkline
}: {
  label: string; value: string; sub: string; positive?: boolean;
  icon: any; iconBg: string; iconColor: string; sparkline?: number[]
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
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          {positive !== undefined && (
            positive
              ? <ArrowUpRight className="h-3.5 w-3.5 text-green-500" />
              : <ArrowDownRight className="h-3.5 w-3.5 text-red-500" />
          )}
          <p className={`text-xs font-medium ${positive ? "text-green-600" : positive === false ? "text-red-500" : "text-gray-500"}`}>{sub}</p>
        </div>
        {sparkline && <Sparkline values={sparkline} color={positive ? "#22c55e" : "#ef4444"} />}
      </div>
    </div>
  )
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [orders, setOrders] = useState<any[]>(DUMMY_ORDERS)
  const [loading, setLoading] = useState(false)
  const [now, setNow] = useState(new Date())

  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t) }, [])

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const data = await ordersApi.getAll()
      if (data?.length) setOrders(data)
    } catch {}
    setLoading(false)
  }, [])

  useEffect(() => { fetchData(); const t = setInterval(fetchData, 30000); return () => clearInterval(t) }, [fetchData])

  const activeOrders = orders.filter(o => o.status === "pending" || o.status === "processing")
  const completedOrders = orders.filter(o => o.status === "completed")
  const pendingOrders = orders.filter(o => o.status === "pending")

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
            href="/admin/orders"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-red-600 rounded-xl px-4 py-2.5 shadow-sm hover:bg-red-700 transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
            Manage Orders
          </Link>
        </div>
      </div>

      {/* ── KPI Row ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KPICard
          label="Today's Revenue"
          value={fKES(42600)}
          sub="+14.2% vs yesterday"
          positive={true}
          icon={DollarSign}
          iconBg="bg-green-50"
          iconColor="text-green-600"
          sparkline={[28500, 34200, 31800, 42100, 38400, 40200, 42600]}
        />
        <KPICard
          label="Active Orders"
          value={String(activeOrders.length)}
          sub={`${pendingOrders.length} pending · ${orders.filter(o=>o.status==="processing").length} in kitchen`}
          icon={ShoppingBag}
          iconBg="bg-red-50"
          iconColor="text-red-600"
        />
        <KPICard
          label="Completed Today"
          value={String(completedOrders.length)}
          sub="Orders delivered"
          positive={true}
          icon={CheckCircle2}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        />
        <KPICard
          label="Avg. Delivery Time"
          value="28 min"
          sub="Target: ≤ 30 min"
          positive={true}
          icon={Clock}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />
      </div>

      {/* ── Main: Live Feed + Rider Board ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* Live Orders Table */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Header */}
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

          {/* Table header */}
          <div className="grid grid-cols-12 px-6 py-2.5 bg-gray-50 border-b border-gray-100">
            <p className="col-span-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Order</p>
            <p className="col-span-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Customer</p>
            <p className="col-span-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Area</p>
            <p className="col-span-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Status</p>
            <p className="col-span-1 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Time</p>
            <p className="col-span-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wider text-right">Total</p>
          </div>

          {/* Rows */}
          <div className="divide-y divide-gray-50">
            {orders.slice(0, 7).map((order) => {
              const m = minsAgo(order.date)
              const u = urgency(order.date, order.status)
              return (
                <div
                  key={order.id}
                  className={`grid grid-cols-12 px-6 py-3.5 items-center hover:bg-gray-50/80 transition-colors ${
                    u === "critical" ? "border-l-4 border-red-500" :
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
                    <p className="text-sm text-gray-800 font-medium truncate">{order.customer}</p>
                    <p className="text-[11px] text-gray-400">{order.phone}</p>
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
                        ? <span className="text-[10px] text-green-600 flex items-center gap-0.5"><Bike className="h-2.5 w-2.5" />{order.assigned_rider.split(" ")[0]}</span>
                        : <span className="text-[10px] text-gray-300">No rider</span>
                      }
                    </div>
                  </div>
                  <div className="col-span-1">
                    <span className={`text-xs font-semibold ${
                      u === "critical" ? "text-red-600" :
                      u === "warning" ? "text-amber-600" :
                      "text-gray-400"
                    }`}>{m}m</span>
                  </div>
                  <div className="col-span-2 text-right">
                    <p className="text-sm font-bold text-gray-900">{fKES(order.total)}</p>
                  </div>
                </div>
              )
            })}
          </div>

          {orders.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <CheckCircle2 className="h-10 w-10 mx-auto mb-2 text-green-200" />
              <p className="text-sm">No orders yet.</p>
            </div>
          )}
        </div>

        {/* Rider Status Panel */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Bike className="h-5 w-5 text-gray-400" />
              <h2 className="text-base font-semibold text-gray-900">Rider Status</h2>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              <span className="text-xs text-gray-500">{RIDERS.filter(r => r.status === "available").length} available</span>
            </div>
          </div>

          <div className="divide-y divide-gray-50">
            {RIDERS.map((rider) => (
              <div key={rider.id} className="flex items-center gap-4 px-6 py-4">
                <div className="relative flex-shrink-0">
                  <div className="h-10 w-10 rounded-full bg-gray-900 flex items-center justify-center">
                    <span className="text-white text-sm font-bold">{rider.avatar}</span>
                  </div>
                  <span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${
                    rider.status === "available" ? "bg-green-500" :
                    rider.status === "busy" ? "bg-amber-400" : "bg-gray-300"
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900">{rider.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <MapPin className="h-3 w-3 text-gray-300" />
                    <p className="text-xs text-gray-400 truncate">{rider.zones[0]}</p>
                  </div>
                  <p className={`text-[10px] font-medium mt-0.5 ${
                    rider.status === "available" ? "text-green-600" :
                    rider.status === "busy" ? "text-amber-600" : "text-gray-400"
                  }`}>
                    {rider.status === "available" ? "Available" : rider.status === "busy" ? "On Delivery" : "Offline"}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-base font-bold text-gray-900">{rider.ordersToday}</p>
                  <p className="text-[10px] text-gray-400">orders</p>
                  <p className="text-[10px] text-amber-500">⭐ {rider.rating}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom: Peak Hours + Top Dishes + Kitchen ── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* Peak Hours */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-gray-900">Peak Order Hours</h2>
              <p className="text-sm text-gray-400 mt-0.5">When your customers order most</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Peak window</p>
              <p className="text-sm font-bold text-red-600">7 PM – 9 PM</p>
            </div>
          </div>
          <PeakHoursChart />
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-50">
            <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-red-500" /><span className="text-xs text-gray-500">Peak (85%+)</span></div>
            <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-orange-400" /><span className="text-xs text-gray-500">High (60%+)</span></div>
            <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-blue-400" /><span className="text-xs text-gray-500">Normal</span></div>
          </div>
        </div>

        {/* Right column: Top Dishes + Kitchens */}
        <div className="lg:col-span-2 space-y-5">

          {/* Top Dishes */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-red-50 flex items-center justify-center">
                <Flame className="h-4 w-4 text-red-500" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-gray-900">Top Dishes</h2>
                <p className="text-xs text-gray-400">By orders this week</p>
              </div>
            </div>
            <div className="space-y-3.5">
              {TOP_DISHES.slice(0, 4).map((dish, i) => (
                <div key={dish.name}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold w-4 ${i === 0 ? "text-amber-500" : "text-gray-300"}`}>
                        {i === 0 ? "🥇" : `#${i + 1}`}
                      </span>
                      <span className="text-xs font-medium text-gray-700" style={{ maxWidth: 150, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block" }}>
                        {dish.name}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-gray-600">{dish.orders}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${i === 0 ? "bg-red-500" : i === 1 ? "bg-orange-400" : "bg-blue-400"}`}
                      style={{ width: `${dish.percentage}%`, transition: "width 0.6s ease" }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Kitchen Load */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center">
                <UtensilsCrossed className="h-4 w-4 text-blue-500" />
              </div>
              <h2 className="text-base font-semibold text-gray-900">Kitchen Load</h2>
            </div>
            <div className="space-y-3">
              {KITCHENS.map((k) => {
                const pct = Math.round((k.activeOrders / k.capacity) * 100)
                const isBusy = pct >= 70
                return (
                  <div key={k.id} className="flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-semibold text-gray-700">{k.name.replace(" Kitchen", "")}</p>
                        <div className="flex items-center gap-1.5">
                          {isBusy && <span className="text-[10px] text-orange-600 font-bold bg-orange-50 border border-orange-100 px-1.5 py-0.5 rounded">Busy</span>}
                          <span className="text-xs text-gray-400">{k.activeOrders}/{k.capacity}</span>
                        </div>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${pct >= 70 ? "bg-orange-500" : pct >= 40 ? "bg-amber-400" : "bg-green-500"}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import { TrendingUp, TrendingDown, DollarSign, ShoppingBag, Users, BarChart3, MapPin, UtensilsCrossed, Bike } from "lucide-react"
import { ordersApi, customersApi } from "@/lib/api"
import { getZoneColor } from "@/lib/dummy-data"

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatKES(n: number) {
  if (n >= 1_000_000) return `KES ${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `KES ${(n / 1_000).toFixed(0)}K`
  return `KES ${n}`
}

// ─── Revenue Area Chart (SVG) ─────────────────────────────────────────────────
function RevenueAreaChart({ data }: { data: { day: string; revenue: number; orders: number }[] }) {
  if (data.length === 0) {
    return <div className="flex items-center justify-center h-24 text-gray-400 text-xs">No data available</div>
  }
  const W = 400, H = 100
  const max = Math.max(...data.map(d => d.revenue), 1)
  const min = Math.min(...data.map(d => d.revenue))
  const range = max - min || 1
  const pts = data.map((d, i) => {
    const x = (i / Math.max(data.length - 1, 1)) * W
    const y = H - ((d.revenue - min) / range) * (H - 10) - 5
    return { x, y, ...d }
  })
  const linePoints = pts.map(p => `${p.x},${p.y}`).join(' ')
  const areaPoints = `0,${H} ${linePoints} ${W},${H}`

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 100 }}>
        <defs>
          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <polygon points={areaPoints} fill="url(#revGrad)" />
        <polyline points={linePoints} fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill="#ef4444" />
        ))}
      </svg>
      <div className="flex justify-between mt-1 px-1">
        {data.map(d => <span key={d.day} className="text-[10px] text-gray-400">{d.day}</span>)}
      </div>
    </div>
  )
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KPICard({ label, value, sub, icon: Icon, color, trend }: any) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-gray-500">{label}</p>
        <div className={`p-1.5 rounded-lg bg-gray-50`}>
          <Icon className={`h-4 w-4 ${color}`} />
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      {trend !== undefined && (
        <div className="flex items-center gap-1 mt-1">
          {trend > 0
            ? <TrendingUp className="h-3 w-3 text-green-500" />
            : <TrendingDown className="h-3 w-3 text-red-500" />}
          <p className={`text-xs ${trend > 0 ? 'text-green-600' : 'text-red-500'}`}>
            {sub}
          </p>
        </div>
      )}
      {trend === undefined && (
        <p className="text-xs text-gray-500 mt-1">{sub}</p>
      )}
    </div>
  )
}

const DATE_RANGES = ['Today', '7 Days', '30 Days', 'All Time']

export default function AnalyticsPage() {
  const [range, setRange] = useState('7 Days')
  const [liveOrders, setLiveOrders] = useState<any[]>([])
  const [liveCustomersCount, setLiveCustomersCount] = useState<number>(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        const [ordersData, customersData] = await Promise.all([
          ordersApi.getAll().catch(() => []),
          customersApi.getAll().catch(() => [])
        ])
        setLiveOrders(Array.isArray(ordersData) ? ordersData : [])
        setLiveCustomersCount(Array.isArray(customersData) ? customersData.length : 0)
      } catch (err) {
        console.error("Error loading analytics data:", err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  // Filter by date range
  const filteredOrders = liveOrders.filter(o => {
    if (range === 'All Time') return true
    const d = new Date(o.created_at || o.date || 0)
    if (isNaN(d.getTime())) return false
    const days = range === 'Today' ? 1 : range === '7 Days' ? 7 : 30
    return Date.now() - d.getTime() < days * 86400000
  })

  const totalRevenue = filteredOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0)
  const totalOrders = filteredOrders.length
  const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0

  // Build 7-day revenue trend from real orders
  const revenueTrend = (() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const dayCounts: Record<number, { revenue: number; orders: number }> = {}
    for (let i = 0; i < 7; i++) dayCounts[i] = { revenue: 0, orders: 0 }
    liveOrders.forEach(o => {
      const d = new Date(o.created_at || o.date || 0)
      if (!isNaN(d.getTime())) {
        const dayIdx = (d.getDay() + 6) % 7 // Monday=0
        dayCounts[dayIdx].revenue += Number(o.total) || 0
        dayCounts[dayIdx].orders += 1
      }
    })
    return days.map((day, i) => ({ day, ...dayCounts[i] }))
  })()

  // Build top dishes from real orders
  const topDishes = (() => {
    const counts: Record<string, number> = {}
    liveOrders.forEach(o => {
      if (Array.isArray(o.items)) {
        o.items.forEach((item: any) => {
          const name = item.name || item.product_name || 'Unknown'
          counts[name] = (counts[name] || 0) + (item.quantity || 1)
        })
      }
    })
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 4)
    const maxCount = sorted.length > 0 ? sorted[0][1] : 1
    return sorted.map(([name, orders]) => ({
      name,
      orders,
      percentage: Math.round((orders / maxCount) * 100),
      revenue: 0, // Revenue per dish not directly available without product price
    }))
  })()

  // Build zone revenue from real orders
  const zoneRevenue = (() => {
    const zones: Record<string, { revenue: number; orders: number }> = {}
    liveOrders.forEach(o => {
      const zone = o.delivery_zone || 'Other'
      if (!zones[zone]) zones[zone] = { revenue: 0, orders: 0 }
      zones[zone].revenue += Number(o.total) || 0
      zones[zone].orders += 1
    })
    const total = Object.values(zones).reduce((s, z) => s + z.revenue, 1)
    return Object.entries(zones)
      .sort((a, b) => b[1].revenue - a[1].revenue)
      .slice(0, 4)
      .map(([zone, data]) => ({
        zone,
        revenue: data.revenue,
        orders: data.orders,
        percentage: Math.round((data.revenue / total) * 100),
      }))
  })()

  const kpis = [
    { label: 'Total Revenue', value: `KES ${totalRevenue.toLocaleString()}`, sub: 'From real orders', icon: DollarSign, color: 'text-green-500' },
    { label: 'Total Orders', value: totalOrders.toString(), sub: `${range} period`, icon: ShoppingBag, color: 'text-blue-500' },
    { label: 'Total Customers', value: liveCustomersCount.toString(), sub: 'Registered customers', icon: Users, color: 'text-purple-500' },
    { label: 'Avg. Order Value', value: `KES ${avgOrderValue.toLocaleString()}`, sub: 'Per order', icon: BarChart3, color: 'text-orange-500' },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        <div className="text-center">
          <div className="h-8 w-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm">Loading analytics...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Business Analytics</h1>
          <p className="text-xs text-gray-500 mt-0.5">Real-time insights from your M-Fish operations</p>
        </div>
        <div className="flex gap-1">
          {DATE_RANGES.map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${range === r ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map(k => <KPICard key={k.label} {...k} />)}
      </div>

      {/* Revenue Trend + Top Dishes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Revenue Area Chart */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-1">
            <div>
              <h2 className="font-semibold text-sm text-gray-900">Revenue Trend (7 Days)</h2>
              <p className="text-xs text-gray-400">By day of week from all orders</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-gray-900">{formatKES(totalRevenue)}</p>
              <p className="text-[10px] text-gray-400">{totalOrders} total orders</p>
            </div>
          </div>
          <RevenueAreaChart data={revenueTrend} />
          {revenueTrend.some(d => d.revenue > 0) && (
            <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-gray-50">
              {revenueTrend.filter(d => d.revenue > 0).slice(-3).map(d => (
                <div key={d.day} className="text-center">
                  <p className="text-xs font-bold text-gray-800">{formatKES(d.revenue)}</p>
                  <p className="text-[10px] text-gray-400">{d.day} · {d.orders} orders</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Dishes */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <UtensilsCrossed className="h-4 w-4 text-red-500" />
            <div>
              <h2 className="font-semibold text-sm text-gray-900">Top Dishes</h2>
              <p className="text-xs text-gray-400">By units sold (from order history)</p>
            </div>
          </div>
          {topDishes.length === 0 ? (
            <div className="text-center text-gray-400 text-xs py-8">
              <UtensilsCrossed className="h-8 w-8 mx-auto mb-2 text-gray-200" />
              <p>No order items data available yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {topDishes.map((dish, i) => (
                <div key={dish.name}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-xs font-bold w-4 ${i === 0 ? 'text-red-500' : i === 1 ? 'text-orange-400' : 'text-gray-400'}`}>#{i + 1}</span>
                      <span className="text-xs font-medium text-gray-800 truncate" style={{ maxWidth: 130 }}>{dish.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-gray-700">{dish.orders}</span>
                      <span className="text-[9px] text-gray-400 ml-1">sold</span>
                    </div>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${i === 0 ? 'bg-red-500' : i === 1 ? 'bg-orange-400' : i === 2 ? 'bg-blue-400' : 'bg-gray-300'}`}
                      style={{ width: `${dish.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Zone Revenue */}
      {zoneRevenue.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="h-4 w-4 text-blue-500" />
            <div>
              <h2 className="font-semibold text-sm text-gray-900">Delivery Zones</h2>
              <p className="text-xs text-gray-400">Revenue by delivery area</p>
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {zoneRevenue.map((zone, i) => (
              <div key={zone.zone}>
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${getZoneColor(zone.zone)}`}>
                    {zone.zone}
                  </span>
                  <span className="text-xs font-bold text-gray-800">{formatKES(zone.revenue)}</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${i === 0 ? 'bg-red-500' : i === 1 ? 'bg-blue-500' : i === 2 ? 'bg-purple-400' : 'bg-gray-400'}`}
                    style={{ width: `${zone.percentage}%` }}
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-1">{zone.orders} orders</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state when no data */}
      {liveOrders.length === 0 && (
        <div className="bg-gray-50 rounded-xl border border-dashed border-gray-200 p-12 text-center text-gray-400">
          <BarChart3 className="h-10 w-10 mx-auto mb-3 text-gray-300" />
          <p className="text-sm font-semibold text-gray-600">No analytics data available</p>
          <p className="text-xs mt-1">Analytics will appear once customers start placing orders.</p>
        </div>
      )}

      {/* Insight Bar */}
      {liveOrders.length > 0 && (
        <div className="bg-gray-900 rounded-xl p-4 text-white flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-red-600 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="h-4 w-4 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold">Live Insight</p>
            <p className="text-xs text-gray-400 mt-0.5">
              You have <strong className="text-white">{totalOrders} orders</strong> totaling{' '}
              <strong className="text-white">{formatKES(totalRevenue)}</strong> in the selected period.{' '}
              {avgOrderValue > 0 && <>Average order value: <strong className="text-white">{formatKES(avgOrderValue)}</strong>.</>}
            </p>
          </div>
        </div>
      )}

    </div>
  )
}

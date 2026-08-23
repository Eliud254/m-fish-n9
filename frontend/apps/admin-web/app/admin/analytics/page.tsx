"use client"

import { useState } from "react"
import { TrendingUp, TrendingDown, DollarSign, ShoppingBag, Users, Bike, UtensilsCrossed, BarChart3, MapPin } from "lucide-react"
import { PEAK_HOURS_DATA, TOP_DISHES, REVENUE_TREND, ZONE_REVENUE, RIDERS, getZoneColor } from "@/lib/dummy-data"

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatKES(n: number) {
  if (n >= 1_000_000) return `KES ${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `KES ${(n / 1_000).toFixed(0)}K`
  return `KES ${n}`
}

// ─── Revenue Area Chart (SVG) ─────────────────────────────────────────────────
function RevenueAreaChart({ data }: { data: typeof REVENUE_TREND }) {
  const W = 400, H = 100
  const max = Math.max(...data.map(d => d.revenue))
  const min = Math.min(...data.map(d => d.revenue))
  const range = max - min || 1
  const pts = data.map((d, i) => {
    const x = (i / (data.length - 1)) * W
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

// ─── Hourly Heatmap ───────────────────────────────────────────────────────────
function HourlyHeatmap({ data }: { data: typeof PEAK_HOURS_DATA }) {
  const max = Math.max(...data.map(d => d.orders))
  return (
    <div className="grid grid-cols-9 gap-1 mt-2">
      {data.map((d) => {
        const intensity = d.orders / max
        const bg =
          intensity >= 0.85 ? 'bg-red-600' :
            intensity >= 0.65 ? 'bg-orange-400' :
              intensity >= 0.45 ? 'bg-amber-300' :
                intensity >= 0.25 ? 'bg-blue-300' :
                  'bg-gray-100'
        return (
          <div key={d.hour} className="text-center">
            <div className={`h-8 rounded-md ${bg} flex items-center justify-center`} title={`${d.hour}: ${d.orders} orders`}>
              <span className={`text-[9px] font-bold ${intensity >= 0.45 ? 'text-white' : 'text-gray-600'}`}>{d.orders}</span>
            </div>
            <p className="text-[9px] text-gray-400 mt-0.5">{d.hour.replace('am', '').replace('pm', '')}</p>
          </div>
        )
      })}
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
      <div className="flex items-center gap-1 mt-1">
        {trend > 0
          ? <TrendingUp className="h-3 w-3 text-green-500" />
          : <TrendingDown className="h-3 w-3 text-red-500" />}
        <p className={`text-xs ${trend > 0 ? 'text-green-600' : 'text-red-500'}`}>
          {Math.abs(trend)}% vs last week
        </p>
      </div>
    </div>
  )
}

// ─── Analytics Page ───────────────────────────────────────────────────────────
import { useEffect } from "react"
import { ordersApi, customersApi } from "@/lib/api"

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
          ordersApi.getAll(),
          customersApi.getAll()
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

  const totalRevenue = liveOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0)
  const totalOrders = liveOrders.length
  const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0

  const kpis = [
    { label: 'Total Revenue', value: `KES ${totalRevenue.toLocaleString()}`, trend: 14.2, icon: DollarSign, color: 'text-green-500' },
    { label: 'Total Orders', value: totalOrders.toString(), trend: 9.1, icon: ShoppingBag, color: 'text-blue-500' },
    { label: 'Total Customers', value: liveCustomersCount.toString(), trend: 6.8, icon: Users, color: 'text-purple-500' },
    { label: 'Avg. Order Value', value: `KES ${avgOrderValue.toLocaleString()}`, trend: -2.4, icon: BarChart3, color: 'text-orange-500' },
  ]

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Business Analytics</h1>
          <p className="text-xs text-gray-500 mt-0.5">Insights to grow the M-Fish brand</p>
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

      {/* Revenue Trend + Hourly heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Revenue Area Chart */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-1">
            <div>
              <h2 className="font-semibold text-sm text-gray-900">Revenue Trend</h2>
              <p className="text-xs text-gray-400">Past 7 days</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-gray-900">KES 318,300</p>
              <p className="text-[10px] text-green-600 flex items-center gap-0.5 justify-end"><TrendingUp className="h-3 w-3" />+14.2% vs last week</p>
            </div>
          </div>
          <RevenueAreaChart data={REVENUE_TREND} />
          <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-gray-50">
            {REVENUE_TREND.slice(-3).map(d => (
              <div key={d.day} className="text-center">
                <p className="text-xs font-bold text-gray-800">{formatKES(d.revenue)}</p>
                <p className="text-[10px] text-gray-400">{d.day} · {d.orders} orders</p>
              </div>
            ))}
          </div>
        </div>

        {/* Peak Hours Heatmap */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-1">
            <div>
              <h2 className="font-semibold text-sm text-gray-900">Order Peak Hours</h2>
              <p className="text-xs text-gray-400">When your customers are hungriest</p>
            </div>
          </div>
          <HourlyHeatmap data={PEAK_HOURS_DATA} />
          <div className="flex items-center gap-3 mt-3 pt-3 border-t border-gray-50 flex-wrap">
            <div className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-red-600" /><span className="text-[10px] text-gray-500">Peak</span></div>
            <div className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-orange-400" /><span className="text-[10px] text-gray-500">High</span></div>
            <div className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-amber-300" /><span className="text-[10px] text-gray-500">Moderate</span></div>
            <div className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-blue-300" /><span className="text-[10px] text-gray-500">Low</span></div>
            <p className="ml-auto text-[10px] text-gray-400">Tip: Peak dinner rush is 7–9 PM.</p>
          </div>
        </div>
      </div>

      {/* Bottom Row: Top Dishes + Zone Revenue + Rider Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Top Dishes */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <UtensilsCrossed className="h-4 w-4 text-red-500" />
            <div>
              <h2 className="font-semibold text-sm text-gray-900">Top Dishes</h2>
              <p className="text-xs text-gray-400">By units sold</p>
            </div>
          </div>
          <div className="space-y-4">
            {TOP_DISHES.map((dish, i) => (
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
                <p className="text-[10px] text-gray-400 mt-0.5">{formatKES(dish.revenue)} revenue</p>
              </div>
            ))}
          </div>
        </div>

        {/* Zone Revenue */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="h-4 w-4 text-blue-500" />
            <div>
              <h2 className="font-semibold text-sm text-gray-900">Delivery Zones</h2>
              <p className="text-xs text-gray-400">Revenue by area</p>
            </div>
          </div>
          <div className="space-y-3">
            {ZONE_REVENUE.map((zone, i) => (
              <div key={zone.zone}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${getZoneColor(zone.zone)}`}>
                      {zone.zone}
                    </span>
                    <span className="text-[10px] text-gray-400">{zone.orders} orders</span>
                  </div>
                  <span className="text-xs font-bold text-gray-800">{formatKES(zone.revenue)}</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${i === 0 ? 'bg-red-500' : i === 1 ? 'bg-blue-500' : i === 2 ? 'bg-purple-400' : 'bg-gray-400'}`}
                    style={{ width: `${zone.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Rider Leaderboard */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Bike className="h-4 w-4 text-green-500" />
            <div>
              <h2 className="font-semibold text-sm text-gray-900">Rider Leaderboard</h2>
              <p className="text-xs text-gray-400">Deliveries completed today</p>
            </div>
          </div>
          <div className="space-y-3">
            {[...RIDERS].sort((a, b) => b.ordersToday - a.ordersToday).map((rider, i) => (
              <div key={rider.id} className="flex items-center gap-3">
                <span className={`text-sm font-bold w-5 ${i === 0 ? 'text-amber-500' : 'text-gray-400'}`}>
                  #{i + 1}
                </span>
                <div className="w-7 h-7 rounded-full bg-gray-900 flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-[10px] font-bold">{rider.avatar}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-800 truncate">{rider.name}</p>
                  <p className="text-[10px] text-gray-400">{rider.zones[0]} · Rating {rider.rating}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">{rider.ordersToday}</p>
                  <p className="text-[9px] text-gray-400">deliveries</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-gray-50">
            <p className="text-[10px] text-gray-400">
              Total deliveries today: <strong>{RIDERS.reduce((s, r) => s + r.ordersToday, 0)}</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Insight Bar */}
      <div className="bg-gray-900 rounded-xl p-4 text-white flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="h-8 w-8 rounded-lg bg-red-600 flex items-center justify-center flex-shrink-0">
          <TrendingUp className="h-4 w-4 text-white" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold">Growth Insight</p>
          <p className="text-xs text-gray-400 mt-0.5">
            Your busiest hours are <strong className="text-white">1 PM</strong> and <strong className="text-white">8 PM</strong>.
            CBD and Westlands drive 45% of your revenue.
            Consider opening a <strong className="text-white">2nd kitchen in Westlands</strong> to reduce delivery times during peak hours.
          </p>
        </div>
      </div>

    </div>
  )
}

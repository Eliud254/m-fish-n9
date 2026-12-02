"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Search, Plus, Filter, MoreHorizontal, ArrowUpRight, ArrowDownRight, 
  ChevronDown, Settings, Download, Share, User, Flame
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { ordersApi } from "@/lib/api"

// ─── Formatters ────────────────────────────────────────────────────────────────
const fKES = (n: number) => `KES ${n.toLocaleString()}`
const fTime = (iso: string) => {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return "—"
  return d.toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" })
}
const fDate = (iso: string) => {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return "—"
  return d.toLocaleDateString("en-KE", { month: "short", day: "numeric" })
}

// ─── Custom Visualizations ──────────────────────────────────────────────────────

function OrderVolumePills({ orders }: { orders: any[] }) {
  // Simulating the "Deals amount" pill chart from the image
  const data = [
    { label: "M", val: 30, color: "bg-blue-100 text-blue-600" },
    { label: "T", val: 65, color: "bg-rose-100 text-rose-600" },
    { label: "W", val: 40, color: "bg-green-100 text-green-600" },
    { label: "T", val: 90, color: "bg-yellow-100 text-yellow-600" },
    { label: "F", val: 55, color: "bg-purple-100 text-purple-600" },
  ]
  const max = 100

  return (
    <div className="flex items-end justify-between h-40 gap-3 mt-4">
      {data.map((d, i) => (
        <div key={i} className="flex flex-col items-center gap-2 h-full flex-1 justify-end">
          <div className="w-full bg-gray-50 rounded-full relative overflow-hidden" style={{ height: '100%' }}>
            <div 
              className={`absolute bottom-0 left-0 right-0 rounded-full transition-all duration-1000 ${d.color.split(' ')[0]}`}
              style={{ height: `${(d.val / max) * 100}%` }}
            >
              {/* Fake logo/icon inside the pill like the reference */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-6 h-6 bg-white rounded-full shadow-sm flex items-center justify-center font-bold text-[10px] uppercase">
                {d.label}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function RevenueGradientChart({ orders }: { orders: any[] }) {
  const W = 800, H = 180
  // Fake sparkline data resembling the image
  const pts = "0,160 50,150 100,155 150,140 200,145 250,130 300,135 350,120 400,140 450,135 500,125 550,130 600,110 650,125 700,90 750,105 800,80"
  
  return (
    <div className="relative w-full h-[200px] mt-6">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#e11d48" />
            <stop offset="100%" stopColor="#fb923c" />
          </linearGradient>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e11d48" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
          </linearGradient>
        </defs>
        
        {/* Soft grid lines */}
        <line x1="0" y1="45" x2="800" y2="45" stroke="#f3f4f6" strokeWidth="1" strokeDasharray="5 5" />
        <line x1="0" y1="90" x2="800" y2="90" stroke="#f3f4f6" strokeWidth="1" strokeDasharray="5 5" />
        <line x1="0" y1="135" x2="800" y2="135" stroke="#f3f4f6" strokeWidth="1" strokeDasharray="5 5" />

        {/* Fill */}
        <polygon points={`0,180 ${pts} 800,180`} fill="url(#areaGrad)" />
        {/* Line */}
        <polyline points={pts} fill="none" stroke="url(#lineGrad)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        
        {/* Data points (dots) */}
        <circle cx="250" cy="130" r="5" fill="#3b82f6" stroke="#fff" strokeWidth="2.5" className="shadow-lg" />
        <circle cx="500" cy="125" r="5" fill="#e11d48" stroke="#fff" strokeWidth="2.5" />
        <circle cx="700" cy="90" r="5" fill="#22c55e" stroke="#fff" strokeWidth="2.5" />
        
        {/* Floating labels like the reference */}
        <g transform="translate(250, 110)">
          <rect x="-25" y="-15" width="50" height="20" rx="10" fill="#e11d48" />
          <text x="0" y="-1" fill="#fff" fontSize="9" fontWeight="bold" textAnchor="middle" alignmentBaseline="middle">KES 4k</text>
        </g>
        <g transform="translate(500, 105)">
          <rect x="-25" y="-15" width="50" height="20" rx="10" fill="#e11d48" />
          <text x="0" y="-1" fill="#fff" fontSize="9" fontWeight="bold" textAnchor="middle" alignmentBaseline="middle">KES 8k</text>
        </g>
      </svg>
      {/* X Axis Labels */}
      <div className="flex justify-between px-2 text-[11px] font-bold text-gray-400 mt-2">
        <span>W 1</span>
        <span>W 2</span>
        <span>W 3</span>
        <span>W 4</span>
        <span>W 5</span>
        <span>W 6</span>
        <span>W 7</span>
        <span>W 8</span>
        <span>W 9</span>
        <span>W 10</span>
        <span>W 11</span>
      </div>
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [orders, setOrders] = useState<any[]>([])
  
  useEffect(() => {
    ordersApi.getAll().then(data => {
      setOrders(Array.isArray(data) ? data : [])
    })
  }, [])

  // Calculate some dummy stats for visual parity
  const totalRev = orders.reduce((s, o) => s + (Number(o.total) || 0), 0) || 528976

  return (
    <div className="pb-16 pt-2 font-sans max-w-[1200px] mx-auto">
      
      {/* ── Top Bar ── */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-full border border-gray-100 shadow-sm w-96">
          <Search className="w-4 h-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Try searching 'insights'" 
            className="bg-transparent border-none outline-none text-[13px] text-gray-600 w-full placeholder:text-gray-400"
          />
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center -space-x-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="w-8 h-8 rounded-full border-2 border-[#f2f2f2] bg-gray-200 overflow-hidden relative">
                <Image src={`https://api.dicebear.com/7.x/notionists/svg?seed=${i}`} alt="Avatar" fill />
              </div>
            ))}
          </div>
          <button className="w-8 h-8 bg-brand rounded-full flex items-center justify-center text-white hover:bg-rose-700 transition-colors shadow-md shadow-rose-500/30">
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* ── Hero Section (Revenue + Top Stats) ── */}
      <div className="flex flex-col xl:flex-row gap-6 mb-6">
        
        {/* Left Side: Revenue */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">System Report</h1>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-semibold text-gray-500">Timeframe</span>
                <button className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-gray-200 text-[12px] font-bold text-gray-700 hover:bg-gray-50">
                  Sep 1 – Nov 30, 2026 <ChevronDown className="w-3 h-3" />
                </button>
              </div>
              <div className="flex bg-white rounded-full border border-gray-200 p-1">
                <button className="p-1.5 hover:bg-gray-100 rounded-full text-gray-600"><Settings className="w-4 h-4" /></button>
                <button className="p-1.5 hover:bg-gray-100 rounded-full text-gray-600"><Download className="w-4 h-4" /></button>
                <button className="p-1.5 hover:bg-gray-100 rounded-full text-gray-600"><Share className="w-4 h-4" /></button>
              </div>
            </div>
          </div>

          <div className="mb-2">
            <p className="text-[14px] font-bold text-gray-400 mb-1">Total Revenue</p>
            <div className="flex items-end gap-4">
              <span className="text-[36px] font-black text-gray-900 tracking-tighter leading-none">
                {fKES(totalRev)}<span className="text-gray-300">.82</span>
              </span>
              <div className="flex items-center gap-2 mb-2">
                <span className="flex items-center gap-1 bg-brand text-white px-2 py-0.5 rounded-full text-[11px] font-bold">
                  <ArrowUpRight className="w-3 h-3" /> 7.9%
                </span>
                <span className="bg-rose-100 text-brand px-2 py-0.5 rounded-full text-[11px] font-bold">
                  $27,335.09
                </span>
              </div>
            </div>
            <p className="text-[12px] font-semibold text-gray-500 mt-2">
              vs prev. {fKES(501641)} Jun 1 - Aug 31, 2026 ▾
            </p>
          </div>

          {/* Revenue Progress Bar */}
          <div className="mt-8 flex gap-1 h-3 rounded-full overflow-hidden w-full max-w-xl">
            <div className="bg-gray-300 w-[40%]" />
            <div className="bg-blue-400 w-[30%]" />
            <div className="bg-emerald-400 w-[20%]" />
            <div className="bg-gray-800 w-[10%]" />
          </div>
          <div className="flex gap-4 max-w-xl justify-between mt-2 text-[11px] font-bold text-gray-500">
            <span>$209,633</span>
            <span>$156,841</span>
            <span>$117,115</span>
            <span className="text-gray-900 flex items-center gap-1"><span className="w-3 h-3 bg-gray-900 text-white rounded-full flex items-center justify-center text-[8px]">C</span> $45,386</span>
          </div>
        </div>

        {/* Right Side: Small Highlight Cards */}
        <div className="flex flex-col justify-end gap-3 pb-8">
          <div className="flex gap-3">
            <div className="soft-card p-4 w-36 flex flex-col justify-between">
              <p className="text-[11px] font-bold text-gray-500">Top product</p>
              <div>
                <p className="text-xl font-black text-gray-900">72</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-5 h-5 bg-blue-100 rounded-full" />
                  <span className="text-[12px] font-bold text-gray-700">Burger</span>
                </div>
              </div>
            </div>
            <div className="dark-card p-4 w-36 flex flex-col justify-between relative overflow-hidden">
              <p className="text-[12px] font-bold text-gray-400">Largest order</p>
              <div>
                <p className="text-lg font-black text-white">{fKES(42300)}</p>
                <p className="text-[12px] font-bold text-gray-300 mt-1">Table 12</p>
              </div>
              <div className="absolute top-4 right-4 w-6 h-6 bg-white/10 rounded-full flex items-center justify-center">
                <span className="text-[10px]">★</span>
              </div>
            </div>
          </div>
          
          {/* Mini Stat Pills Row */}
          <div className="flex gap-3">
            {[
              { label: "Orders", val: "256", badge: "5", bg: "bg-gray-100", text: "text-gray-600" },
              { label: "Value", val: "528k", badge: "7.9%", bg: "bg-rose-100", text: "text-rose-600" },
              { label: "Win rate", val: "44%", badge: "1.2%", bg: "bg-gray-100", text: "text-gray-600" },
            ].map(stat => (
              <div key={stat.label} className="soft-card px-3 py-2.5 flex flex-col items-center justify-center flex-1">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{stat.label}</p>
                <div className={`mt-1 px-2.5 py-0.5 rounded-full text-[12px] font-black ${stat.bg} ${stat.text}`}>
                  {stat.val}
                </div>
                <p className="text-[10px] font-bold text-gray-500 mt-1 flex items-center gap-0.5">
                  <ArrowUpRight className="w-3 h-3" /> {stat.badge}
                </p>
              </div>
            ))}
            <button className="bg-gray-900 text-white rounded-[1.25rem] px-4 text-[13px] font-bold hover:bg-gray-800 transition-colors">
              Details
            </button>
          </div>
        </div>
      </div>

      {/* ── Main Content Grid ── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* Left Column */}
        <div className="flex flex-col gap-6">
          
          {/* Platform value and Order Sources split */}
          <div className="flex gap-6">
            
            {/* List of Platforms/Categories */}
            <div className="soft-card p-5 flex-1">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center text-brand">
                    <User className="w-4 h-4" />
                  </div>
                  <p className="text-[12px] font-bold text-gray-900 leading-tight">Platform value<br/><span className="text-gray-400">Dine-in ▾</span></p>
                </div>
                <button className="px-3 py-1 bg-gray-100 rounded-full text-[11px] font-bold text-gray-600 flex items-center gap-1">
                  Filters <Filter className="w-3 h-3" />
                </button>
              </div>

              <div className="space-y-4">
                {[
                  { name: "Dine-in", val: 227459, pct: 43, color: "text-rose-500 bg-rose-50" },
                  { name: "Takeaway", val: 142823, pct: 27, color: "text-purple-500 bg-purple-50" },
                  { name: "Delivery", val: 99935, pct: 11, color: "text-blue-500 bg-blue-50" },
                  { name: "Online", val: 37028, pct: 7, color: "text-green-500 bg-green-50" },
                ].map(item => (
                  <div key={item.name} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer group">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${item.color}`}>
                        <div className="w-4 h-4 rounded-full border-2 border-current" />
                      </div>
                      <span className="text-[13px] font-bold text-gray-700">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[13px] font-black text-gray-900">${item.val.toLocaleString()}</span>
                      <span className="text-[11px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md group-hover:bg-white">{item.pct}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pill Bar Chart */}
            <div className="soft-card p-5 flex-1 flex flex-col">
              <div className="flex justify-between items-center mb-2">
                <p className="text-[12px] font-bold text-gray-900">Volume by source</p>
                <button className="px-3 py-1 bg-gray-100 rounded-full text-[11px] font-bold text-gray-600 flex items-center gap-1">
                  Filters <Filter className="w-3 h-3" />
                </button>
              </div>
              <div className="flex-1 w-full">
                <OrderVolumePills orders={orders} />
              </div>
              <p className="text-[11px] font-bold text-gray-400 mt-4 text-center">Orders amount<br/>by channel category ▾</p>
            </div>
          </div>

          {/* Average Monthly Card (Pink) */}
          <div className="gradient-pink-card p-6 relative overflow-hidden flex items-center justify-between">
            {/* Background pattern fake */}
            <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 10px 10px, white 2px, transparent 0)', backgroundSize: '20px 20px' }} />
            
            <div>
              <p className="text-[11px] font-bold text-rose-200 uppercase tracking-widest rotate-180" style={{ writingMode: 'vertical-rl' }}>Average monthly</p>
            </div>
            
            <div className="flex-1 ml-6 space-y-4 relative z-10">
              <div>
                <p className="text-[11px] font-bold text-white/80">Revenue</p>
                <p className="text-[15px] font-black text-white">$18,552</p>
              </div>
              <div>
                <p className="text-[11px] font-bold text-white/80">Orders</p>
                <p className="text-[14px] font-bold text-white">373 <span className="text-white/60 text-[12px] font-medium">97 / 276</span></p>
              </div>
              <div>
                <p className="text-[11px] font-bold text-white/80">Growth</p>
                <p className="text-[14px] font-bold text-white">16% <span className="text-white/60 text-[12px] font-medium">51 / 318</span></p>
              </div>
            </div>

            {/* Right side mini bar charts inside the pink card */}
            <div className="flex gap-3 h-24 items-end relative z-10">
              {[60, 40, 80, 50].map((h, i) => (
                <div key={i} className="w-6 bg-white/20 rounded-full relative" style={{ height: '100%' }}>
                  <div className="absolute bottom-0 left-0 right-0 bg-white rounded-full" style={{ height: `${h}%` }} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-6">
          
          {/* Table / List */}
          <div className="soft-card p-5">
            <div className="grid grid-cols-6 gap-2 mb-4 px-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">
              <span className="col-span-2 text-left">Staff</span>
              <span>Revenue</span>
              <span>Orders</span>
              <span>KPI</span>
              <span>Rating</span>
            </div>
            
            <div className="space-y-2">
              {[
                { name: "Armin A.", rev: 209633, ord: 41, total: 118, kpi: 0.84, w: 12, l: 29 },
                { name: "Mikasa A.", rev: 156841, ord: 54, total: 103, kpi: 0.89, w: 21, l: 33, active: true },
              ].map((row, i) => (
                <div key={i} className={`grid grid-cols-6 items-center gap-2 px-2 py-3 rounded-xl transition-colors ${row.active ? "bg-blue-50/50" : "hover:bg-gray-50"}`}>
                  <div className="col-span-2 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full overflow-hidden relative border border-gray-200">
                       <Image src={`https://api.dicebear.com/7.x/notionists/svg?seed=${row.name}`} alt="Avatar" fill />
                    </div>
                    <span className="text-[13px] font-bold text-gray-900">{row.name}</span>
                  </div>
                  <div className="text-[13px] font-bold text-gray-900 text-right">${row.rev.toLocaleString()}</div>
                  <div className="flex justify-end items-center gap-1.5 text-[11px] font-bold text-gray-500">
                    <span className="bg-gray-900 text-white px-1.5 py-0.5 rounded-full">{row.ord}</span> {row.total}
                  </div>
                  <div className="text-[13px] font-bold text-gray-900 text-right">{row.kpi}</div>
                  <div className="flex justify-end items-center gap-1.5 text-[11px] font-bold text-gray-500">
                     <span className="bg-gray-900 text-white px-1.5 py-0.5 rounded-full">{row.w}</span> {row.l}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100 px-2">
              <span className="text-[11px] font-bold text-gray-400">Top tags:</span>
              <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-[11px] font-bold flex items-center gap-1"><Flame className="w-3 h-3" /> Fast Service</span>
              <span className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-[11px] font-bold flex items-center gap-1">👍 Top review</span>
            </div>
          </div>

          {/* Large Line Chart Card */}
          <div className="soft-card p-6 flex-1 flex flex-col">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-[13px] font-bold text-gray-900">Platform performance</p>
                <div className="flex items-center gap-4 mt-4">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
                    <div className="w-4 h-4 rounded-full border-2 border-rose-500" />
                    <span className="text-[13px] font-bold text-gray-900">Dine-in</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5">
                    <div className="w-4 h-4 rounded-full border-2 border-gray-300" />
                    <span className="text-[13px] font-bold text-gray-500">Other</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center justify-end gap-2 mb-1">
                  <span className="bg-brand text-white px-2 py-0.5 rounded-full text-[10px] font-bold">★ 3</span>
                  <span className="bg-rose-100 text-brand px-2 py-0.5 rounded-full text-[10px] font-bold">$156,841</span>
                </div>
                <div className="flex items-end gap-2 justify-end">
                  <span className="text-2xl font-black text-gray-900">45.3%</span>
                  <span className="text-base font-bold text-gray-300 mb-0.5">$71,048</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between mt-auto mb-2">
              <p className="text-[12px] font-bold text-gray-900">Sales dynamic</p>
              <ArrowUpRight className="w-4 h-4 text-gray-400" />
            </div>
            
            {/* Embedded custom SVG chart */}
            <RevenueGradientChart orders={orders} />
            
            {/* Bottom staff indicator */}
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full overflow-hidden relative border border-gray-200">
                  <Image src="https://api.dicebear.com/7.x/notionists/svg?seed=Eren" alt="Avatar" fill />
                </div>
                <span className="text-[12px] font-bold text-gray-900">Eren Y.</span>
              </div>
              <span className="text-[12px] font-bold text-gray-900">$117,115</span>
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-500">
                <span className="bg-gray-900 text-white px-1.5 py-0.5 rounded-full">22</span> 84
              </div>
              <span className="text-[12px] font-bold text-gray-900">0.79</span>
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-500">
                32% <span className="bg-gray-900 text-white px-1.5 py-0.5 rounded-full">7</span> 15
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}

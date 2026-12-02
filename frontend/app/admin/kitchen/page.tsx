"use client"

import { useState } from "react"
import { Search, Plus, UtensilsCrossed, MapPin, Activity, Users, Settings, ChefHat, CheckCircle2, AlertTriangle, ArrowRight, Clock } from "lucide-react"

// ── Mock Data ───────────────────────────────────────────────────────────────
const MOCK_KITCHENS = [
  {
    id: "k1",
    name: "Nairobi Central Kitchen",
    location: "CBD, Nairobi",
    status: "active",
    activeOrders: 14,
    avgPrepTime: "18 mins",
    staffCount: 5,
    lastActive: "Just now",
  },
  {
    id: "k2",
    name: "Westlands Hub Kitchen",
    location: "Westlands, Nairobi",
    status: "active",
    activeOrders: 8,
    avgPrepTime: "22 mins",
    staffCount: 4,
    lastActive: "2m ago",
  },
  {
    id: "k3",
    name: "Kilimani Cloud Kitchen",
    location: "Kilimani, Nairobi",
    status: "offline",
    activeOrders: 0,
    avgPrepTime: "—",
    staffCount: 0,
    lastActive: "4h ago",
  },
]

export default function KitchenManagementPage() {
  const [search, setSearch] = useState("")

  const filtered = MOCK_KITCHENS.filter(k => 
    k.name.toLowerCase().includes(search.toLowerCase()) || 
    k.location.toLowerCase().includes(search.toLowerCase())
  )

  const activeCount = MOCK_KITCHENS.filter(k => k.status === 'active').length

  return (
    <div className="space-y-6 pb-12">
      
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Kitchens</h1>
          <p className="text-sm text-gray-500 mt-1 font-medium">
            Manage your kitchen locations, staff, and operations.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-gray-900 rounded-lg px-4 py-2.5 shadow-sm hover:bg-gray-800 transition-colors">
            <Plus className="h-4 w-4" />
            Add Kitchen
          </button>
        </div>
      </div>

      {/* ── Top Metrics ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="premium-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center">
              <UtensilsCrossed className="h-5 w-5 text-gray-900" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500">Total Kitchens</p>
              <p className="text-2xl font-bold text-gray-900">{MOCK_KITCHENS.length}</p>
            </div>
          </div>
        </div>
        
        <div className="premium-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
              <Activity className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500">Active Now</p>
              <div className="flex items-end gap-2">
                <p className="text-2xl font-bold text-gray-900">{activeCount}</p>
                <span className="text-xs font-medium text-green-600 mb-1 flex items-center gap-1">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                  Online
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="premium-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <ChefHat className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500">Total Staff Active</p>
              <p className="text-2xl font-bold text-gray-900">
                {MOCK_KITCHENS.reduce((acc, k) => acc + k.staffCount, 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Search Bar ── */}
      <div className="premium-card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search kitchens by name or location..."
            className="pl-10 pr-4 py-2 w-full max-w-md text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent shadow-sm"
          />
        </div>
      </div>

      {/* ── Kitchen List ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((kitchen) => {
          const isActive = kitchen.status === 'active'
          
          return (
            <div key={kitchen.id} className="premium-card flex flex-col overflow-hidden">
              <div className="p-5 border-b border-gray-50">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center border border-gray-100 shadow-sm">
                      <UtensilsCrossed className="h-5 w-5 text-gray-700" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{kitchen.name}</h3>
                      <div className="flex items-center gap-1 text-[11px] text-gray-500 mt-0.5">
                        <MapPin className="h-3 w-3" /> {kitchen.location}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                    isActive 
                      ? "bg-green-50 text-green-700 border border-green-100" 
                      : "bg-gray-100 text-gray-600 border border-gray-200"
                  }`}>
                    {isActive && <span className="h-1.5 w-1.5 rounded-full bg-green-500" />}
                    {kitchen.status}
                  </span>
                  <span className="text-[11px] font-medium text-gray-400">
                    Last active: {kitchen.lastActive}
                  </span>
                </div>
              </div>

              <div className="p-5 bg-gray-50/50 flex-1 flex flex-col justify-between">
                <div className="space-y-4 mb-5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-gray-500 flex items-center gap-1.5">
                      <Activity className="h-4 w-4" /> Live Orders
                    </span>
                    <span className="text-sm font-bold text-gray-900">{kitchen.activeOrders}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-gray-500 flex items-center gap-1.5">
                      <Clock className="h-4 w-4" /> Avg Prep Time
                    </span>
                    <span className="text-sm font-bold text-gray-900">{kitchen.avgPrepTime}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-gray-500 flex items-center gap-1.5">
                      <Users className="h-4 w-4" /> Active Staff
                    </span>
                    <span className="text-sm font-bold text-gray-900">{kitchen.staffCount}</span>
                  </div>
                </div>

                <div className="flex gap-2 mt-auto">
                  <button className="flex-1 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 shadow-sm transition-colors flex items-center justify-center gap-1.5">
                    <Settings className="h-3.5 w-3.5" /> Manage
                  </button>
                  <button className="flex-1 py-2 text-xs font-semibold text-white bg-gray-900 rounded-lg hover:bg-gray-800 shadow-sm transition-colors flex items-center justify-center gap-1.5">
                    View Kitchen <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )
        })}

        {filtered.length === 0 && (
          <div className="col-span-full py-12 premium-card text-center flex flex-col items-center">
            <UtensilsCrossed className="h-10 w-10 text-gray-300 mb-3" />
            <p className="text-sm font-semibold text-gray-500">No kitchens found.</p>
          </div>
        )}
      </div>

    </div>
  )
}

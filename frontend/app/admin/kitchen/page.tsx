"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import {
  Search,
  Plus,
  UtensilsCrossed,
  MapPin,
  Activity,
  Clock,
  RefreshCw,
  ArrowRight,
  X,
} from "lucide-react"
import { kitchenApi } from "@/lib/api"

export default function KitchenManagementPage() {
  const [kitchens, setKitchens] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({
    name: "",
    street: "",
    city: "",
    open_time: "08:00",
    close_time: "22:00",
  })

  const loadKitchens = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await kitchenApi.getAll()
      const list = Array.isArray(res) ? res : res?.results || []
      setKitchens(list)
    } catch {
      setKitchens([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadKitchens()
  }, [loadKitchens])

  const handleToggleStatus = async (kitchen: any) => {
    const nextStatus = kitchen.status === "OPEN" ? "BUSY" : kitchen.status === "BUSY" ? "CLOSED" : "OPEN"
    setUpdatingId(kitchen.id)
    try {
      await kitchenApi.updateStatus(kitchen.id, nextStatus)
      await loadKitchens()
    } finally {
      setUpdatingId(null)
    }
  }

  const handleCreateKitchen = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setCreating(true)
    try {
      await kitchenApi.create({
        name: form.name.trim(),
        street: form.street.trim(),
        city: form.city.trim(),
        open_time: form.open_time,
        close_time: form.close_time,
      })
      setForm({ name: "", street: "", city: "", open_time: "08:00", close_time: "22:00" })
      setShowAdd(false)
      await loadKitchens()
    } finally {
      setCreating(false)
    }
  }

  const filtered = kitchens.filter((k) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    const addr = k.address || {}
    return (
      String(k.name || "").toLowerCase().includes(q) ||
      String(addr.street || "").toLowerCase().includes(q) ||
      String(addr.city || "").toLowerCase().includes(q)
    )
  })

  const openCount = kitchens.filter((k) => k.status === "OPEN").length
  const busyCount = kitchens.filter((k) => k.status === "BUSY").length

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">Kitchens</h1>
          <p className="text-sm text-gray-500 mt-1">
            Internal kitchen units, operating hours, and capacity status.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadKitchens}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-[#EA3E28]" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-white bg-gray-900 rounded-lg px-4 py-2.5 hover:bg-gray-800 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Kitchen</span>
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-200/80 p-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
            <UtensilsCrossed className="h-5 w-5 text-gray-900" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500">Total kitchens</p>
            <p className="text-2xl font-bold text-gray-950">{kitchens.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200/80 p-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
            <Activity className="h-5 w-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500">Open for dispatch</p>
            <p className="text-2xl font-bold text-gray-950">{openCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200/80 p-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500">Busy / peak load</p>
            <p className="text-2xl font-bold text-gray-950">{busyCount}</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search kitchens by name or city..."
            className="pl-9 pr-4 py-2 w-full max-w-md text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-gray-900"
          />
        </div>
      </div>

      {/* Kitchen Grid */}
      {loading && kitchens.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200/80 p-12 text-center text-sm text-gray-500">
          Loading kitchens...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200/80 py-12 text-center flex flex-col items-center space-y-2">
          <UtensilsCrossed className="h-9 w-9 text-gray-300" />
          <p className="text-sm font-semibold text-gray-600">No kitchens found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((kitchen) => {
            const addr = kitchen.address || {}
            const locationText =
              [addr.street, addr.city].filter(Boolean).join(", ") || "Internal kitchen unit"
            const hours = kitchen.operatingHours || {}
            const isOpen = kitchen.status === "OPEN"
            const isBusy = kitchen.status === "BUSY"

            return (
              <div
                key={kitchen.id}
                className="bg-white rounded-2xl border border-gray-200/90 flex flex-col justify-between overflow-hidden"
              >
                <div className="p-5 space-y-4">
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                        <UtensilsCrossed className="h-5 w-5 text-gray-800" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-gray-950 truncate">{kitchen.name}</h3>
                        <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5 truncate">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="truncate">{locationText}</span>
                        </p>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase shrink-0 ${
                        isOpen
                          ? "bg-emerald-50 text-emerald-700"
                          : isBusy
                          ? "bg-amber-50 text-amber-800"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {kitchen.status || "OPEN"}
                    </span>
                  </div>

                  <div className="text-xs text-gray-600 border-t border-gray-100 pt-3 flex items-center justify-between">
                    <span>Operating hours</span>
                    <span className="font-semibold text-gray-900">
                      {hours.open || "08:00"} – {hours.close || "22:00"}
                    </span>
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex gap-2">
                  <button
                    type="button"
                    disabled={updatingId === kitchen.id}
                    onClick={() => handleToggleStatus(kitchen)}
                    className="flex-1 py-2 text-xs font-semibold text-gray-800 bg-white border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    {updatingId === kitchen.id ? "Updating..." : "Cycle status"}
                  </button>
                  <Link
                    href="/kitchen"
                    className="flex-1 py-2 text-xs font-semibold text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Prep queue</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add Kitchen Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowAdd(false)} />
          <div className="relative bg-white w-full max-w-md rounded-2xl border border-gray-200 p-6 space-y-5 z-10 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-950">Add kitchen unit</h2>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateKitchen} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Kitchen name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Harbor Central Kitchen"
                  className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm focus:border-gray-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Street</label>
                  <input
                    type="text"
                    value={form.street}
                    onChange={(e) => setForm((f) => ({ ...f, street: e.target.value }))}
                    placeholder="Street address"
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm focus:border-gray-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                    placeholder="City"
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm focus:border-gray-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Opens</label>
                  <input
                    type="text"
                    value={form.open_time}
                    onChange={(e) => setForm((f) => ({ ...f, open_time: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm focus:border-gray-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Closes</label>
                  <input
                    type="text"
                    value={form.close_time}
                    onChange={(e) => setForm((f) => ({ ...f, close_time: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm focus:border-gray-900 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={creating}
                className="w-full h-10 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                {creating ? "Creating..." : "Save kitchen"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

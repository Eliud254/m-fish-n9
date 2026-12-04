"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Search,
  Bike,
  MapPin,
  Star,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Phone,
  Mail,
  ShieldCheck,
  Eye,
  X,
} from "lucide-react"
import { ridersApi } from "@/lib/api"

type FilterTab = "all" | "pending" | "approved" | "online" | "suspended"

export default function AdminRidersPage() {
  const [riders, setRiders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [tab, setTab] = useState<FilterTab>("all")
  const [actioningId, setActioningId] = useState<string | null>(null)
  const [selectedRider, setSelectedRider] = useState<any | null>(null)
  const [banner, setBanner] = useState<{ text: string; type: "ok" | "err" } | null>(null)

  const loadRiders = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await ridersApi.getAll()
      const list = Array.isArray(res) ? res : res?.results || []
      setRiders(list)
    } catch {
      setRiders([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRiders()
  }, [loadRiders])

  const handleAction = async (
    riderId: string,
    action: "approve" | "suspend" | "reactivate",
    name: string
  ) => {
    setActioningId(riderId)
    setBanner(null)
    try {
      if (action === "approve") await ridersApi.approve(riderId)
      else if (action === "suspend") await ridersApi.suspend(riderId, "Suspended by admin")
      else await ridersApi.reactivate(riderId)

      const verb =
        action === "approve"
          ? "approved"
          : action === "suspend"
          ? "suspended"
          : "reactivated"
      setBanner({ text: `${name} has been ${verb}.`, type: "ok" })
      await loadRiders()
      if (selectedRider?.id === riderId) {
        const updated = await ridersApi.getById(riderId).catch(() => null)
        if (updated) setSelectedRider(updated)
      }
    } catch (err: any) {
      setBanner({
        text: err?.message || `Failed to update ${name}.`,
        type: "err",
      })
    } finally {
      setActioningId(null)
    }
  }

  const counts = {
    all: riders.length,
    pending: riders.filter((r) => !r.approved && r.status !== "SUSPENDED").length,
    approved: riders.filter((r) => r.approved && r.status !== "SUSPENDED").length,
    online: riders.filter((r) => r.is_online || r.isOnline).length,
    suspended: riders.filter((r) => r.status === "SUSPENDED").length,
  }

  const filtered = riders.filter((r) => {
    if (tab === "pending" && (r.approved || r.status === "SUSPENDED")) return false
    if (tab === "approved" && (!r.approved || r.status === "SUSPENDED")) return false
    if (tab === "online" && !r.is_online && !r.isOnline) return false
    if (tab === "suspended" && r.status !== "SUSPENDED") return false

    const q = search.trim().toLowerCase()
    if (!q) return true
    const name = String(r.user?.name || "").toLowerCase()
    const email = String(r.user?.email || "").toLowerCase()
    const phone = String(r.user?.phone || "").toLowerCase()
    const plate = String(r.plate_number || "").toLowerCase()
    const area = String(r.delivery_zone || r.city || "").toLowerCase()
    return (
      name.includes(q) ||
      email.includes(q) ||
      phone.includes(q) ||
      plate.includes(q) ||
      area.includes(q)
    )
  })

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            Riders &amp; Applications
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Review incoming rider applications, approve profiles, and manage active fleet status.
          </p>
        </div>

        <button
          type="button"
          onClick={loadRiders}
          className="inline-flex items-center justify-center gap-2 text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg px-4 py-2.5 hover:bg-gray-50 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-[#EA3E28]" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {banner && (
        <div
          className={`px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between border ${
            banner.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <span>{banner.text}</span>
          <button type="button" onClick={() => setBanner(null)} className="font-bold">
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Status Filters */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by rider name, email, phone, plate number, or city..."
            className="pl-9 pr-4 py-2 w-full max-w-lg text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-gray-900"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "all", label: "All riders" },
              { id: "pending", label: "Pending approval" },
              { id: "approved", label: "Approved" },
              { id: "online", label: "Online now" },
              { id: "suspended", label: "Suspended" },
            ] as const
          ).map((item) => {
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  active
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {item.label} ({counts[item.id]})
              </button>
            )
          })}
        </div>
      </div>

      {/* Riders Grid */}
      {loading && riders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200/80 p-12 text-center text-sm text-gray-500">
          Loading riders...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200/80 p-12 text-center space-y-2">
          <Bike className="h-8 w-8 text-gray-300 mx-auto" />
          <p className="text-sm font-bold text-gray-900">No riders match this filter</p>
          <p className="text-xs text-gray-500">
            New applications submitted on /riders will appear here under Pending approval.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((rider) => {
            const name = rider.user?.name || "Unnamed Rider"
            const isOnline = Boolean(rider.is_online || rider.isOnline)
            const isSuspended = rider.status === "SUSPENDED"
            const isApproved = Boolean(rider.approved)

            return (
              <div
                key={rider.id}
                className="bg-white rounded-2xl border border-gray-200/90 p-5 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 pb-4 border-b border-gray-100">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-full bg-[#FCF9F2] border border-stone-200 flex items-center justify-center shrink-0">
                        <Bike className="h-5 w-5 text-[#EA3E28]" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-gray-950 truncate">{name}</h3>
                        <p className="text-xs text-gray-500 truncate">
                          {rider.vehicle_type || "Motorcycle"}
                          {rider.plate_number && rider.plate_number !== "N/A"
                            ? ` · ${rider.plate_number}`
                            : ""}
                        </p>
                      </div>
                    </div>

                    {isSuspended ? (
                      <span className="px-2 py-1 rounded text-[10px] font-bold bg-red-50 text-red-700 shrink-0">
                        Suspended
                      </span>
                    ) : !isApproved ? (
                      <span className="px-2 py-1 rounded text-[10px] font-bold bg-amber-50 text-amber-800 shrink-0">
                        Pending
                      </span>
                    ) : isOnline ? (
                      <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-1 rounded text-[10px] font-bold shrink-0">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Online
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded text-[10px] font-bold bg-gray-100 text-gray-600 shrink-0">
                        Approved
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 pt-4 text-xs">
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-gray-500 flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" />
                        Area
                      </span>
                      <span className="text-gray-900 font-semibold truncate max-w-[160px]">
                        {rider.delivery_zone || rider.city || "Unassigned"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-gray-500 flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5" />
                        Phone
                      </span>
                      <span className="text-gray-900 font-semibold">
                        {rider.user?.phone || "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-gray-500 flex items-center gap-1.5">
                        <Star className="h-3.5 w-3.5 text-amber-500" />
                        Rating
                      </span>
                      <span className="text-gray-900 font-semibold">
                        {Number(rider.rating || 5).toFixed(1)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-gray-500 flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        Deliveries
                      </span>
                      <span className="text-gray-900 font-semibold">
                        {rider.total_deliveries ?? 0}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setSelectedRider(rider)}
                    className="flex-1 py-2 px-3 text-xs font-semibold text-gray-700 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Application</span>
                  </button>

                  {!isApproved && !isSuspended ? (
                    <button
                      type="button"
                      disabled={actioningId === rider.id}
                      onClick={() => handleAction(rider.id, "approve", name)}
                      className="flex-1 py-2 px-3 text-xs font-semibold text-white bg-[#EA3E28] hover:bg-[#d3331f] disabled:opacity-60 rounded-lg transition-colors inline-flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Approve</span>
                    </button>
                  ) : isSuspended ? (
                    <button
                      type="button"
                      disabled={actioningId === rider.id}
                      onClick={() => handleAction(rider.id, "reactivate", name)}
                      className="flex-1 py-2 px-3 text-xs font-semibold text-white bg-gray-900 hover:bg-gray-800 disabled:opacity-60 rounded-lg transition-colors"
                    >
                      Reactivate
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={actioningId === rider.id}
                      onClick={() => handleAction(rider.id, "suspend", name)}
                      className="py-2 px-3 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 disabled:opacity-60 rounded-lg transition-colors"
                    >
                      Suspend
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Full Application Detail Modal */}
      {selectedRider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setSelectedRider(null)}
          />
          <div className="relative bg-white w-full max-w-2xl rounded-2xl border border-gray-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] z-10">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-950">
                  {selectedRider.user?.name || "Rider Profile"}
                </h2>
                <p className="text-xs text-gray-500">
                  Full rider registration &amp; verification details
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRider(null)}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-gray-500 block">Email</span>
                  <span className="font-semibold text-gray-950 flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-gray-400" />
                    {selectedRider.user?.email || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 block">Mobile phone</span>
                  <span className="font-semibold text-gray-950">
                    {selectedRider.user?.phone || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 block">Date of birth</span>
                  <span className="font-semibold text-gray-950">
                    {selectedRider.date_of_birth || "Not provided"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 block">National ID / Passport</span>
                  <span className="font-semibold text-gray-950">
                    {selectedRider.national_id || "Not provided"}
                  </span>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-gray-500 block">Address</span>
                  <span className="font-semibold text-gray-950">
                    {[selectedRider.street_address, selectedRider.city, selectedRider.postal_code]
                      .filter(Boolean)
                      .join(", ") || "Not provided"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 block">Preferred area &amp; schedule</span>
                  <span className="font-semibold text-gray-950">
                    {selectedRider.delivery_zone || "Any"} ·{" "}
                    {selectedRider.availability || "Flexible"}
                  </span>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-gray-500 block">Vehicle</span>
                  <span className="font-semibold text-gray-950">
                    {[
                      selectedRider.vehicle_type,
                      selectedRider.vehicle_make_model,
                      selectedRider.vehicle_year,
                      selectedRider.vehicle_color,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 block">Plate &amp; license</span>
                  <span className="font-semibold text-gray-950">
                    {selectedRider.plate_number || "N/A"}
                    {selectedRider.license_number ? ` · Lic: ${selectedRider.license_number}` : ""}
                    {selectedRider.license_expiry ? ` (Exp: ${selectedRider.license_expiry})` : ""}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 block">Insurance provider</span>
                  <span className="font-semibold text-gray-950">
                    {selectedRider.insurance_provider || "Not specified"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 block">Thermal bag</span>
                  <span className="font-semibold text-gray-950">
                    {selectedRider.has_thermal_bag ? "Owns thermal bag" : "Needs M-Fish kit"}
                  </span>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-gray-500 block">Payout details</span>
                  <span className="font-semibold text-gray-950">
                    {selectedRider.payout_method || "Mobile Money"} ·{" "}
                    {selectedRider.payout_account || "Not provided"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 block">Emergency contact</span>
                  <span className="font-semibold text-gray-950">
                    {selectedRider.emergency_contact_name || "N/A"}{" "}
                    {selectedRider.emergency_contact_phone
                      ? `(${selectedRider.emergency_contact_phone})`
                      : ""}
                  </span>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4 flex flex-wrap gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-gray-700 font-semibold">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Background consent: {selectedRider.background_check_consent ? "Yes" : "No"}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-gray-700 font-semibold">
                  Agreement signed: {selectedRider.terms_accepted ? "Yes" : "No"}
                </span>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-end gap-3">
              {!selectedRider.approved && selectedRider.status !== "SUSPENDED" ? (
                <button
                  type="button"
                  disabled={actioningId === selectedRider.id}
                  onClick={() =>
                    handleAction(
                      selectedRider.id,
                      "approve",
                      selectedRider.user?.name || "Rider"
                    )
                  }
                  className="px-5 py-2.5 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white text-xs font-semibold transition-colors"
                >
                  Approve rider account
                </button>
              ) : selectedRider.status === "SUSPENDED" ? (
                <button
                  type="button"
                  disabled={actioningId === selectedRider.id}
                  onClick={() =>
                    handleAction(
                      selectedRider.id,
                      "reactivate",
                      selectedRider.user?.name || "Rider"
                    )
                  }
                  className="px-5 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold transition-colors"
                >
                  Reactivate rider
                </button>
              ) : (
                <button
                  type="button"
                  disabled={actioningId === selectedRider.id}
                  onClick={() =>
                    handleAction(
                      selectedRider.id,
                      "suspend",
                      selectedRider.user?.name || "Rider"
                    )
                  }
                  className="px-5 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors"
                >
                  Suspend rider
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedRider(null)}
                className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-700 text-xs font-semibold hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

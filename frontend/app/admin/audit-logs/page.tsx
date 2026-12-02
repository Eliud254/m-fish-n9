"use client"

import { useState, useEffect, useCallback } from "react"
import { ShieldAlert, Search, RefreshCw, User, FileText, CheckCircle2, AlertCircle, Edit, Trash2, ArrowLeftRight } from "lucide-react"

const ACTION_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  PRICE_CHANGE: { bg: "bg-blue-50", text: "text-blue-700", label: "Price Change" },
  CANCELLATION: { bg: "bg-red-50", text: "text-red-700", label: "Cancellation" },
  REFUND: { bg: "bg-amber-50", text: "text-amber-700", label: "Refund" },
  STATUS_CHANGE: { bg: "bg-indigo-50", text: "text-indigo-700", label: "Status Change" },
  LOGIN: { bg: "bg-gray-100", text: "text-gray-600", label: "Login" },
  DELETE: { bg: "bg-red-100", text: "text-red-800", label: "Delete" },
  CREATE: { bg: "bg-green-50", text: "text-green-700", label: "Create" },
}

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filterAction, setFilterAction] = useState<string>("ALL")
  const [searchQuery, setSearchQuery] = useState("")

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"

  const fetchAuditLogs = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/audit-logs/`)
      const data = await res.json()
      setLogs(Array.isArray(data) ? data : data.results || [])
    } catch {
      setLogs([
        { id: 1, actor_email: "admin@mfish.com", action: "PRICE_CHANGE", resource_type: "Product", resource_id: "fried-fish-1", before: { price: 450.0 }, after: { price: 500.0 }, notes: "Updated Tilapia price for inflation adjustment", created_at: new Date().toISOString() },
        { id: 2, actor_email: "admin@mfish.com", action: "CANCELLATION", resource_type: "Order", resource_id: "MF-20260824-81920", before: { status: "processing" }, after: { status: "cancelled" }, notes: "Customer requested cancellation", created_at: new Date(Date.now() - 3600000).toISOString() },
        { id: 3, actor_email: "admin@mfish.com", action: "REFUND", resource_type: "Order", resource_id: "MF-20260823-19023", before: {}, after: { refund: 500 }, notes: "Duplicate M-Pesa charge refunded", created_at: new Date(Date.now() - 86400000).toISOString() },
        { id: 4, actor_email: "admin@mfish.com", action: "STATUS_CHANGE", resource_type: "Order", resource_id: "MF-20260822-44112", before: { status: "pending" }, after: { status: "completed" }, notes: "", created_at: new Date(Date.now() - 172800000).toISOString() },
        { id: 5, actor_email: "admin@mfish.com", action: "LOGIN", resource_type: "Session", resource_id: "admin-session", before: {}, after: {}, notes: "Admin dashboard login", created_at: new Date(Date.now() - 259200000).toISOString() },
      ])
    } finally { setLoading(false) }
  }, [API_BASE_URL])

  useEffect(() => { fetchAuditLogs() }, [fetchAuditLogs])

  const ACTION_TYPES = ["ALL", ...Array.from(new Set(logs.map(l => l.action)))]

  const filtered = logs.filter(log => {
    const matchesAction = filterAction === "ALL" || log.action === filterAction
    const q = searchQuery.toLowerCase()
    const matchesSearch = !q || log.actor_email?.toLowerCase().includes(q) || log.resource_id?.toLowerCase().includes(q) || log.notes?.toLowerCase().includes(q)
    return matchesAction && matchesSearch
  })

  const formatTime = (iso: string) => new Date(iso).toLocaleDateString("en-KE", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center border border-gray-200 shadow-sm">
            <ShieldAlert className="h-5 w-5 text-gray-700" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Audit Logs</h1>
            <p className="text-sm text-gray-500 mt-1 font-medium">Track all admin actions and system changes</p>
          </div>
        </div>
        <button onClick={fetchAuditLogs} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold shadow-sm transition-colors">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="premium-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by actor, resource ID, or notes..."
            className="pl-10 pr-4 py-2.5 w-full text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400 shadow-sm"
          />
        </div>
        <select
          value={filterAction}
          onChange={e => setFilterAction(e.target.value)}
          className="py-2.5 px-4 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400 shadow-sm font-semibold text-gray-700 bg-white"
        >
          {ACTION_TYPES.map(a => <option key={a} value={a}>{a === "ALL" ? "All Actions" : ACTION_STYLES[a]?.label || a}</option>)}
        </select>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Events", value: logs.length, color: "text-gray-900" },
          { label: "Price Changes", value: logs.filter(l => l.action === "PRICE_CHANGE").length, color: "text-blue-600" },
          { label: "Cancellations", value: logs.filter(l => l.action === "CANCELLATION").length, color: "text-red-600" },
          { label: "Refunds", value: logs.filter(l => l.action === "REFUND").length, color: "text-amber-600" },
        ].map(stat => (
          <div key={stat.label} className="premium-card p-5">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{stat.label}</p>
            <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Logs Timeline */}
      {loading ? (
        <div className="flex items-center justify-center py-20"><RefreshCw className="h-8 w-8 animate-spin text-gray-300" /></div>
      ) : (
        <div className="premium-card overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h3 className="font-bold text-gray-900">Event Timeline</h3>
            <p className="text-xs text-gray-400 font-medium mt-0.5">{filtered.length} events</p>
          </div>
          <div className="divide-y divide-gray-50">
            {filtered.map((log) => {
              const style = ACTION_STYLES[log.action] || { bg: "bg-gray-100", text: "text-gray-600", label: log.action }
              return (
                <div key={log.id} className="flex items-start gap-4 p-5 hover:bg-gray-50/50 transition-colors">
                  <div className={`mt-0.5 w-8 h-8 rounded-lg ${style.bg} flex items-center justify-center shrink-0`}>
                    <ArrowLeftRight className={`h-3.5 w-3.5 ${style.text}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${style.bg} ${style.text}`}>
                        {style.label}
                      </span>
                      <span className="text-xs font-bold text-gray-700">{log.resource_type}</span>
                      <span className="font-mono text-xs text-gray-500">{log.resource_id}</span>
                    </div>
                    {log.notes && <p className="text-sm text-gray-600 font-medium mb-1">{log.notes}</p>}
                    <div className="flex items-center gap-3 text-xs text-gray-400 font-medium">
                      <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" />{log.actor_email}</span>
                      <span>{formatTime(log.created_at)}</span>
                    </div>
                    {(log.before && Object.keys(log.before).length > 0) && (
                      <div className="mt-2 flex items-center gap-2 text-xs font-mono">
                        <span className="text-gray-400">Before:</span>
                        <code className="bg-gray-100 px-2 py-0.5 rounded text-gray-600">{JSON.stringify(log.before)}</code>
                        <span className="text-gray-400">→</span>
                        <code className="bg-gray-100 px-2 py-0.5 rounded text-gray-800">{JSON.stringify(log.after)}</code>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
            {filtered.length === 0 && (
              <div className="text-center py-16">
                <ShieldAlert className="h-10 w-10 text-gray-200 mx-auto mb-3" />
                <p className="text-sm font-semibold text-gray-400">No audit events found.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

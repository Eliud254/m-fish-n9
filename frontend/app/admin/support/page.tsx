"use client"

import { useState, useEffect, useCallback } from "react"
import { MessageSquare, RefreshCw, CheckCircle2, Clock, AlertTriangle, User, ShoppingBag, X, ArrowRight, Send } from "lucide-react"

const STATUS_STYLES: Record<string, string> = {
  open: "bg-red-100 text-red-700 border border-red-200",
  in_progress: "bg-amber-100 text-amber-700 border border-amber-200",
  resolved: "bg-green-100 text-green-700 border border-green-200",
  closed: "bg-gray-100 text-gray-500 border border-gray-200",
}

const CATEGORY_LABELS: Record<string, string> = {
  missing_item: "Missing Item",
  wrong_order: "Wrong Order",
  delivery_delay: "Delivery Delay",
  payment_issue: "Payment Issue",
  food_quality: "Food Quality",
  other: "Other",
}

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTicket, setSelectedTicket] = useState<any>(null)
  const [resolutionNotes, setResolutionNotes] = useState("")
  const [actionMessage, setActionMessage] = useState<string | null>(null)

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"

  const fetchTickets = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/support-tickets/`)
      const data = await res.json()
      setTickets(Array.isArray(data) ? data : data.results || [])
    } catch {
      setTickets([
        { id: "TKT-049201", customer_name: "Mwangi James", customer_phone: "0712345678", order_id: "MF-20260824-81920", category: "missing_item", status: "open", subject: "Missing extra Ugali portion", description: "I ordered 2 ugali portions with my Tilapia, but only received 1 in the package.", created_at: new Date().toISOString() },
        { id: "TKT-049180", customer_name: "Achieng Sharon", customer_phone: "0798765432", order_id: "MF-20260824-48201", category: "delivery_delay", status: "in_progress", subject: "Order took 90 minutes", description: "My order was supposed to arrive in 35 minutes but came 90 minutes later. The food was cold.", created_at: new Date(Date.now() - 3600000).toISOString() },
        { id: "TKT-049120", customer_name: "Brian Omondi", customer_phone: "0722114455", order_id: "MF-20260823-19023", category: "payment_issue", status: "resolved", subject: "Charged twice for order", description: "M-Pesa deducted twice for one order. Please refund the duplicate transaction.", created_at: new Date(Date.now() - 86400000).toISOString(), resolution_notes: "Duplicate refunded via M-Pesa. Ref: MPESA-REF-12345" },
      ])
    } finally { setLoading(false) }
  }, [API_BASE_URL])

  useEffect(() => { fetchTickets() }, [fetchTickets])

  const handleResolve = async (ticketId: string) => {
    try {
      await fetch(`${API_BASE_URL}/support-tickets/${ticketId}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "resolved", resolution_notes: resolutionNotes }),
      })
    } catch {}
    setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status: "resolved", resolution_notes: resolutionNotes } : t))
    setActionMessage(`Ticket ${ticketId} marked as resolved.`)
    setSelectedTicket(null)
    setResolutionNotes("")
    setTimeout(() => setActionMessage(null), 4000)
  }

  const openCount = tickets.filter(t => t.status === "open").length
  const inProgressCount = tickets.filter(t => t.status === "in_progress").length
  const resolvedCount = tickets.filter(t => t.status === "resolved" || t.status === "closed").length

  const formatTime = (iso: string) => {
    const d = new Date(iso)
    return d.toLocaleDateString("en-KE", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Support</h1>
          <p className="text-sm text-gray-500 mt-1 font-medium">
            {openCount} open · {inProgressCount} in progress · {resolvedCount} resolved
          </p>
        </div>
        <button onClick={fetchTickets} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold shadow-sm transition-colors">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {actionMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-semibold flex items-center justify-between">
          <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" />{actionMessage}</span>
          <button onClick={() => setActionMessage(null)}>✕</button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-6">
        <div className="premium-card p-6 border-l-4 border-l-red-500">
          <p className="text-xs font-bold uppercase tracking-widest text-red-500 mb-1">Open</p>
          <p className="text-3xl font-black text-gray-900">{openCount}</p>
        </div>
        <div className="premium-card p-6 border-l-4 border-l-amber-400">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-500 mb-1">In Progress</p>
          <p className="text-3xl font-black text-gray-900">{inProgressCount}</p>
        </div>
        <div className="premium-card p-6 border-l-4 border-l-green-500">
          <p className="text-xs font-bold uppercase tracking-widest text-green-500 mb-1">Resolved</p>
          <p className="text-3xl font-black text-gray-900">{resolvedCount}</p>
        </div>
      </div>

      {/* Ticket List */}
      {loading ? (
        <div className="flex items-center justify-center py-20"><RefreshCw className="h-8 w-8 animate-spin text-gray-300" /></div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="premium-card p-5 hover:border-gray-300 transition-all cursor-pointer" onClick={() => setSelectedTicket(ticket)}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-gray-500">{ticket.id}</span>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${STATUS_STYLES[ticket.status] || "bg-gray-100 text-gray-500"}`}>
                      {ticket.status.replace("_", " ")}
                    </span>
                    <span className="text-xs font-semibold text-gray-400">{CATEGORY_LABELS[ticket.category] || ticket.category}</span>
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1">{ticket.subject}</h3>
                  <p className="text-sm text-gray-500 line-clamp-1 font-medium">{ticket.description}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="flex items-center gap-1 text-xs text-gray-400 font-medium mb-1 justify-end">
                    <User className="h-3.5 w-3.5" /> {ticket.customer_name}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-400 font-medium mb-1 justify-end">
                    <ShoppingBag className="h-3.5 w-3.5" /> {ticket.order_id}
                  </div>
                  <p className="text-[11px] text-gray-400">{formatTime(ticket.created_at)}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-gray-400 hover:text-gray-700">
                View details <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="premium-card w-full max-w-lg rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 sticky top-0 bg-white z-10">
              <div>
                <p className="font-mono text-xs font-bold text-gray-400">{selectedTicket.id}</p>
                <h2 className="font-bold text-gray-900">{selectedTicket.subject}</h2>
              </div>
              <button onClick={() => setSelectedTicket(null)} className="text-gray-400 hover:text-gray-700"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-3.5">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Customer</p>
                  <p className="font-bold text-gray-900">{selectedTicket.customer_name}</p>
                  <p className="text-sm text-gray-500">{selectedTicket.customer_phone}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3.5">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Order</p>
                  <p className="font-bold text-gray-900 font-mono text-sm">{selectedTicket.order_id}</p>
                  <p className="text-sm text-gray-500">{CATEGORY_LABELS[selectedTicket.category]}</p>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Description</p>
                <p className="text-sm text-gray-700 font-medium leading-relaxed bg-gray-50 rounded-xl p-4">{selectedTicket.description}</p>
              </div>
              {selectedTicket.resolution_notes && (
                <div>
                  <p className="text-xs font-bold text-green-500 uppercase tracking-wider mb-2">Resolution</p>
                  <p className="text-sm text-gray-700 font-medium bg-green-50 rounded-xl p-4">{selectedTicket.resolution_notes}</p>
                </div>
              )}
              {selectedTicket.status !== "resolved" && selectedTicket.status !== "closed" && (
                <div className="pt-2 border-t border-gray-100">
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-2">Resolution Notes</label>
                  <textarea
                    value={resolutionNotes}
                    onChange={e => setResolutionNotes(e.target.value)}
                    rows={3}
                    placeholder="Describe how this was resolved..."
                    className="w-full border border-gray-200 rounded-xl p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                  />
                  <button
                    onClick={() => handleResolve(selectedTicket.id)}
                    className="mt-3 w-full py-2.5 text-sm font-bold text-white bg-green-600 hover:bg-green-700 rounded-lg flex items-center justify-center gap-2 transition-colors"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Mark as Resolved
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

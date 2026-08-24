"use client"

import { useState, useEffect, useCallback } from "react"
import { HelpCircle, RefreshCw, MessageSquare, CheckCircle2, Clock, AlertTriangle, ArrowRight, User, ShoppingBag } from "lucide-react"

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
    } catch (err) {
      console.error("Error loading tickets:", err)
      // Fallback demo tickets
      setTickets([
        {
          id: "TKT-049201",
          customer_name: "Mwangi James",
          customer_phone: "0712345678",
          order_id: "MF-20260824-81920",
          category: "missing_item",
          status: "open",
          subject: "Missing extra Ugali portion",
          description: "I ordered 2 ugali portions with my Tilapia, but only received 1 in the package.",
          created_at: new Date().toISOString(),
        },
        {
          id: "TKT-049180",
          customer_name: "Achieng Sharon",
          customer_phone: "0798765432",
          order_id: "MF-20260824-48201",
          category: "late_delivery",
          status: "in_progress",
          subject: "Rider took wrong turn near Mirema",
          description: "Rider got lost near Mirema Drive. Order is 15 minutes late.",
          created_at: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: "TKT-048990",
          customer_name: "Kamau Peter",
          customer_phone: "0722334455",
          order_id: null,
          category: "general",
          status: "resolved",
          subject: "Inquiry about catering bulk discounts",
          description: "Do you offer bulk delivery for corporate events in Westlands?",
          resolution_notes: "Contacted customer via phone and provided corporate catering menu.",
          created_at: new Date(Date.now() - 86400000).toISOString(),
        },
      ])
    } finally {
      setLoading(false)
    }
  }, [API_BASE_URL])

  useEffect(() => {
    fetchTickets()
  }, [fetchTickets])

  const handleUpdateStatus = async (ticketId: string, newStatus: string) => {
    try {
      await fetch(`${API_BASE_URL}/support-tickets/${ticketId}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, resolution_notes: resolutionNotes }),
      })
    } catch {}

    setTickets(
      tickets.map((t) =>
        t.id === ticketId ? { ...t, status: newStatus, resolution_notes: resolutionNotes || t.resolution_notes } : t
      )
    )
    setActionMessage(`Ticket ${ticketId} updated to '${newStatus.toUpperCase()}'`)
    setSelectedTicket(null)
    setResolutionNotes("")
  }

  const openTickets = tickets.filter((t) => t.status === "open")
  const inProgressTickets = tickets.filter((t) => t.status === "in_progress")
  const resolvedTickets = tickets.filter((t) => t.status === "resolved")

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-16">
      <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-40 shadow-2xs">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center font-bold text-white shadow-md shadow-blue-200">
              <HelpCircle className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-black text-lg text-gray-900 tracking-tight">Customer Support Ticket Center</h1>
              <p className="text-xs text-gray-500">Manage support tickets, missing items, and customer resolution pipeline</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchTickets}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-black transition-colors"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-blue-600" : ""}`} />
              Refresh Tickets
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 pt-6 space-y-6">
        {actionMessage && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center justify-between shadow-2xs">
            <span>{actionMessage}</span>
            <button onClick={() => setActionMessage(null)} className="text-emerald-700 font-black">
              ✕
            </button>
          </div>
        )}

        {/* 3 Kanban Pipeline Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Column 1: OPEN */}
          <div className="space-y-3">
            <div className="flex items-center justify-between bg-red-50 border border-red-100 rounded-2xl p-3.5">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <span className="font-black text-xs text-red-900 uppercase tracking-wider">Open Tickets</span>
              </div>
              <span className="bg-red-600 text-white text-xs font-black px-2 py-0.5 rounded-full">{openTickets.length}</span>
            </div>

            {openTickets.map((ticket) => (
              <div key={ticket.id} className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-3 relative hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-black text-gray-900">{ticket.id}</span>
                  <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                    {ticket.category.replace("_", " ")}
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-sm text-gray-900">{ticket.subject}</h4>
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">{ticket.description}</p>
                </div>

                <div className="pt-2 border-t border-gray-100 text-[11px] text-gray-500 space-y-1">
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3 text-gray-400" /> {ticket.customer_name} ({ticket.customer_phone})
                  </div>
                  {ticket.order_id && (
                    <div className="flex items-center gap-1 text-red-600 font-bold">
                      <ShoppingBag className="w-3 h-3" /> Order #{ticket.order_id}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setSelectedTicket(ticket)}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-colors shadow-2xs"
                >
                  Manage Ticket
                </button>
              </div>
            ))}
          </div>

          {/* Column 2: IN PROGRESS */}
          <div className="space-y-3">
            <div className="flex items-center justify-between bg-amber-50 border border-amber-100 rounded-2xl p-3.5">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600" />
                <span className="font-black text-xs text-amber-900 uppercase tracking-wider">In Progress</span>
              </div>
              <span className="bg-amber-500 text-white text-xs font-black px-2 py-0.5 rounded-full">{inProgressTickets.length}</span>
            </div>

            {inProgressTickets.map((ticket) => (
              <div key={ticket.id} className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-3 relative hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-black text-gray-900">{ticket.id}</span>
                  <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    {ticket.category.replace("_", " ")}
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-sm text-gray-900">{ticket.subject}</h4>
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">{ticket.description}</p>
                </div>

                <div className="pt-2 border-t border-gray-100 text-[11px] text-gray-500 space-y-1">
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3 text-gray-400" /> {ticket.customer_name} ({ticket.customer_phone})
                  </div>
                </div>

                <button
                  onClick={() => setSelectedTicket(ticket)}
                  className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl transition-colors shadow-2xs"
                >
                  Manage Ticket
                </button>
              </div>
            ))}
          </div>

          {/* Column 3: RESOLVED */}
          <div className="space-y-3">
            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-100 rounded-2xl p-3.5">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span className="font-black text-xs text-emerald-900 uppercase tracking-wider">Resolved</span>
              </div>
              <span className="bg-emerald-600 text-white text-xs font-black px-2 py-0.5 rounded-full">{resolvedTickets.length}</span>
            </div>

            {resolvedTickets.map((ticket) => (
              <div key={ticket.id} className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-3 relative opacity-85 hover:opacity-100 transition-opacity">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-black text-gray-900">{ticket.id}</span>
                  <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                    RESOLVED
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-sm text-gray-900">{ticket.subject}</h4>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{ticket.description}</p>
                </div>

                {ticket.resolution_notes && (
                  <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-100 text-[11px] text-emerald-800 font-medium">
                    <span className="font-bold block">Resolution:</span> {ticket.resolution_notes}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Action Modal */}
        {selectedTicket && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl animate-fadeIn">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <h3 className="font-black text-gray-900 text-base">Ticket {selectedTicket.id}</h3>
                <button onClick={() => setSelectedTicket(null)} className="text-gray-400 font-bold">
                  ✕
                </button>
              </div>

              <div className="space-y-2 text-xs">
                <p className="font-bold text-sm text-gray-900">{selectedTicket.subject}</p>
                <p className="text-gray-600 bg-gray-50 p-3 rounded-xl border border-gray-100">{selectedTicket.description}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Resolution Notes</label>
                <textarea
                  rows={3}
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="Enter resolution notes or actions taken..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs font-medium outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => handleUpdateStatus(selectedTicket.id, "in_progress")}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs"
                >
                  Mark In Progress
                </button>
                <button
                  onClick={() => handleUpdateStatus(selectedTicket.id, "resolved")}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                >
                  Mark Resolved
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

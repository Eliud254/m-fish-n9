"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Search, MoreVertical, CheckCircle2, Clock, XCircle,
  Eye, Bike, UtensilsCrossed, Zap, AlertTriangle, MapPin, Phone, Mail, RefreshCw
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ordersApi } from "@/lib/api"
import {
  DUMMY_ORDERS, RIDERS, KITCHENS,
  autoAssignRider, autoAssignKitchen, getZoneColor
} from "@/lib/dummy-data"

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatKES(amount: number) {
  return new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", minimumFractionDigits: 0 }).format(amount)
}

function formatDate(dateStr: string) {
  return new Intl.DateTimeFormat("en-KE", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(dateStr))
}

function minutesAgo(dateStr: string) {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000)
}

// ─── Urgency Timer ────────────────────────────────────────────────────────────
function UrgencyTimer({ date, status }: { date: string; status: string }) {
  const [mins, setMins] = useState(minutesAgo(date))
  useEffect(() => {
    if (status !== 'pending' && status !== 'processing') return
    const t = setInterval(() => setMins(minutesAgo(date)), 30000)
    return () => clearInterval(t)
  }, [date, status])
  if (status !== 'pending' && status !== 'processing') return null
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
      mins > 25 ? 'bg-red-100 text-red-700' :
      mins > 15 ? 'bg-amber-100 text-amber-700' :
      'bg-gray-100 text-gray-500'
    }`}>
      {mins > 25 && <AlertTriangle className="h-2.5 w-2.5" />}
      <Clock className="h-2.5 w-2.5" />
      {mins}m
    </span>
  )
}

// ─── Status Badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { cls: string; Icon: any; label: string }> = {
    pending: { cls: "bg-amber-100 text-amber-700 border-amber-200", Icon: Clock, label: "Pending" },
    processing: { cls: "bg-blue-100 text-blue-700 border-blue-200", Icon: Clock, label: "Processing" },
    completed: { cls: "bg-green-100 text-green-700 border-green-200", Icon: CheckCircle2, label: "Completed" },
    cancelled: { cls: "bg-red-100 text-red-700 border-red-200", Icon: XCircle, label: "Cancelled" },
  }
  const cfg = map[status] || map.pending
  const { Icon } = cfg
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${cfg.cls}`}>
      <Icon className="h-2.5 w-2.5" /> {cfg.label}
    </span>
  )
}

// ─── Orders Page ──────────────────────────────────────────────────────────────
const STATUS_TABS = [
  { value: 'all', label: 'All Orders' },
  { value: 'pending', label: '🟡 Pending' },
  { value: 'processing', label: '🔵 Processing' },
  { value: 'completed', label: '🟢 Completed' },
  { value: 'cancelled', label: '🔴 Cancelled' },
]

export default function OrdersPage() {
  const [allOrders, setAllOrders] = useState<any[]>(DUMMY_ORDERS)
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState("")
  const [tab, setTab] = useState("all")
  const [viewingId, setViewingId] = useState<string | null>(null)
  const [riders, setRiders] = useState<Array<{
    id: string; name: string; phone: string; zones: string[];
    status: 'available' | 'busy' | 'offline'; ordersToday: number; rating: number; avatar: string; currentOrderId?: string
  }>>(RIDERS as any)
  const [saving, setSaving] = useState<string | null>(null)

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    try {
      const data = await ordersApi.getAll()
      if (data?.length) setAllOrders(data)
    } catch (_) { /* keep dummy */ }
    setLoading(false)
  }, [])

  useEffect(() => { fetchOrders() }, [fetchOrders])
  useEffect(() => { const t = setInterval(fetchOrders, 10000); return () => clearInterval(t) }, [fetchOrders])

  // Filter
  const filtered = allOrders.filter(o => {
    const matchTab = tab === 'all' || o.status === tab
    const q = search.toLowerCase()
    const matchSearch = !q || o.id?.toLowerCase().includes(q) || o.customer?.toLowerCase().includes(q) || o.phone?.includes(q) || o.delivery_zone?.toLowerCase().includes(q)
    return matchTab && matchSearch
  })

  const counts = {
    all: allOrders.length,
    pending: allOrders.filter(o => o.status === 'pending').length,
    processing: allOrders.filter(o => o.status === 'processing').length,
    completed: allOrders.filter(o => o.status === 'completed').length,
    cancelled: allOrders.filter(o => o.status === 'cancelled').length,
  }

  const viewingOrder = allOrders.find(o => o.id === viewingId) || null

  // Auto-assign: pick nearest available rider + kitchen
  const handleAutoAssign = async (order: any) => {
    const nearestRider = autoAssignRider(order.delivery_zone || '', riders)
    const nearestKitchen = autoAssignKitchen(order.delivery_zone || '')
    setSaving(order.id)
    try {
      await ordersApi.update(order.id, {
        assigned_rider: nearestRider?.name || null,
        assigned_kitchen: nearestKitchen,
        status: 'processing',
      })
      // mark rider as busy locally
      if (nearestRider) {
        setRiders(prev => prev.map(r => r.id === nearestRider.id ? { ...r, status: 'busy' as const } : r))
      }
    } catch (_) { /* optimistic */ }
    // update local state optimistically
    setAllOrders(prev => prev.map(o => o.id === order.id ? {
      ...o,
      assigned_rider: nearestRider?.name || o.assigned_rider,
      assigned_kitchen: nearestKitchen,
      status: 'processing',
    } : o))
    setSaving(null)
  }

  const updateStatus = async (orderId: string, newStatus: string) => {
    setSaving(orderId)
    try { await ordersApi.updateStatus(orderId, newStatus) } catch (_) {}
    setAllOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o))
    setSaving(null)
  }

  const updateAssignment = async (orderId: string, field: 'assigned_kitchen' | 'assigned_rider', value: string) => {
    setSaving(orderId)
    try { await ordersApi.update(orderId, { [field]: value === 'none' ? null : value }) } catch (_) {}
    setAllOrders(prev => prev.map(o => o.id === orderId ? { ...o, [field]: value === 'none' ? null : value } : o))
    setSaving(null)
  }

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Orders</h1>
          <p className="text-xs text-gray-500 mt-0.5">{counts.pending + counts.processing} active · {counts.completed} completed today</p>
        </div>
        <Button size="sm" variant="outline" onClick={() => { setLoading(true); fetchOrders() }} className="text-xs gap-1.5">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      {/* Search + Filter */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search by order ID, customer name, phone or area..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 text-sm"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {STATUS_TABS.map(t => (
            <button
              key={t.value}
              onClick={() => setTab(t.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                tab === t.value
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {t.label}
              <span className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full ${tab === t.value ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-500'}`}>
                {counts[t.value as keyof typeof counts]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-2.5">
        {loading && allOrders.length === 0 && (
          <div className="text-center py-10 text-gray-400 text-sm">Loading orders...</div>
        )}

        {filtered.map((order) => {
          const mins = minutesAgo(order.date)
          const isUrgent = (order.status === 'pending' || order.status === 'processing') && mins > 25
          const isWarning = (order.status === 'pending' || order.status === 'processing') && mins > 15 && mins <= 25

          return (
            <div
              key={order.id}
              className={`bg-white rounded-xl border shadow-sm overflow-hidden transition-all ${
                isUrgent ? 'border-red-300 ring-1 ring-red-200' :
                isWarning ? 'border-amber-200' :
                'border-gray-100 hover:border-gray-200'
              }`}
            >
              {/* Urgency bar */}
              {(isUrgent || isWarning) && (
                <div className={`h-0.5 w-full ${isUrgent ? 'bg-red-500' : 'bg-amber-400'}`} />
              )}

              <div className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                  {/* Left: Order info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="font-bold text-gray-900">{order.id}</span>
                      <StatusBadge status={order.status} />
                      {order.delivery_zone && (
                        <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full border ${getZoneColor(order.delivery_zone)}`}>
                          <MapPin className="h-2.5 w-2.5" />{order.delivery_zone}
                        </span>
                      )}
                      <UrgencyTimer date={order.date} status={order.status} />
                    </div>

                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-gray-600">
                      <p className="flex items-center gap-1"><span className="font-medium text-gray-800">Customer:</span> {order.customer}</p>
                      <p className="flex items-center gap-1"><Phone className="h-3 w-3 text-gray-400" />{order.phone || 'N/A'}</p>
                      <p className="col-span-2"><span className="font-medium text-gray-800">Address:</span> {order.address}</p>
                      <p><span className="font-medium text-gray-800">Payment:</span> <span className="capitalize">{order.payment_method || order.paymentMethod}</span></p>
                      <p className="text-gray-400">{formatDate(order.date)}</p>
                    </div>

                    {/* Items */}
                    <div className="mt-2 flex flex-wrap gap-1">
                      {(order.items || []).map((item: any, i: number) => (
                        <span key={i} className="text-[10px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full font-medium">
                          {item.quantity}× {item.name}
                        </span>
                      ))}
                    </div>

                    {/* Assignments */}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {order.assigned_kitchen ? (
                        <span className="text-[10px] flex items-center gap-1 text-blue-700 bg-blue-50 border border-blue-100 px-2 py-1 rounded-lg font-medium">
                          <UtensilsCrossed className="h-3 w-3" />{order.assigned_kitchen}
                        </span>
                      ) : (
                        <span className="text-[10px] text-gray-400 flex items-center gap-1">
                          <UtensilsCrossed className="h-3 w-3" />No kitchen
                        </span>
                      )}
                      {order.assigned_rider ? (
                        <span className="text-[10px] flex items-center gap-1 text-green-700 bg-green-50 border border-green-100 px-2 py-1 rounded-lg font-medium">
                          <Bike className="h-3 w-3" />{order.assigned_rider}
                        </span>
                      ) : (
                        <span className="text-[10px] text-gray-400 flex items-center gap-1">
                          <Bike className="h-3 w-3" />No rider
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <p className="text-xl font-bold text-gray-900">{formatKES(order.total)}</p>
                    <p className="text-[10px] text-gray-400">{formatKES(order.delivery_fee || order.deliveryFee || 0)} delivery</p>

                    <div className="flex gap-1.5">
                      {/* Auto-assign button — show if no rider */}
                      {!order.assigned_rider && (order.status === 'pending' || order.status === 'processing') && (
                        <Button
                          size="sm"
                          onClick={() => handleAutoAssign(order)}
                          disabled={saving === order.id}
                          className="text-[10px] h-7 px-2.5 bg-green-600 hover:bg-green-700 text-white gap-1"
                        >
                          <Zap className="h-3 w-3" />
                          Auto-Assign
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setViewingId(order.id)}
                        className="text-[10px] h-7 px-2.5 gap-1"
                      >
                        <Eye className="h-3 w-3" /> Details
                      </Button>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm" className="h-7 w-7 p-0">
                            <MoreVertical className="h-3.5 w-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => updateStatus(order.id, 'processing')} disabled={order.status !== 'pending'}>
                            Mark Processing
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => updateStatus(order.id, 'completed')} disabled={order.status === 'completed' || order.status === 'cancelled'}>
                            Mark Completed
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => updateStatus(order.id, 'cancelled')} className="text-red-600" disabled={order.status === 'completed' || order.status === 'cancelled'}>
                            Cancel Order
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {filtered.length === 0 && !loading && (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
            <p className="text-gray-400 text-sm">No orders match your search.</p>
          </div>
        )}
      </div>

      {/* Order Detail Dialog */}
      {viewingOrder && (
        <Dialog open={!!viewingId} onOpenChange={() => setViewingId(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                Order Details — {viewingOrder.id}
                <StatusBadge status={viewingOrder.status} />
              </DialogTitle>
              <DialogDescription>Complete order info and assignment controls</DialogDescription>
            </DialogHeader>

            <div className="space-y-5 mt-2">
              {/* Info grid */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
                <div><p className="text-[10px] text-gray-500 mb-0.5">Order ID</p><p className="font-bold text-sm">{viewingOrder.id}</p></div>
                <div><p className="text-[10px] text-gray-500 mb-0.5">Date</p><p className="font-semibold text-sm">{formatDate(viewingOrder.date)}</p></div>
                <div><p className="text-[10px] text-gray-500 mb-0.5">Total</p><p className="font-bold text-lg text-gray-900">{formatKES(viewingOrder.total)}</p></div>
                <div>
                  <p className="text-[10px] text-gray-500 mb-0.5">Delivery Area</p>
                  {viewingOrder.delivery_zone ? (
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full border ${getZoneColor(viewingOrder.delivery_zone)}`}>
                      <MapPin className="h-3 w-3" />{viewingOrder.delivery_zone}
                    </span>
                  ) : <p className="text-sm text-gray-400">Unknown</p>}
                </div>
              </div>

              {/* Customer */}
              <div>
                <p className="text-xs font-semibold text-gray-700 mb-2">Customer Info</p>
                <div className="space-y-1.5 text-sm text-gray-600">
                  <p><span className="font-medium text-gray-800">Name:</span> {viewingOrder.customer}</p>
                  <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-gray-400" />{viewingOrder.phone}</p>
                  {viewingOrder.email && <p className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-gray-400" />{viewingOrder.email}</p>}
                  <p><span className="font-medium text-gray-800">Address:</span> {viewingOrder.address}</p>
                  <p><span className="font-medium text-gray-800">Payment:</span> <span className="capitalize">{viewingOrder.payment_method || viewingOrder.paymentMethod}</span></p>
                </div>
              </div>

              {/* Auto-assign banner */}
              {!viewingOrder.assigned_rider && viewingOrder.status !== 'completed' && viewingOrder.status !== 'cancelled' && (
                <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-xl">
                  <div>
                    <p className="text-sm font-semibold text-green-800">Ready to assign?</p>
                    <p className="text-xs text-green-600">Click to auto-assign nearest available rider & kitchen</p>
                  </div>
                  <Button size="sm" onClick={() => handleAutoAssign(viewingOrder)} disabled={saving === viewingOrder.id} className="bg-green-600 hover:bg-green-700 text-white gap-1.5">
                    <Zap className="h-3.5 w-3.5" /> Auto-Assign
                  </Button>
                </div>
              )}

              {/* Manual assignment */}
              <div>
                <p className="text-xs font-semibold text-gray-700 mb-2">Manual Assignment</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Kitchen</label>
                    <Select
                      value={viewingOrder.assigned_kitchen || 'none'}
                      onValueChange={v => { updateAssignment(viewingOrder.id, 'assigned_kitchen', v); setAllOrders(prev => prev.map(o => o.id === viewingOrder.id ? { ...o, assigned_kitchen: v === 'none' ? null : v } : o)) }}
                      disabled={saving === viewingOrder.id}
                    >
                      <SelectTrigger className="text-sm"><SelectValue placeholder="Select Kitchen" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Unassigned</SelectItem>
                        {KITCHENS.map(k => <SelectItem key={k.id} value={k.name}>{k.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Rider</label>
                    <Select
                      value={viewingOrder.assigned_rider || 'none'}
                      onValueChange={v => { updateAssignment(viewingOrder.id, 'assigned_rider', v); setAllOrders(prev => prev.map(o => o.id === viewingOrder.id ? { ...o, assigned_rider: v === 'none' ? null : v } : o)) }}
                      disabled={saving === viewingOrder.id}
                    >
                      <SelectTrigger className="text-sm"><SelectValue placeholder="Select Rider" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Unassigned</SelectItem>
                        {riders.map(r => (
                          <SelectItem key={r.id} value={r.name}>
                            {r.name} — {r.status === 'available' ? '🟢 Available' : r.status === 'busy' ? '🟡 Busy' : '⚫ Offline'} · {r.zones[0]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <p className="text-xs font-semibold text-gray-700 mb-2">Order Items</p>
                <div className="space-y-1.5">
                  {(viewingOrder.items || []).map((item: any, i: number) => (
                    <div key={i} className="flex justify-between items-center p-2.5 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-sm text-gray-800">{item.name}</p>
                        <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-semibold text-sm">{formatKES(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center mt-3 pt-3 border-t">
                  <div className="text-sm text-gray-500">
                    <p>Subtotal: {formatKES(viewingOrder.subtotal)}</p>
                    <p>Delivery: {formatKES(viewingOrder.delivery_fee || viewingOrder.deliveryFee || 0)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Total</p>
                    <p className="font-bold text-xl text-gray-900">{formatKES(viewingOrder.total)}</p>
                  </div>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

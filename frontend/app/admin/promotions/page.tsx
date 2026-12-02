"use client"

import { useState, useEffect, useCallback } from "react"
import { Tag, Plus, Trash2, Edit2, CheckCircle2, RefreshCw, Percent, DollarSign, X } from "lucide-react"

export default function AdminPromotionsPage() {
  const [promotions, setPromotions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [actionMessage, setActionMessage] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    id: "", code: "", description: "",
    discount_percent: "", discount_amount: "",
    min_order_amount: "0", is_active: true,
  })

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"

  const fetchPromotions = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/promotions/`)
      const data = await res.json()
      setPromotions(Array.isArray(data) ? data : data.results || [])
    } catch {
      setPromotions([
        { id: 1, code: "FISH20", description: "20% off all Lake Victoria Tilapia orders", discount_percent: "20.00", discount_amount: null, min_order_amount: "500.00", is_active: true },
        { id: 2, code: "NEWUSER50", description: "KES 50 off first order for new customers", discount_percent: null, discount_amount: "50.00", min_order_amount: "300.00", is_active: true },
        { id: 3, code: "WEEKEND15", description: "Weekend special – 15% off all platters", discount_percent: "15.00", discount_amount: null, min_order_amount: "1000.00", is_active: false },
      ])
    } finally { setLoading(false) }
  }, [API_BASE_URL])

  useEffect(() => { fetchPromotions() }, [fetchPromotions])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const method = formData.id ? "PATCH" : "POST"
      const url = formData.id ? `${API_BASE_URL}/promotions/${formData.id}/` : `${API_BASE_URL}/promotions/`
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      if (res.ok) {
        setActionMessage(formData.id ? "Promotion updated!" : "Promotion created!")
        setIsDialogOpen(false)
        fetchPromotions()
      }
    } catch {
      // Optimistic UI
      if (formData.id) {
        setPromotions(prev => prev.map(p => p.id === formData.id ? { ...p, ...formData } : p))
      } else {
        setPromotions(prev => [...prev, { ...formData, id: Date.now() }])
      }
      setActionMessage(formData.id ? "Promotion updated!" : "Promotion created!")
      setIsDialogOpen(false)
    }
    setTimeout(() => setActionMessage(null), 4000)
  }

  const handleDelete = async (id: number) => {
    try {
      await fetch(`${API_BASE_URL}/promotions/${id}/`, { method: "DELETE" })
    } catch {}
    setPromotions(prev => prev.filter(p => p.id !== id))
    setActionMessage("Promotion deleted.")
    setTimeout(() => setActionMessage(null), 3000)
  }

  const handleEdit = (promo: any) => {
    setFormData({ ...promo })
    setIsDialogOpen(true)
  }

  const openNew = () => {
    setFormData({ id: "", code: "", description: "", discount_percent: "", discount_amount: "", min_order_amount: "0", is_active: true })
    setIsDialogOpen(true)
  }

  const activeCount = promotions.filter(p => p.is_active).length

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Promotions</h1>
          <p className="text-sm text-gray-500 mt-1 font-medium">
            {activeCount} active promo{activeCount !== 1 ? "s" : ""} · Manage discount codes and offers
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchPromotions} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-gray-200 text-gray-700 text-sm font-semibold shadow-sm hover:bg-gray-50 transition-colors">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button onClick={openNew} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold shadow-sm transition-colors">
            <Plus className="h-4 w-4" /> New Promo
          </button>
        </div>
      </div>

      {actionMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-semibold flex items-center justify-between">
          <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" />{actionMessage}</span>
          <button onClick={() => setActionMessage(null)}>✕</button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-6">
        <div className="premium-card p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Total Promos</p>
          <p className="text-3xl font-black text-gray-900">{promotions.length}</p>
        </div>
        <div className="premium-card p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-green-500 mb-1">Active</p>
          <p className="text-3xl font-black text-green-600">{activeCount}</p>
        </div>
        <div className="premium-card p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Inactive</p>
          <p className="text-3xl font-black text-gray-400">{promotions.length - activeCount}</p>
        </div>
      </div>

      {/* Promos Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="h-8 w-8 animate-spin text-gray-300" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {promotions.map((promo) => (
            <div key={promo.id} className={`premium-card p-5 flex flex-col gap-3 ${!promo.is_active ? "opacity-60" : ""}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center border border-indigo-100">
                    <Tag className="h-4 w-4 text-indigo-600" />
                  </div>
                  <div>
                    <p className="font-black text-gray-900 tracking-wider font-mono">{promo.code}</p>
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${promo.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                      {promo.is_active ? "● Active" : "○ Inactive"}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-600 font-medium leading-snug">{promo.description}</p>

              <div className="flex items-center gap-3 text-sm">
                {promo.discount_percent && (
                  <span className="flex items-center gap-1 font-black text-indigo-600">
                    <Percent className="h-3.5 w-3.5" />{promo.discount_percent}% off
                  </span>
                )}
                {promo.discount_amount && (
                  <span className="flex items-center gap-1 font-black text-emerald-600">
                    <DollarSign className="h-3.5 w-3.5" />KES {promo.discount_amount} off
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 font-medium">Min order: KES {promo.min_order_amount}</p>

              <div className="flex gap-2 pt-2 mt-auto border-t border-gray-50">
                <button onClick={() => handleEdit(promo)} className="flex-1 py-2 text-xs font-bold text-gray-700 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 flex items-center justify-center gap-1.5 transition-colors">
                  <Edit2 className="h-3.5 w-3.5" /> Edit
                </button>
                <button onClick={() => handleDelete(promo.id)} className="py-2 px-3 text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-lg hover:bg-red-100 flex items-center justify-center gap-1.5 transition-colors">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="premium-card w-full max-w-md rounded-2xl shadow-xl">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="font-bold text-gray-900">{formData.id ? "Edit Promotion" : "New Promotion"}</h2>
              <button onClick={() => setIsDialogOpen(false)} className="text-gray-400 hover:text-gray-700"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1.5">Promo Code</label>
                <input value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} placeholder="e.g. FISH20" required className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1.5">Description</label>
                <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows={2} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1.5">Discount %</label>
                  <input type="number" value={formData.discount_percent} onChange={e => setFormData({...formData, discount_percent: e.target.value})} placeholder="20" className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1.5">Discount KES</label>
                  <input type="number" value={formData.discount_amount} onChange={e => setFormData({...formData, discount_amount: e.target.value})} placeholder="50" className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1.5">Min Order (KES)</label>
                <input type="number" value={formData.min_order_amount} onChange={e => setFormData({...formData, min_order_amount: e.target.value})} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="is_active" checked={formData.is_active} onChange={e => setFormData({...formData, is_active: e.target.checked})} className="h-4 w-4 rounded border-gray-300 text-indigo-600" />
                <label htmlFor="is_active" className="text-sm font-semibold text-gray-700">Active</label>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsDialogOpen(false)} className="flex-1 py-2.5 text-sm font-bold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 text-sm font-bold text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors">{formData.id ? "Update" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

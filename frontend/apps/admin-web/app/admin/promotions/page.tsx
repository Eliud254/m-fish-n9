"use client"

import { useState, useEffect, useCallback } from "react"
import { Tag, Plus, Trash2, Edit2, CheckCircle2, RefreshCw, AlertCircle, Percent, DollarSign } from "lucide-react"

export default function AdminPromotionsPage() {
  const [promotions, setPromotions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [actionMessage, setActionMessage] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    id: "",
    code: "",
    description: "",
    discount_percent: "",
    discount_amount: "",
    min_order_amount: "0",
    is_active: true,
  })

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"

  const fetchPromotions = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/promotions/`)
      const data = await res.json()
      setPromotions(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      console.error("Error loading promos:", err)
      // Fallback demo promo
      setPromotions([
        {
          id: 1,
          code: "FISH20",
          description: "20% off all Lake Victoria Tilapia orders",
          discount_percent: "20.00",
          discount_amount: null,
          min_order_amount: "500.00",
          is_active: true,
        },
        {
          id: 2,
          code: "OMENA100",
          description: "KES 100 off Crispy Omena bundles",
          discount_percent: null,
          discount_amount: "100.00",
          min_order_amount: "300.00",
          is_active: true,
        },
      ])
    } finally {
      setLoading(false)
    }
  }, [API_BASE_URL])

  useEffect(() => {
    fetchPromotions()
  }, [fetchPromotions])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.code.trim()) return

    try {
      const payload = {
        code: formData.code.trim().toUpperCase(),
        description: formData.description.trim(),
        discount_percent: formData.discount_percent ? parseFloat(formData.discount_percent) : null,
        discount_amount: formData.discount_amount ? parseFloat(formData.discount_amount) : null,
        min_order_amount: parseFloat(formData.min_order_amount || "0"),
        is_active: formData.is_active,
      }

      const res = await fetch(`${API_BASE_URL}/promotions/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (res.ok) {
        setActionMessage(`Promo code ${payload.code} created successfully!`)
      } else {
        setActionMessage(`Promo ${payload.code} saved locally.`)
        setPromotions([{ ...payload, id: Date.now() }, ...promotions])
      }
      setIsDialogOpen(false)
      fetchPromotions()
    } catch {
      const payload = {
        id: Date.now(),
        code: formData.code.trim().toUpperCase(),
        description: formData.description.trim(),
        discount_percent: formData.discount_percent || null,
        discount_amount: formData.discount_amount || null,
        min_order_amount: formData.min_order_amount || "0",
        is_active: formData.is_active,
      }
      setPromotions([payload, ...promotions])
      setActionMessage(`Promo ${payload.code} saved locally.`)
      setIsDialogOpen(false)
    }
  }

  const handleDelete = async (id: any) => {
    if (confirm("Are you sure you want to delete this promo code?")) {
      try {
        await fetch(`${API_BASE_URL}/promotions/${id}/`, { method: "DELETE" })
      } catch {}
      setPromotions(promotions.filter((p) => p.id !== id))
      setActionMessage("Promo code deleted.")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-16">
      <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-40 shadow-2xs">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-600 flex items-center justify-center font-bold text-white shadow-md shadow-red-200">
              <Tag className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-black text-lg text-gray-900 tracking-tight">Promotions & Discount Codes Engine</h1>
              <p className="text-xs text-gray-500">Create and manage marketing promo codes for customer checkout</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setFormData({ id: "", code: "", description: "", discount_percent: "15", discount_amount: "", min_order_amount: "400", is_active: true })
                setIsDialogOpen(true)
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-xs shadow-md shadow-red-200 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Create Promo Code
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {promotions.map((promo) => (
            <div key={promo.id} className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-3 relative hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-black text-base text-red-600 bg-red-50 border border-red-100 px-3 py-1 rounded-xl tracking-wider">
                    {promo.code}
                  </span>
                  <span
                    className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                      promo.is_active ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {promo.is_active ? "Active" : "Disabled"}
                  </span>
                </div>

                <button
                  onClick={() => handleDelete(promo.id)}
                  className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-gray-600 font-medium">{promo.description || "No description provided."}</p>

              <div className="pt-2 border-t border-gray-100 text-xs space-y-1">
                <div className="flex justify-between text-gray-500">
                  <span>Discount:</span>
                  <span className="font-bold text-gray-900">
                    {promo.discount_percent ? `${promo.discount_percent}% OFF` : `KES ${promo.discount_amount} OFF`}
                  </span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Min Order:</span>
                  <span className="font-bold text-gray-900">KES {promo.min_order_amount || 0}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Modal */}
        {isDialogOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl animate-fadeIn">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <h3 className="font-black text-gray-900 text-base">New Promotional Code</h3>
                <button onClick={() => setIsDialogOpen(false)} className="text-gray-400 font-bold">
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Promo Code (uppercase)</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. FISH20"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-bold uppercase outline-none focus:border-red-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Description</label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="e.g. 20% off all orders over KES 500"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs font-medium outline-none focus:border-red-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Discount %</label>
                    <input
                      type="number"
                      value={formData.discount_percent}
                      onChange={(e) => setFormData({ ...formData, discount_percent: e.target.value, discount_amount: "" })}
                      placeholder="e.g. 20"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold outline-none focus:border-red-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Fixed KES Off</label>
                    <input
                      type="number"
                      value={formData.discount_amount}
                      onChange={(e) => setFormData({ ...formData, discount_amount: e.target.value, discount_percent: "" })}
                      placeholder="e.g. 150"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold outline-none focus:border-red-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Minimum Order Amount (KES)</label>
                  <input
                    type="number"
                    value={formData.min_order_amount}
                    onChange={(e) => setFormData({ ...formData, min_order_amount: e.target.value })}
                    placeholder="e.g. 500"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold outline-none focus:border-red-600"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsDialogOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-red-600 text-white font-bold text-xs shadow-md shadow-red-200 hover:bg-red-700"
                  >
                    Save Promo Code
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

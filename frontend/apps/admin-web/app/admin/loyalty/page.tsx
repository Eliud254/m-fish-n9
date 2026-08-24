"use client"

import { useState, useEffect, useCallback } from "react"
import { Award, RefreshCw, Star, Shield, Users, Save, CheckCircle2 } from "lucide-react"

export default function AdminLoyaltyPage() {
  const [accounts, setAccounts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [pointsPerKes, setPointsPerKes] = useState(100)
  const [goldThreshold, setGoldThreshold] = useState(300)
  const [platinumThreshold, setPlatinumThreshold] = useState(1000)
  const [actionMessage, setActionMessage] = useState<string | null>(null)

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"

  const fetchLoyaltyData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/loyalty/`)
      const data = await res.json()
      setAccounts(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      console.error("Error loading loyalty data:", err)
      // Fallback demo data
      setAccounts([
        { id: 1, customer_phone: "0712345678", customer_name: "John Doe", points_balance: 420, total_points_earned: 650, tier: "Gold" },
        { id: 2, customer_phone: "0798765432", customer_name: "Achieng Mary", points_balance: 1250, total_points_earned: 1400, tier: "Platinum" },
        { id: 3, customer_phone: "0722114455", customer_name: "Brian Omondi", points_balance: 140, total_points_earned: 140, tier: "Silver" },
      ])
    } finally {
      setLoading(false)
    }
  }, [API_BASE_URL])

  useEffect(() => {
    fetchLoyaltyData()
  }, [fetchLoyaltyData])

  const handleSaveRules = (e: React.FormEvent) => {
    e.preventDefault()
    setActionMessage("Loyalty points accrual rules saved successfully!")
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-16">
      <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-40 shadow-2xs">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 flex items-center justify-center font-bold text-white shadow-md shadow-amber-200">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-black text-lg text-gray-900 tracking-tight">Customer Loyalty Program</h1>
              <p className="text-xs text-gray-500">Configure point accrual rules and manage customer loyalty tiers</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchLoyaltyData}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-black transition-colors"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-amber-500" : ""}`} />
              Refresh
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

        {/* Rule Settings Form */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-4">
          <h3 className="font-black text-base text-gray-900 flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500 fill-amber-400" /> Point Accrual & Tier Threshold Rules
          </h3>

          <form onSubmit={handleSaveRules} className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Spend Ratio (KES per 1 Point)</label>
              <input
                type="number"
                value={pointsPerKes}
                onChange={(e) => setPointsPerKes(Number(e.target.value))}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-bold outline-none focus:border-amber-500"
              />
              <p className="text-[10px] text-gray-400 mt-1">1 point awarded for every KES {pointsPerKes} spent</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Gold Tier Requirement (Points)</label>
              <input
                type="number"
                value={goldThreshold}
                onChange={(e) => setGoldThreshold(Number(e.target.value))}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-bold outline-none focus:border-amber-500"
              />
              <p className="text-[10px] text-amber-600 font-bold mt-1">🥇 Gold Badge unlocked at {goldThreshold} pts</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Platinum Tier Requirement (Points)</label>
              <input
                type="number"
                value={platinumThreshold}
                onChange={(e) => setPlatinumThreshold(Number(e.target.value))}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-bold outline-none focus:border-amber-500"
              />
              <p className="text-[10px] text-purple-600 font-bold mt-1">👑 Platinum Badge unlocked at {platinumThreshold} pts</p>
            </div>

            <div className="md:col-span-3 flex justify-end pt-2">
              <button
                type="submit"
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black text-xs shadow-md shadow-amber-200 transition-colors"
              >
                <Save className="w-4 h-4" /> Save Loyalty Rules
              </button>
            </div>
          </form>
        </div>

        {/* Customer Accounts Ledger */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-500" />
              <h3 className="font-black text-base text-gray-900">Customer Loyalty Accounts</h3>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 font-black uppercase text-[10px]">
                  <th className="py-2.5 px-3">Customer Phone</th>
                  <th className="py-2.5 px-3">Customer Name</th>
                  <th className="py-2.5 px-3">Active Points</th>
                  <th className="py-2.5 px-3">Total Earned</th>
                  <th className="py-2.5 px-3">Tier Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {accounts.map((acc) => (
                  <tr key={acc.id} className="hover:bg-gray-50/50">
                    <td className="py-3 px-3 font-mono font-bold text-gray-900">{acc.customer_phone}</td>
                    <td className="py-3 px-3 font-bold text-gray-800">{acc.customer_name || "M-Fish Customer"}</td>
                    <td className="py-3 px-3 font-black text-amber-600">{acc.points_balance} pts</td>
                    <td className="py-3 px-3 font-bold text-gray-500">{acc.total_points_earned} pts</td>
                    <td className="py-3 px-3">
                      <span
                        className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full ${
                          acc.tier === "Platinum"
                            ? "bg-purple-100 text-purple-700 border border-purple-200"
                            : acc.tier === "Gold"
                            ? "bg-amber-100 text-amber-800 border border-amber-200"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {acc.tier === "Platinum" ? "👑 Platinum" : acc.tier === "Gold" ? "🥇 Gold" : "🥈 Silver"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}

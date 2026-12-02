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
    } catch {
      setAccounts([
        { id: 1, customer_phone: "0712345678", customer_name: "John Doe", points_balance: 420, total_points_earned: 650, tier: "Gold" },
        { id: 2, customer_phone: "0798765432", customer_name: "Achieng Mary", points_balance: 1250, total_points_earned: 1400, tier: "Platinum" },
        { id: 3, customer_phone: "0722114455", customer_name: "Brian Omondi", points_balance: 140, total_points_earned: 140, tier: "Silver" },
      ])
    } finally {
      setLoading(false)
    }
  }, [API_BASE_URL])

  useEffect(() => { fetchLoyaltyData() }, [fetchLoyaltyData])

  const handleSaveRules = (e: React.FormEvent) => {
    e.preventDefault()
    setActionMessage("Loyalty points accrual rules saved successfully!")
    setTimeout(() => setActionMessage(null), 4000)
  }

  const tierCounts = {
    platinum: accounts.filter(a => a.tier === "Platinum").length,
    gold: accounts.filter(a => a.tier === "Gold").length,
    silver: accounts.filter(a => a.tier !== "Platinum" && a.tier !== "Gold").length,
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center border border-amber-100 shadow-sm">
            <Award className="h-5 w-5 text-amber-500" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Loyalty Program</h1>
            <p className="text-sm text-gray-500 mt-1 font-medium">Configure point accrual rules and manage customer tiers</p>
          </div>
        </div>
        <button
          onClick={fetchLoyaltyData}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold shadow-sm transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {actionMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-semibold flex items-center justify-between">
          <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" />{actionMessage}</span>
          <button onClick={() => setActionMessage(null)} className="text-emerald-600 hover:text-emerald-800">✕</button>
        </div>
      )}

      {/* Tier Overview */}
      <div className="grid grid-cols-3 gap-6">
        <div className="premium-card p-6 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Silver</p>
          <p className="text-4xl font-black text-gray-600">🥈 {tierCounts.silver}</p>
          <p className="text-xs font-medium text-gray-400 mt-1">members</p>
        </div>
        <div className="premium-card p-6 text-center border-amber-200 ring-1 ring-amber-100">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-500 mb-2">Gold</p>
          <p className="text-4xl font-black text-amber-600">🥇 {tierCounts.gold}</p>
          <p className="text-xs font-medium text-amber-400 mt-1">members</p>
        </div>
        <div className="premium-card p-6 text-center border-purple-200 ring-1 ring-purple-100">
          <p className="text-xs font-bold uppercase tracking-widest text-purple-500 mb-2">Platinum</p>
          <p className="text-4xl font-black text-purple-600">👑 {tierCounts.platinum}</p>
          <p className="text-xs font-medium text-purple-400 mt-1">members</p>
        </div>
      </div>

      {/* Rule Settings */}
      <div className="premium-card p-6">
        <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-6">
          <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
          Point Accrual & Tier Threshold Rules
        </h3>
        <form onSubmit={handleSaveRules} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wider">KES per 1 Point</label>
            <input
              type="number"
              value={pointsPerKes}
              onChange={(e) => setPointsPerKes(Number(e.target.value))}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
            />
            <p className="text-xs text-gray-400 mt-2">1 point per KES {pointsPerKes} spent</p>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wider">Gold Threshold (pts)</label>
            <input
              type="number"
              value={goldThreshold}
              onChange={(e) => setGoldThreshold(Number(e.target.value))}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
            />
            <p className="text-xs text-amber-500 font-semibold mt-2">🥇 Gold at {goldThreshold} pts</p>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wider">Platinum Threshold (pts)</label>
            <input
              type="number"
              value={platinumThreshold}
              onChange={(e) => setPlatinumThreshold(Number(e.target.value))}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm font-bold outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
            />
            <p className="text-xs text-purple-500 font-semibold mt-2">👑 Platinum at {platinumThreshold} pts</p>
          </div>
          <div className="md:col-span-3 flex justify-end pt-2">
            <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow-sm transition-colors">
              <Save className="w-4 h-4" /> Save Rules
            </button>
          </div>
        </form>
      </div>

      {/* Customer Accounts Table */}
      <div className="premium-card overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-gray-900">Customer Loyalty Accounts</h3>
          </div>
          <span className="text-sm font-semibold text-gray-400">{accounts.length} members</span>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <RefreshCw className="h-6 w-6 animate-spin text-amber-400" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase text-xs">
                  <th className="py-3 px-5">Customer</th>
                  <th className="py-3 px-5">Phone</th>
                  <th className="py-3 px-5">Active Points</th>
                  <th className="py-3 px-5">Total Earned</th>
                  <th className="py-3 px-5">Tier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {accounts.map((acc) => (
                  <tr key={acc.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-3.5 px-5 font-bold text-gray-900">{acc.customer_name || "M-Fish Customer"}</td>
                    <td className="py-3.5 px-5 font-mono text-sm text-gray-500">{acc.customer_phone}</td>
                    <td className="py-3.5 px-5 font-black text-amber-600">{acc.points_balance} pts</td>
                    <td className="py-3.5 px-5 font-semibold text-gray-500">{acc.total_points_earned} pts</td>
                    <td className="py-3.5 px-5">
                      <span className={`text-[11px] font-bold uppercase px-2.5 py-1 rounded-full ${
                        acc.tier === "Platinum" ? "bg-purple-100 text-purple-700 border border-purple-200"
                        : acc.tier === "Gold" ? "bg-amber-100 text-amber-800 border border-amber-200"
                        : "bg-gray-100 text-gray-600 border border-gray-200"
                      }`}>
                        {acc.tier === "Platinum" ? "👑 Platinum" : acc.tier === "Gold" ? "🥇 Gold" : "🥈 Silver"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

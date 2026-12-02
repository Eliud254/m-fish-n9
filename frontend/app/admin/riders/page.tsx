"use client"

import { useState } from "react"
import { Search, Plus, Bike, MapPin, Star, Clock } from "lucide-react"

export default function RidersPage() {
  return (
    <div className="space-y-6 pb-12">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Riders</h1>
          <p className="text-sm text-gray-500 mt-1 font-medium">
            Manage delivery personnel and tracking.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-gray-900 rounded-lg px-4 py-2.5 shadow-sm hover:bg-gray-800 transition-colors">
            <Plus className="h-4 w-4" />
            Onboard Rider
          </button>
        </div>
      </div>

      <div className="premium-card p-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            placeholder="Search riders by name, ID, or phone..."
            className="pl-10 pr-4 py-2 w-full max-w-md text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent shadow-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((_, i) => (
          <div key={i} className="premium-card p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border border-gray-200">
                  <Bike className="h-6 w-6 text-gray-400" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">John Doe {i+1}</h3>
                  <p className="text-xs text-gray-500 font-medium">ID: RID-00{i+1}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500" /> Active
              </span>
            </div>
            
            <div className="space-y-2 mb-4 border-t border-gray-50 pt-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 font-semibold flex items-center gap-1.5"><MapPin className="h-4 w-4"/> Current Zone</span>
                <span className="text-gray-900 font-bold">Nairobi CBD</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 font-semibold flex items-center gap-1.5"><Star className="h-4 w-4 text-amber-500"/> Rating</span>
                <span className="text-gray-900 font-bold">4.{8-i}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 font-semibold flex items-center gap-1.5"><Clock className="h-4 w-4"/> Today's Deliveries</span>
                <span className="text-gray-900 font-bold">{12 - i*2}</span>
              </div>
            </div>

            <button className="w-full py-2 text-xs font-semibold text-gray-700 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">
              View Profile
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

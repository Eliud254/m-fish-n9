"use client"

import { useState } from "react"
import { Search, Plus, BookOpen, Edit, Trash2, Tag, UtensilsCrossed } from "lucide-react"

export default function MenuManagementPage() {
  return (
    <div className="space-y-6 pb-12">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Menu Management</h1>
          <p className="text-sm text-gray-500 mt-1 font-medium">
            Organize your menu categories and items.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-gray-900 rounded-lg px-4 py-2.5 shadow-sm hover:bg-gray-800 transition-colors">
            <Plus className="h-4 w-4" />
            Add Menu Item
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="premium-card p-5">
            <h2 className="font-bold text-gray-900 mb-4">Categories</h2>
            <div className="space-y-2">
              {['Fried Fish', 'Seafood Platters', 'Beverages', 'Sides'].map((cat, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer border border-transparent hover:border-gray-100 transition-colors">
                  <span className="text-sm font-semibold text-gray-700">{cat}</span>
                  <span className="text-xs font-bold text-gray-400">12</span>
                </div>
              ))}
            </div>
            <button className="w-full mt-4 py-2 text-xs font-semibold text-gray-600 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors border-dashed">
              + New Category
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="premium-card p-4 flex items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                placeholder="Search menu items..."
                className="pl-10 pr-4 py-2 w-full text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent shadow-sm"
              />
            </div>
          </div>
          
          <div className="premium-card text-center py-16 flex flex-col items-center">
            <BookOpen className="h-10 w-10 text-gray-300 mb-3" />
            <p className="text-sm font-semibold text-gray-500">Select a category to view menu items.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

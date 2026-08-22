"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  BarChart3,
  LogOut,
  Menu,
  X,
  Bike,
  Flame,
  ChevronRight,
} from "lucide-react"
import { useAuth } from "@/components/auth-context"
import { useState, useEffect } from "react"
import Image from "next/image"
import { ordersApi } from "@/lib/api"
import { DUMMY_ORDERS } from "@/lib/dummy-data"

const menuItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const { adminLogout } = useAuth()
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [activeOrderCount, setActiveOrderCount] = useState(0)
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const tick = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(tick)
  }, [])

  useEffect(() => {
    const fetchActive = async () => {
      try {
        const orders = await ordersApi.getAll({ status: 'pending' })
        const processing = await ordersApi.getAll({ status: 'processing' })
        setActiveOrderCount((orders?.length || 0) + (processing?.length || 0))
      } catch {
        // fallback to dummy data
        const active = DUMMY_ORDERS.filter(o => o.status === 'pending' || o.status === 'processing')
        setActiveOrderCount(active.length)
      }
    }
    fetchActive()
    const interval = setInterval(fetchActive, 15000)
    return () => clearInterval(interval)
  }, [])

  const isActive = (item: typeof menuItems[0]) => {
    if (item.exact) return pathname === item.href
    return pathname.startsWith(item.href)
  }

  return (
    <>
      {/* Mobile toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="p-2 bg-gray-900 text-white rounded-lg shadow-lg"
        >
          {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          w-64 flex flex-col
          bg-gray-950 border-r border-gray-800
          transform transition-transform duration-300 ease-in-out
          ${isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Brand */}
        <div className="px-5 py-4 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="relative w-9 h-9 rounded-lg overflow-hidden bg-red-600 flex items-center justify-center">
              <Flame className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-white text-sm tracking-wide">M-FISH</p>
              <p className="text-gray-500 text-xs">Operations Center</p>
            </div>
          </div>
        </div>

        {/* Live status bar */}
        <div className="mx-3 mt-3 px-3 py-2 rounded-lg bg-gray-900 border border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            <span className="text-xs text-gray-400">Live</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShoppingBag className="h-3 w-3 text-red-400" />
            <span className="text-xs font-bold text-red-400">{activeOrderCount} active</span>
          </div>
        </div>

        {/* Time */}
        <div className="mx-3 mt-2 px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-800">
          <p className="text-xs text-gray-500 text-center">
            {currentTime.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            {' — '}
            {currentTime.toLocaleDateString('en-KE', { weekday: 'short', day: 'numeric', month: 'short' })}
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          <p className="text-gray-600 text-[10px] font-semibold uppercase tracking-widest mb-2 px-2">Menu</p>
          {menuItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileOpen(false)}
                className={`
                  group flex items-center justify-between px-3 py-2.5 rounded-lg text-sm
                  transition-all duration-150
                  ${active
                    ? "bg-red-600 text-white shadow-lg shadow-red-900/30"
                    : "text-gray-400 hover:bg-gray-900 hover:text-white"
                  }
                `}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  <span className="font-medium">{item.label}</span>
                </div>
                {active && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
              </Link>
            )
          })}

          <div className="pt-4">
            <p className="text-gray-600 text-[10px] font-semibold uppercase tracking-widest mb-2 px-2">Operations</p>
            <div className="space-y-1">
              <div className="px-3 py-2 rounded-lg bg-gray-900 border border-gray-800">
                <p className="text-gray-500 text-xs mb-1">Riders Online</p>
                <div className="flex items-center gap-1.5">
                  <Bike className="h-3.5 w-3.5 text-green-400" />
                  <span className="text-white text-sm font-bold">2</span>
                  <span className="text-gray-500 text-xs">/ 5 available</span>
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-gray-800">
          <div className="flex items-center gap-2.5 px-3 py-2 mb-2">
            <div className="w-7 h-7 rounded-full bg-red-600 flex items-center justify-center">
              <span className="text-white text-xs font-bold">A</span>
            </div>
            <div>
              <p className="text-white text-xs font-semibold">Admin User</p>
              <p className="text-gray-500 text-[10px]">admin@mfish.com</p>
            </div>
          </div>
          <button
            onClick={adminLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-400 hover:bg-gray-900 hover:text-red-400 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  )
}

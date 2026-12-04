"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard, ShoppingBag, Package, Users, BarChart3, LogOut,
  Menu, X, Bike, Flame, UtensilsCrossed, Warehouse,
  BookOpen, DollarSign, MessageSquare, ClipboardList, Settings,
  ShieldCheck, Star,
} from "lucide-react"
import { useAuth } from "@/components/auth-context"
import { useState, useEffect } from "react"
import { ordersApi, ridersApi } from "@/lib/api"

const navSections = [
  {
    label: "Command Center",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
      { href: "/admin/operations", label: "Live Operations", icon: Flame, badge: "live" },
    ],
  },
  {
    label: "Orders",
    items: [
      { href: "/admin/orders", label: "Order Management", icon: ShoppingBag },
    ],
  },
  {
    label: "Kitchen & Menu",
    items: [
      { href: "/admin/kitchen", label: "Kitchen Management", icon: UtensilsCrossed },
      { href: "/admin/menu", label: "Menu Management", icon: BookOpen },
      { href: "/admin/inventory", label: "Inventory", icon: Warehouse },
    ],
  },
  {
    label: "Products & Riders",
    items: [
      { href: "/admin/products", label: "Products", icon: Package },
      { href: "/admin/riders", label: "Riders", icon: Bike },
    ],
  },
  {
    label: "People",
    items: [
      { href: "/admin/customers", label: "Customers", icon: Users },
      { href: "/admin/loyalty", label: "Loyalty Program", icon: Star },
    ],
  },
  {
    label: "Business",
    items: [
      { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
      { href: "/admin/finance", label: "Finance & Payouts", icon: DollarSign },
      { href: "/admin/promotions", label: "Promotions", icon: ClipboardList },
    ],
  },
  {
    label: "Admin",
    items: [
      { href: "/admin/support", label: "Support", icon: MessageSquare },
      { href: "/admin/audit-logs", label: "Audit Logs", icon: ShieldCheck },
    ],
  },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const { adminLogout } = useAuth()
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [activeOrderCount, setActiveOrderCount] = useState(0)
  const [ridersOnline, setRidersOnline] = useState(0)
  const [pendingRidersCount, setPendingRidersCount] = useState(0)

  useEffect(() => {
    const fetchActive = async () => {
      try {
        const [allOrders, allRiders] = await Promise.all([
          ordersApi.getAll().catch(() => []),
          ridersApi.getAll().catch(() => []),
        ])
        const orderList = Array.isArray(allOrders) ? allOrders : []
        const riderList = Array.isArray(allRiders) ? allRiders : []
        setActiveOrderCount(
          orderList.filter((o: any) =>
            ["pending", "confirmed", "preparing", "processing", "ready_for_pickup", "out_for_delivery"].includes(
              String(o.status || "").toLowerCase()
            )
          ).length
        )
        setRidersOnline(riderList.filter((r: any) => r.is_online || r.isOnline).length)
        setPendingRidersCount(riderList.filter((r: any) => !r.approved && r.status !== "SUSPENDED").length)
      } catch {
        setActiveOrderCount(0)
      }
    }
    fetchActive()
    const interval = setInterval(fetchActive, 15000)
    return () => clearInterval(interval)
  }, [])

  const isActive = (item: { href: string; exact?: boolean }) => {
    if (item.exact) return pathname === item.href
    return pathname.startsWith(item.href)
  }

  return (
    <>
      {/* Mobile toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="p-2 bg-white text-gray-700 rounded-xl shadow-sm border border-gray-200"
        >
          {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/20 z-40 backdrop-blur-sm"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Two-Tier Sidebar Container */}
      <aside
        className={`
          fixed lg:sticky top-0 left-0 z-50
          h-screen flex
          bg-white shadow-[4px_0_24px_rgba(0,0,0,0.02)]
          transform transition-transform duration-300 ease-in-out
          ${isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Tier 1: Thin Icon Rail */}
        <div className="w-[72px] h-full border-r border-gray-100 flex flex-col items-center py-6 bg-white z-20">
          {/* Brand Logo (C shape in image, we'll use M) */}
          <div className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center font-bold text-lg mb-8 shadow-md">
            M
          </div>
          
          {/* Core Navigation Icons */}
          <div className="flex-1 flex flex-col items-center gap-6 w-full px-2">
            {[
              { icon: LayoutDashboard, href: "/admin", active: pathname === "/admin" },
              { icon: Flame, href: "/admin/operations", active: pathname.startsWith("/admin/operations") },
              { icon: ShoppingBag, href: "/admin/orders", active: pathname.startsWith("/admin/orders") },
              { icon: BookOpen, href: "/admin/menu", active: pathname.startsWith("/admin/menu") },
              { icon: BarChart3, href: "/admin/analytics", active: pathname.startsWith("/admin/analytics") },
            ].map((item, i) => (
              <Link
                key={i}
                href={item.href}
                className={`w-10 h-10 flex items-center justify-center rounded-full transition-all ${
                  item.active ? "bg-rose-50 text-brand" : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
                }`}
              >
                <item.icon className="w-5 h-5" />
              </Link>
            ))}
          </div>

          {/* Bottom Rail Actions */}
          <div className="flex flex-col items-center gap-4 mt-auto">
            <Link
              href="/admin/operations"
              title="Live Operations"
              className="w-10 h-10 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-all"
            >
              <Settings className="w-5 h-5" />
            </Link>
            <div className="w-9 h-9 rounded-full bg-gray-900 text-white flex items-center justify-center text-xs font-bold">
              AD
            </div>
          </div>
        </div>

        {/* Tier 2: Text Menu Panel */}
        <div className="w-[240px] h-full flex flex-col bg-white border-r border-gray-100 z-10">
          {/* Organization Header */}
          <div className="px-5 py-6 mb-2 border-b border-gray-50/50">
            <h2 className="text-[15px] font-bold text-gray-900 tracking-tight flex items-center justify-between cursor-pointer group">
              M-Fish HQ
              <span className="text-gray-400 group-hover:text-gray-600 transition-colors">▾</span>
            </h2>
          </div>

          {/* Navigation List */}
          <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-6 scrollbar-hide">
            {navSections.map((section, idx) => (
              <div key={section.label}>
                {idx > 0 && (
                  <div className="flex items-center justify-between px-3 mb-2 group cursor-pointer">
                    <p className="text-gray-800 text-[13px] font-semibold">
                      {section.label}
                    </p>
                    <span className="text-gray-300 group-hover:text-gray-500">+</span>
                  </div>
                )}
                
                <div className="space-y-0.5 mt-2 relative">
                  {/* Left indicator line for sub-items like the image */}
                  {idx > 0 && <div className="absolute left-[15px] top-2 bottom-2 w-px bg-gray-100 -z-10" />}
                  
                  {section.items.map((item) => {
                    const active = isActive(item)
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsMobileOpen(false)}
                        className={`
                          group flex items-center justify-between px-3 py-1.5 rounded-lg text-[13px] font-medium
                          transition-all duration-200
                          ${active ? "text-gray-900" : "text-gray-500 hover:text-gray-900 hover:bg-gray-50/50"}
                          ${idx > 0 ? "pl-8 relative" : ""}
                        `}
                      >
                        {/* Active pill dot like in image */}
                        {active && idx > 0 && (
                          <span className="absolute left-[13px] w-1.5 h-1.5 rounded-full bg-brand" />
                        )}
                        <span className="truncate">{item.label}</span>
                        
                        {/* Status Badges */}
                        {"badge" in item && item.badge === "live" && (
                          <span className="px-2 py-0.5 rounded-full bg-rose-50 text-brand text-[10px] font-bold leading-none">
                            {activeOrderCount > 0 ? activeOrderCount : "LIVE"}
                          </span>
                        )}
                        {item.href === "/admin/riders" && pendingRidersCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold leading-none">
                            {pendingRidersCount}
                          </span>
                        )}
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Simple Bottom Actions */}
          <div className="p-4 border-t border-gray-100 space-y-2">
            <div className="px-3 text-[11px] text-gray-500 flex items-center justify-between">
              <span>Riders online</span>
              <span className="font-bold text-gray-900">{ridersOnline}</span>
            </div>
            <button
              onClick={adminLogout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] font-semibold text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}

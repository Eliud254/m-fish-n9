"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  LayoutDashboard, 
  ShoppingBasket, 
  Users, 
  Settings, 
  BarChart3, 
  FileText, 
  Bell, 
  LogOut, 
  ChevronLeft, 
  Menu,
  MessageSquare,
  CreditCard,
  CalendarDays,
  HelpCircle
} from "lucide-react"
import Image from "next/image"
import { useAuth } from "@/components/auth-context"

interface AdminSidebarProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
}

export function AdminSidebar({ isOpen, setIsOpen }: AdminSidebarProps) {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  
  const menuItems = [
    {
      title: "Dashboard",
      href: "/admin",
      icon: <LayoutDashboard className="h-5 w-5" />,
    },
    {
      title: "Orders",
      href: "/admin/orders",
      icon: <ShoppingBasket className="h-5 w-5" />,
      badge: "12",
    },
    {
      title: "Products",
      href: "/admin/products",
      icon: <FileText className="h-5 w-5" />,
    },
    {
      title: "Customers",
      href: "/admin/customers",
      icon: <Users className="h-5 w-5" />,
    },
    {
      title: "Analytics",
      href: "/admin/analytics",
      icon: <BarChart3 className="h-5 w-5" />,
    },
    {
      title: "Messages",
      href: "/admin/messages",
      icon: <MessageSquare className="h-5 w-5" />,
      badge: "5",
    },
    {
      title: "Payments",
      href: "/admin/payments",
      icon: <CreditCard className="h-5 w-5" />,
    },
    {
      title: "Calendar",
      href: "/admin/calendar",
      icon: <CalendarDays className="h-5 w-5" />,
    },
    {
      title: "Notifications",
      href: "/admin/notifications",
      icon: <Bell className="h-5 w-5" />,
      badge: "3",
    },
    {
      title: "Settings",
      href: "/admin/settings",
      icon: <Settings className="h-5 w-5" />,
    },
    {
      title: "Help & Support",
      href: "/admin/help",
      icon: <HelpCircle className="h-5 w-5" />,
    },
  ]
  
  // Group menu items
  const mainMenuItems = menuItems.slice(0, 5);
  const secondaryMenuItems = menuItems.slice(5, 9);
  const utilityMenuItems = menuItems.slice(9);
  
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-auto ${
          isOpen ? "translate-x-0 shadow-xl" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Sidebar header */}
          <div className="flex items-center justify-between h-16 px-5 border-b border-gray-200 bg-gradient-to-r from-red-50 to-white">
            <Link href="/admin" className="flex items-center">
              <div className="relative h-9 w-9 overflow-hidden">
                <Image
                  src="/logo.png"
                  alt="M-Fish Logo"
                  width={40}
                  height={40}
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="ml-2.5 text-xl font-bold text-gray-900">
                <span className="text-red-600">M</span>-Fish Admin
              </span>
            </Link>
            <button
              onClick={() => setIsOpen(false)}
              className="lg:hidden p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          </div>
          
          {/* Sidebar content */}
          <div className="flex-1 overflow-y-auto py-5 px-4">
            {/* Main Navigation */}
            <div className="mb-6">
              <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Main
              </h3>
              <nav className="space-y-1">
                {mainMenuItems.map((item) => {
                  const isActive = pathname === item.href
                  
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? "bg-gradient-to-r from-red-50 to-red-100/70 text-red-600"
                          : "text-gray-700 hover:bg-gray-100/80"
                      }`}
                    >
                      <div className="flex items-center">
                        <span className={`${isActive ? "text-red-600" : "text-gray-500"} transition-colors duration-200`}>
                          {item.icon}
                        </span>
                        <span className="ml-3">{item.title}</span>
                      </div>
                      {item.badge && (
                        <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-medium rounded-full bg-red-100 text-red-600">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  )
                })}
              </nav>
            </div>
            
            {/* Secondary Navigation */}
            <div className="mb-6">
              <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Management
              </h3>
              <nav className="space-y-1">
                {secondaryMenuItems.map((item) => {
                  const isActive = pathname === item.href
                  
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? "bg-gradient-to-r from-red-50 to-red-100/70 text-red-600"
                          : "text-gray-700 hover:bg-gray-100/80"
                      }`}
                    >
                      <div className="flex items-center">
                        <span className={`${isActive ? "text-red-600" : "text-gray-500"} transition-colors duration-200`}>
                          {item.icon}
                        </span>
                        <span className="ml-3">{item.title}</span>
                      </div>
                      {item.badge && (
                        <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-medium rounded-full bg-red-100 text-red-600">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  )
                })}
              </nav>
            </div>
            
            {/* Utility Navigation */}
            <div>
              <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                System
              </h3>
              <nav className="space-y-1">
                {utilityMenuItems.map((item) => {
                  const isActive = pathname === item.href
                  
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? "bg-gradient-to-r from-red-50 to-red-100/70 text-red-600"
                          : "text-gray-700 hover:bg-gray-100/80"
                      }`}
                    >
                      <div className="flex items-center">
                        <span className={`${isActive ? "text-red-600" : "text-gray-500"} transition-colors duration-200`}>
                          {item.icon}
                        </span>
                        <span className="ml-3">{item.title}</span>
                      </div>
                      {item.badge && (
                        <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-medium rounded-full bg-red-100 text-red-600">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  )
                })}
              </nav>
            </div>
          </div>
          
          {/* Sidebar footer */}
          <div className="p-4 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center">
              <div className="relative h-10 w-10 rounded-full overflow-hidden bg-gray-100 border border-gray-200">
                <Image
                  src="/placeholder-user.jpg"
                  alt="User"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">{user?.name || "Admin User"}</p>
                <p className="text-xs text-gray-500">Administrator</p>
              </div>
              <button 
                onClick={logout}
                className="ml-auto p-1.5 rounded-md text-gray-500 hover:text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
} 
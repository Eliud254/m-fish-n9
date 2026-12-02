"use client"

import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { AdminSidebar } from "@/components/admin/sidebar"
import { useAuth } from "@/components/auth-context"
import { Loader2 } from "lucide-react"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { isAdmin, isLoading, isAuthReady } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (isAuthReady && !isLoading && !isAdmin && pathname !== "/admin/login") {
      router.push("/admin/login")
    }
  }, [isAdmin, isLoading, isAuthReady, pathname, router])

  // Show loading state
  if (!isAuthReady || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-red-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // Don't show sidebar on login page
  if (pathname === "/admin/login") {
    return <>{children}</>
  }

  // Protect admin routes
  if (!isAdmin) {
    return null
  }

  return (
    <div className="min-h-screen flex bg-[#f2f2f2] text-foreground font-sans">
      <AdminSidebar />
      <main className="flex-1 overflow-x-hidden min-w-0 z-10 relative">
        <div className="max-w-[1600px] mx-auto p-4 lg:p-8 pt-14 lg:pt-8 lg:pl-10">
          {children}
        </div>
      </main>
    </div>
  )
}

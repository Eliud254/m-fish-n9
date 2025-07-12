"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-context"
import { Loader2 } from "lucide-react"

interface AdminRouteGuardProps {
  children: React.ReactNode
}

export function AdminRouteGuard({ children }: AdminRouteGuardProps) {
  const { user, isLoading, isAdmin } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading) {
      // If not authenticated, redirect to admin login
      if (!user) {
        router.push("/admin/login")
        return
      }

      // If authenticated but not admin, redirect to home
      if (!isAdmin) {
        router.push("/")
        return
      }
    }
  }, [user, isLoading, isAdmin, router])

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-gray-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // If not authenticated or not admin, don't render children
  if (!user || !isAdmin) {
    return null
  }

  // User is authenticated and is admin, render the protected content
  return <>{children}</>
} 
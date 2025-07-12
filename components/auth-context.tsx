"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { useRouter, usePathname } from "next/navigation"

export type UserRole = "user" | "admin"

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  phone?: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (userData: { name: string; email: string; phone: string; password: string }) => Promise<void>
  logout: () => void
  isAdmin: boolean
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  // Check authentication status on mount and route changes
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check for admin user first
        const adminUser = localStorage.getItem("adminUser")
        if (adminUser) {
          const parsedUser = JSON.parse(adminUser)
          setUser(parsedUser)
          setIsLoading(false)
          return
        }

        // Check for regular user
        const regularUser = localStorage.getItem("user")
        if (regularUser) {
          const parsedUser = JSON.parse(regularUser)
          setUser(parsedUser)
          setIsLoading(false)
          return
        }

        // No user found, check if we're on a protected route
        if (pathname.startsWith("/admin")) {
          router.push("/admin/login")
        }
      } catch (error) {
        console.error("Authentication check error:", error)
        // Clear invalid data
        localStorage.removeItem("adminUser")
        localStorage.removeItem("user")
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [pathname, router])

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      // Check if this is an admin login
      if (email === "admin@witztechnologies.com" && password === "admin123") {
        const adminUser: User = {
          id: "admin-1",
          name: "Admin User",
          email: "admin@witztechnologies.com",
          role: "admin",
        }
        setUser(adminUser)
        localStorage.setItem("adminUser", JSON.stringify(adminUser))
        localStorage.removeItem("user") // Clear any regular user session
        
        // Set cookie for server-side protection
        document.cookie = `adminUser=${JSON.stringify(adminUser)}; path=/; max-age=86400; secure; samesite=strict`
        
        router.push("/admin")
        return
      }

      // Regular user login (mock implementation)
      // In a real app, this would validate against your backend
      const regularUser: User = {
        id: "user-" + Date.now(),
        name: "Regular User",
        email: email,
        role: "user",
        phone: "+254700000000"
      }
      
      setUser(regularUser)
      localStorage.setItem("user", JSON.stringify(regularUser))
      localStorage.removeItem("adminUser") // Clear any admin session
      
      // Set cookie for server-side protection
      document.cookie = `user=${JSON.stringify(regularUser)}; path=/; max-age=86400; secure; samesite=strict`
      
      router.push("/menu")
    } catch (error) {
      console.error("Login error:", error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (userData: { name: string; email: string; phone: string; password: string }) => {
    setIsLoading(true)
    try {
      // Mock registration - in a real app, this would create a user in your backend
      const newUser: User = {
        id: "user-" + Date.now(),
        name: userData.name,
        email: userData.email,
        role: "user",
        phone: userData.phone
      }
      
      setUser(newUser)
      localStorage.setItem("user", JSON.stringify(newUser))
      localStorage.removeItem("adminUser") // Clear any admin session
      router.push("/menu")
    } catch (error) {
      console.error("Registration error:", error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("adminUser")
    localStorage.removeItem("user")
    
    // Clear cookies
    document.cookie = "adminUser=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
    document.cookie = "user=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
    
    // Redirect based on current location
    if (pathname.startsWith("/admin")) {
      router.push("/admin/login")
    } else {
      router.push("/")
    }
  }

  const isAdmin = user?.role === "admin"
  const isAuthenticated = !!user

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        isLoading, 
        login, 
        register, 
        logout, 
        isAdmin, 
        isAuthenticated 
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
} 
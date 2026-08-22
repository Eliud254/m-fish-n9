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
  adminUser: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  adminLogin: (email: string, password: string) => Promise<void>
  register: (userData: { name: string; email: string; phone: string; password: string }) => Promise<void>
  logout: () => void
  adminLogout: () => void
  isAuthenticated: boolean
  isAdmin: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [adminUser, setAdminUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  // Check authentication status on mount and route changes
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check for admin user
        const admin = localStorage.getItem("adminUser")
        if (admin) {
          const parsedAdmin = JSON.parse(admin)
          setAdminUser(parsedAdmin)
        }

        // Check for regular user
        const regularUser = localStorage.getItem("user")
        if (regularUser) {
          const parsedUser = JSON.parse(regularUser)
          setUser(parsedUser)
        }

        setIsLoading(false)
      } catch (error) {
        console.error("Authentication check error:", error)
        // Clear invalid data
        localStorage.removeItem("user")
        localStorage.removeItem("adminUser")
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [pathname, router])

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    
    try {
      // User login (mock implementation)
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
      
      // Set cookie for server-side protection
      document.cookie = `user=${JSON.stringify(regularUser)}; path=/; max-age=86400; secure; samesite=strict`
      
      router.push("/menu")
    } catch (error: any) {
      console.error("Login error:", error)
      throw new Error(error.message || "Login failed. Please try again.")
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
      router.push("/menu")
    } catch (error) {
      console.error("Registration error:", error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const adminLogin = async (email: string, password: string) => {
    setIsLoading(true)
    
    try {
      // Admin login credentials (in production, this would validate against your backend)
      if (email === "admin@mfish.com" && password === "admin123") {
        const admin: User = {
          id: "admin-1",
          name: "Admin User",
          email: email,
          role: "admin",
        }
        
        setAdminUser(admin)
        localStorage.setItem("adminUser", JSON.stringify(admin))
        
        // Set cookie for server-side protection
        document.cookie = `adminUser=${JSON.stringify(admin)}; path=/; max-age=86400; secure; samesite=strict`
        
        router.push("/admin")
        return
      }
      
      throw new Error("Invalid admin credentials")
    } catch (error: any) {
      console.error("Admin login error:", error)
      throw new Error(error.message || "Invalid admin credentials")
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("user")
    
    // Clear cookies
    document.cookie = "user=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
    
    router.push("/")
  }

  const adminLogout = () => {
    setAdminUser(null)
    localStorage.removeItem("adminUser")
    
    // Clear cookies
    document.cookie = "adminUser=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
    
    router.push("/admin/login")
  }

  const isAuthenticated = !!user
  const isAdmin = !!adminUser

  return (
    <AuthContext.Provider 
      value={{ 
        user,
        adminUser,
        isLoading, 
        login, 
        adminLogin,
        register, 
        logout,
        adminLogout,
        isAuthenticated,
        isAdmin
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
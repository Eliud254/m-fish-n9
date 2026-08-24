"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { useRouter, usePathname } from "next/navigation"

const DJANGO_API = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'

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
        // Verify admin token with Django
        const adminToken = localStorage.getItem("adminToken")
        if (adminToken) {
          try {
            const res = await fetch(`${DJANGO_API}/auth/me/`, {
              headers: { Authorization: `Bearer ${adminToken}` },
            })
            if (res.ok) {
              const data = await res.json()
              const u = data.user
              const adminData: User = {
                id: String(u.id),
                name: u.name,
                email: u.email,
                role: u.role === 'ADMIN' ? 'admin' : 'user',
              }
              setAdminUser(adminData)
              localStorage.setItem("adminUser", JSON.stringify(adminData))
            } else {
              // Token expired or invalid — clear storage
              setAdminUser(null)
              localStorage.removeItem("adminToken")
              localStorage.removeItem("adminRefreshToken")
              localStorage.removeItem("adminUser")
            }
          } catch {
            // Network error checking /auth/me/ — fall back to stored adminUser if token exists
            const storedAdmin = localStorage.getItem("adminUser")
            if (storedAdmin) {
              try { setAdminUser(JSON.parse(storedAdmin)) } catch {}
            }
          }
        } else {
          // No adminToken -> clear adminUser
          setAdminUser(null)
          localStorage.removeItem("adminUser")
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
        setUser(null)
        setAdminUser(null)
        localStorage.removeItem("user")
        localStorage.removeItem("adminUser")
        localStorage.removeItem("adminToken")
        localStorage.removeItem("adminRefreshToken")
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
      // Call Django's JWT token endpoint — real password verification with hashing
      const endpoints = [
        `${DJANGO_API}/auth/token/`,
        `http://127.0.0.1:8000/api/auth/token/`,
        `http://localhost:8000/api/auth/token/`
      ]

      let response: Response | null = null
      let lastErr: any = null
      for (const ep of endpoints) {
        try {
          const res = await fetch(ep, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          })
          if (res) {
            response = res
            break
          }
        } catch (err) {
          lastErr = err
        }
      }

      if (!response) {
        throw new Error(lastErr?.message || 'Could not connect to Django API server. Ensure backend is running.')
      }

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Invalid admin credentials')
      }

      if (!data.access) {
        throw new Error('Invalid response from server')
      }

      // Store JWT tokens
      localStorage.setItem("adminToken", data.access)
      localStorage.setItem("adminRefreshToken", data.refresh)

      const admin: User = {
        id: String(data.user.id),
        name: data.user.name,
        email: data.user.email,
        role: 'admin',
      }

      setAdminUser(admin)
      localStorage.setItem("adminUser", JSON.stringify(admin))

      // Lightweight cookie so server-side middleware can read it
      document.cookie = `adminUser=${JSON.stringify({ id: admin.id, email: admin.email, role: admin.role })}; path=/; max-age=3600; samesite=strict`

      router.push("/admin")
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
    // Notify Django (best-effort; no await needed here)
    const token = localStorage.getItem("adminToken")
    if (token) {
      fetch(`${DJANGO_API}/auth/logout/`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => { /* ignore network errors on logout */ })
    }

    setAdminUser(null)
    localStorage.removeItem("adminUser")
    localStorage.removeItem("adminToken")
    localStorage.removeItem("adminRefreshToken")

    // Clear cookies
    document.cookie = "adminUser=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"

    router.push("http://localhost:3001/")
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
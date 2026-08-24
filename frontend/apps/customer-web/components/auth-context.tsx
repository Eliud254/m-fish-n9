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

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Verify customer token with Django
        const customerToken = localStorage.getItem("customerToken")
        if (customerToken) {
          try {
            const res = await fetch(`${DJANGO_API}/auth/me/`, {
              headers: { Authorization: `Bearer ${customerToken}` },
            })
            if (res.ok) {
              const data = await res.json()
              const u = data.user
              const customerData: User = {
                id: String(u.id),
                name: u.name || u.first_name || u.email?.split('@')[0] || 'Customer',
                email: u.email,
                role: 'user',
                phone: u.phone || undefined,
              }
              setUser(customerData)
              localStorage.setItem("user", JSON.stringify(customerData))
            } else {
              localStorage.removeItem("customerToken")
              localStorage.removeItem("customerRefreshToken")
              localStorage.removeItem("user")
            }
          } catch {
            const storedUser = localStorage.getItem("user")
            if (storedUser) {
              try { setUser(JSON.parse(storedUser)) } catch { }
            }
          }
        } else {
          const regularUser = localStorage.getItem("user")
          if (regularUser) {
            try { setUser(JSON.parse(regularUser)) } catch { }
          }
        }

        // Check for admin user
        const adminToken = localStorage.getItem("adminToken")
        if (adminToken) {
          const storedAdmin = localStorage.getItem("adminUser")
          if (storedAdmin) {
            try { setAdminUser(JSON.parse(storedAdmin)) } catch { }
          }
        }

        setIsLoading(false)
      } catch (error) {
        console.error("Authentication check error:", error)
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
      const endpoints = [
        `${DJANGO_API}/auth/token/`,
        `http://127.0.0.1:8000/api/auth/token/`,
        `http://localhost:8000/api/auth/token/`,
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
          if (res) { response = res; break }
        } catch (err) {
          lastErr = err
        }
      }

      if (!response) {
        throw new Error(lastErr?.message || 'Cannot connect to server. Ensure backend is running.')
      }

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Invalid credentials')
      }

      if (!data.access) {
        throw new Error('Invalid response from server')
      }

      localStorage.setItem("customerToken", data.access)
      if (data.refresh) localStorage.setItem("customerRefreshToken", data.refresh)

      const customerUser: User = {
        id: String(data.user?.id || 'user-' + Date.now()),
        name: data.user?.name || data.user?.first_name || email.split('@')[0],
        email: data.user?.email || email,
        role: 'user',
        phone: data.user?.phone || undefined,
      }

      setUser(customerUser)
      localStorage.setItem("user", JSON.stringify(customerUser))

      document.cookie = `user=${JSON.stringify({ id: customerUser.id, email: customerUser.email, role: customerUser.role })}; path=/; max-age=3600; samesite=strict`

      router.push("/menu")
    } catch (error: any) {
      console.error("Login error:", error)
      throw new Error(error.message || "Login failed. Please check your credentials.")
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (userData: { name: string; email: string; phone: string; password: string }) => {
    setIsLoading(true)
    try {
      const endpoints = [
        `${DJANGO_API}/auth/register/`,
        `http://127.0.0.1:8000/api/auth/register/`,
        `http://localhost:8000/api/auth/register/`,
      ]

      let response: Response | null = null
      let lastErr: any = null
      for (const ep of endpoints) {
        try {
          const res = await fetch(ep, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: userData.name,
              email: userData.email,
              phone: userData.phone,
              password: userData.password,
            }),
          })
          if (res) { response = res; break }
        } catch (err) {
          lastErr = err
        }
      }

      if (!response) {
        throw new Error(lastErr?.message || 'Cannot connect to server.')
      }

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Registration failed')
      }

      if (data.access) {
        localStorage.setItem("customerToken", data.access)
        if (data.refresh) localStorage.setItem("customerRefreshToken", data.refresh)
      }

      const newUser: User = {
        id: String(data.user?.id || 'user-' + Date.now()),
        name: data.user?.name || userData.name,
        email: data.user?.email || userData.email,
        role: 'user',
        phone: userData.phone,
      }

      setUser(newUser)
      localStorage.setItem("user", JSON.stringify(newUser))
      router.push("/menu")
    } catch (error: any) {
      console.error("Registration error:", error)
      throw new Error(error.message || "Registration failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const adminLogin = async (email: string, password: string) => {
    setIsLoading(true)

    try {
      const endpoints = [
        `${DJANGO_API}/auth/token/`,
        `http://127.0.0.1:8000/api/auth/token/`,
        `http://localhost:8000/api/auth/token/`,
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
          if (res) { response = res; break }
        } catch (err) {
          lastErr = err
        }
      }

      if (!response) {
        throw new Error(lastErr?.message || 'Could not connect to API server.')
      }

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Invalid admin credentials')
      }

      if (!data.access) {
        throw new Error('Invalid response from server')
      }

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
    localStorage.removeItem("customerToken")
    localStorage.removeItem("customerRefreshToken")
    localStorage.removeItem("mfish-user")

    document.cookie = "user=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"

    window.location.href = "/"
  }

  const adminLogout = () => {
    setAdminUser(null)
    localStorage.removeItem("adminUser")
    localStorage.removeItem("adminToken")
    localStorage.removeItem("adminRefreshToken")

    document.cookie = "adminUser=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"

    window.location.href = "/"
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
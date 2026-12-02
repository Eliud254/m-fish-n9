"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { useRouter, usePathname } from "next/navigation"

const DJANGO_API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"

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
  isAuthReady: boolean
  login: (email: string, password: string, redirectTo?: string) => Promise<void>
  adminLogin: (email: string, password: string) => Promise<void>
  register: (userData: { name: string; email: string; phone: string; password: string }, redirectTo?: string) => Promise<void>
  logout: () => void
  adminLogout: () => void
  isAuthenticated: boolean
  isAdmin: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [adminUser, setAdminUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isAuthReady, setIsAuthReady] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const customerToken = localStorage.getItem("customerToken")
        if (customerToken) {
          try {
            const controller = new AbortController()
            const timer = setTimeout(() => controller.abort(), 3000)
            const res = await fetch(`${DJANGO_API}/auth/me/`, {
              headers: { Authorization: `Bearer ${customerToken}` },
              signal: controller.signal,
            })
            clearTimeout(timer)

            if (res.ok) {
              const data = await res.json()
              const u = data.user
              const customerData: User = {
                id: String(u.id),
                name: u.name || u.first_name || u.email?.split("@")[0] || "Customer",
                email: u.email,
                role: "user",
                phone: u.phone || undefined,
              }
              setUser(customerData)
              localStorage.setItem("user", JSON.stringify(customerData))
            } else if (res.status === 401) {
              localStorage.removeItem("customerToken")
              localStorage.removeItem("customerRefreshToken")
              localStorage.removeItem("user")
              setUser(null)
            }
          } catch {
            const storedUser = localStorage.getItem("user")
            if (storedUser) {
              try {
                setUser(JSON.parse(storedUser))
              } catch {
                // ignore
              }
            }
          }
        } else {
          const regularUser = localStorage.getItem("user")
          if (regularUser) {
            try {
              setUser(JSON.parse(regularUser))
            } catch {
              // ignore
            }
          } else {
            setUser(null)
          }
        }

        const adminToken = localStorage.getItem("adminToken")
        if (adminToken) {
          const storedAdmin = localStorage.getItem("adminUser")
          if (storedAdmin) {
            try {
              setAdminUser(JSON.parse(storedAdmin))
            } catch {
              // ignore
            }
          }
        } else {
          setAdminUser(null)
        }
      } catch (error) {
        console.error("Authentication check error:", error)
      } finally {
        setIsAuthReady(true)
      }
    }

    checkAuth()

    const handleSync = () => checkAuth()
    window.addEventListener("mfish-auth-change", handleSync)
    window.addEventListener("storage", handleSync)
    return () => {
      window.removeEventListener("mfish-auth-change", handleSync)
      window.removeEventListener("storage", handleSync)
    }
  }, [pathname, router])

  const postToDjango = async (endpoint: string, payload: Record<string, string>) => {
    const endpoints = Array.from(
      new Set([
        `${DJANGO_API}${endpoint}`,
        `http://127.0.0.1:8000/api${endpoint}`,
        `http://localhost:8000/api${endpoint}`,
      ])
    )

    let response: Response | null = null
    let lastErr: any = null
    for (const ep of endpoints) {
      try {
        const res = await fetch(ep, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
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
      throw new Error(lastErr?.message || "Cannot connect to server. Please ensure the backend is running on port 8000.")
    }
    return response
  }

  const login = async (email: string, password: string, redirectTo = "/menu") => {
    setIsLoading(true)

    try {
      const response = await postToDjango("/auth/token/", { email: email.trim(), password })
      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.error || data.detail || "Invalid credentials")
      }

      if (!data.access) {
        throw new Error("Invalid response from server")
      }

      const apiRole = String(data.user?.role || "CUSTOMER").toUpperCase()
      const displayName = data.user?.name || data.user?.first_name || email.split("@")[0]
      const userEmail = data.user?.email || email.trim()
      const initials = displayName.trim().split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2) || "U"

      if (apiRole === "ADMIN" || apiRole === "SUPER_ADMIN") {
        localStorage.setItem("adminToken", data.access)
        if (data.refresh) localStorage.setItem("adminRefreshToken", data.refresh)
        const admin: User = {
          id: String(data.user?.id || "admin-" + Date.now()),
          name: displayName,
          email: userEmail,
          role: "admin",
        }
        setAdminUser(admin)
        localStorage.setItem("adminUser", JSON.stringify(admin))
        localStorage.setItem("mfish-user", JSON.stringify({ name: displayName, email: userEmail, avatar: initials, role: "admin" }))
        document.cookie = `adminUser=${JSON.stringify({ id: admin.id, email: admin.email, role: "admin" })}; path=/; max-age=3600; samesite=strict`
        window.dispatchEvent(new Event("mfish-auth-change"))
        router.push("/admin")
        return
      }

      if (apiRole === "KITCHEN_STAFF" || apiRole === "RIDER") {
        localStorage.setItem("staffToken", data.access)
        const staffRoute = apiRole === "KITCHEN_STAFF" ? "/kitchen" : "/rider"
        const mappedRole = apiRole === "KITCHEN_STAFF" ? "kitchen" : "rider"
        localStorage.setItem("mfish-user", JSON.stringify({ name: displayName, email: userEmail, avatar: initials, role: mappedRole }))
        window.dispatchEvent(new Event("mfish-auth-change"))
        router.push(staffRoute)
        return
      }

      localStorage.setItem("customerToken", data.access)
      if (data.refresh) localStorage.setItem("customerRefreshToken", data.refresh)

      const customerUser: User = {
        id: String(data.user?.id || "user-" + Date.now()),
        name: displayName,
        email: userEmail,
        role: "user",
        phone: data.user?.phone || undefined,
      }

      setUser(customerUser)
      localStorage.setItem("user", JSON.stringify(customerUser))
      localStorage.setItem("mfish-user", JSON.stringify({
        name: customerUser.name,
        email: customerUser.email,
        avatar: initials,
        role: "customer",
      }))
      window.dispatchEvent(new Event("mfish-auth-change"))

      document.cookie = `user=${JSON.stringify({ id: customerUser.id, email: customerUser.email, role: customerUser.role })}; path=/; max-age=3600; samesite=strict`

      router.push(redirectTo.startsWith("/") ? redirectTo : "/menu")
    } catch (error: any) {
      console.error("Login error:", error)
      throw new Error(error.message || "Login failed. Please check your credentials.")
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (userData: { name: string; email: string; phone: string; password: string }, redirectTo = "/menu") => {
    setIsLoading(true)
    try {
      const response = await postToDjango("/auth/register/", {
        name: userData.name.trim(),
        email: userData.email.trim(),
        phone: userData.phone.trim(),
        password: userData.password,
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.error || data.detail || "Registration failed")
      }

      if (data.access) {
        localStorage.setItem("customerToken", data.access)
        if (data.refresh) localStorage.setItem("customerRefreshToken", data.refresh)
      }

      const newUser: User = {
        id: String(data.user?.id || "user-" + Date.now()),
        name: data.user?.name || userData.name.trim(),
        email: data.user?.email || userData.email.trim(),
        role: "user",
        phone: userData.phone.trim(),
      }

      const initials = newUser.name.trim().split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2) || "U"
      setUser(newUser)
      localStorage.setItem("user", JSON.stringify(newUser))
      localStorage.setItem("mfish-user", JSON.stringify({
        name: newUser.name,
        email: newUser.email,
        avatar: initials,
        role: "customer",
      }))
      document.cookie = `user=${JSON.stringify({ id: newUser.id, email: newUser.email, role: "user" })}; path=/; max-age=3600; samesite=strict`
      window.dispatchEvent(new Event("mfish-auth-change"))
      router.push(redirectTo.startsWith("/") ? redirectTo : "/menu")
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
      const response = await postToDjango("/auth/token/", { email: email.trim(), password })
      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.error || "Invalid admin credentials")
      }

      if (!data.access) {
        throw new Error("Invalid response from server")
      }

      localStorage.setItem("adminToken", data.access)
      if (data.refresh) localStorage.setItem("adminRefreshToken", data.refresh)

      const admin: User = {
        id: String(data.user.id),
        name: data.user.name,
        email: data.user.email,
        role: "admin",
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
    localStorage.removeItem("staffToken")

    document.cookie = "user=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
    window.dispatchEvent(new Event("mfish-auth-change"))

    window.location.href = "/"
  }

  const adminLogout = () => {
    setAdminUser(null)
    localStorage.removeItem("adminUser")
    localStorage.removeItem("adminToken")
    localStorage.removeItem("adminRefreshToken")
    localStorage.removeItem("mfish-user")

    document.cookie = "adminUser=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
    window.dispatchEvent(new Event("mfish-auth-change"))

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
        isAuthReady,
        login,
        adminLogin,
        register,
        logout,
        adminLogout,
        isAuthenticated,
        isAdmin,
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

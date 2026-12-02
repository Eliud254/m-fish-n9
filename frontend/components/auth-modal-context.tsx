"use client"

import React, { createContext, useContext, useState, useEffect } from "react"
import { X, CheckCircle, Loader2, AlertCircle } from "lucide-react"
import Image from "next/image"

type AuthView = "signin" | "signup"
export type SelectedRole = "customer" | "admin" | "kitchen" | "rider"

interface UserProfile {
  name: string
  email: string
  avatar: string
  role: SelectedRole
}

interface AuthModalContextType {
  openModal: (view?: AuthView, initialRole?: SelectedRole) => void
  closeModal: () => void
  isAuthenticated: boolean
  user: UserProfile | null
  login: (user: UserProfile) => void
  logout: () => void
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"

const AuthModalContext = createContext<AuthModalContextType | undefined>(undefined)

export function useAuthModal() {
  const context = useContext(AuthModalContext)
  if (!context) throw new Error("useAuthModal must be used within an AuthModalProvider")
  return context
}

export function AuthModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const [view, setView] = useState<AuthView>("signin")
  const [user, setUser] = useState<UserProfile | null>(null)

  useEffect(() => {
    const syncUser = () => {
      const saved = localStorage.getItem("mfish-user") || localStorage.getItem("user")
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          if (parsed?.name && parsed?.email) {
            setUser({
              name: parsed.name,
              email: parsed.email,
              avatar: parsed.avatar || parsed.name.slice(0, 2).toUpperCase(),
              role:
                parsed.role === "admin" || parsed.role === "kitchen" || parsed.role === "rider"
                  ? parsed.role
                  : "customer",
            })
            return
          }
        } catch {
          // ignore invalid json
        }
      }
      setUser(null)
    }

    syncUser()
    window.addEventListener("mfish-auth-change", syncUser)
    window.addEventListener("storage", syncUser)
    return () => {
      window.removeEventListener("mfish-auth-change", syncUser)
      window.removeEventListener("storage", syncUser)
    }
  }, [])

  const login = (profile: UserProfile) => {
    setUser(profile)
    localStorage.setItem("mfish-user", JSON.stringify(profile))
    window.dispatchEvent(new Event("mfish-auth-change"))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("mfish-user")
    localStorage.removeItem("user")
    localStorage.removeItem("adminUser")
    localStorage.removeItem("adminToken")
    localStorage.removeItem("adminRefreshToken")
    localStorage.removeItem("customerToken")
    localStorage.removeItem("customerRefreshToken")
    localStorage.removeItem("staffToken")
    document.cookie = "user=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
    document.cookie = "adminUser=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
    window.dispatchEvent(new Event("mfish-auth-change"))
    window.location.href = "/"
  }

  const openModal = (initialView: AuthView = "signin") => {
    setView(initialView)
    setIsOpen(true)
  }

  const closeModal = () => setIsOpen(false)

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "auto"
    return () => {
      document.body.style.overflow = "auto"
    }
  }, [isOpen])

  const handleLogin = (profile: UserProfile) => {
    login(profile)
    setTimeout(() => {
      closeModal()
      if (profile.role === "admin") {
        window.location.href = "/admin"
      } else if (profile.role === "kitchen") {
        window.location.href = "/kitchen"
      } else if (profile.role === "rider") {
        window.location.href = "/rider"
      } else {
        window.location.href = "/menu"
      }
    }, 750)
  }

  return (
    <AuthModalContext.Provider value={{ openModal, closeModal, isAuthenticated: !!user, user, login, logout }}>
      {children}
      {isOpen && (
        <AuthModal
          view={view}
          setView={setView}
          onClose={closeModal}
          onLogin={handleLogin}
        />
      )}
    </AuthModalContext.Provider>
  )
}

function AuthModal({
  view,
  setView,
  onClose,
  onLogin,
}: {
  view: AuthView
  setView: (v: AuthView) => void
  onClose: () => void
  onLogin: (u: UserProfile) => void
}) {
  const [success, setSuccess] = useState(false)
  const [successName, setSuccessName] = useState("")
  const [routedRole, setRoutedRole] = useState<SelectedRole>("customer")

  const handleSuccess = (name: string, email: string, role: SelectedRole) => {
    const initials =
      name
        .trim()
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2) || "U"
    setSuccessName(name.split(" ")[0])
    setRoutedRole(role)
    setSuccess(true)
    onLogin({ name, email, avatar: initials, role })
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-sm"
        onClick={!success ? onClose : undefined}
      />

      <div
        className="relative w-full max-w-[440px] bg-white rounded-2xl shadow-xl border border-stone-200 overflow-hidden"
        style={{ maxHeight: "92vh" }}
      >
        {!success && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-800 hover:bg-stone-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <div className="p-7 sm:p-8 overflow-y-auto" style={{ maxHeight: "92vh" }}>
          {success ? (
            <SuccessScreen name={successName} role={routedRole} />
          ) : (
            <>
              <div className="mb-6">
                <div className="relative w-[132px] h-[40px] mb-5">
                  <Image src="/logo2.png" alt="M-Fish" fill className="object-contain object-left" />
                </div>
                <h2 className="text-2xl font-bold text-gray-950 tracking-tight">
                  {view === "signin" ? "Sign in" : "Create your account"}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {view === "signin"
                    ? "Enter your details to continue to your order."
                    : "Save your address and check out faster next time."}
                </p>
              </div>

              {view === "signin" ? (
                <SignInForm onSuccess={handleSuccess} />
              ) : (
                <SignUpForm onSuccess={handleSuccess} />
              )}

              <div className="mt-6 pt-5 border-t border-stone-100 text-center text-sm text-gray-600">
                {view === "signin" ? (
                  <>
                    New to M-Fish?{" "}
                    <button
                      type="button"
                      onClick={() => setView("signup")}
                      className="font-semibold text-[#EA3E28] hover:underline"
                    >
                      Create an account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => setView("signin")}
                      className="font-semibold text-[#EA3E28] hover:underline"
                    >
                      Sign in
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function SuccessScreen({ name, role }: { name: string; role: SelectedRole }) {
  const destinationLabel =
    role === "admin"
      ? "Dashboard"
      : role === "kitchen"
        ? "Kitchen Portal"
        : role === "rider"
          ? "Rider Portal"
          : "Menu"

  return (
    <div className="py-10 text-center flex flex-col items-center gap-3">
      <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
        <CheckCircle className="w-6 h-6 text-[#EA3E28]" strokeWidth={2} />
      </div>
      <div>
        <h3 className="text-xl font-bold text-gray-950">Welcome back, {name}</h3>
        <p className="text-gray-500 text-sm mt-1">
          Redirecting to {destinationLabel}...
        </p>
      </div>
      <Loader2 className="w-4 h-4 text-[#EA3E28] animate-spin mt-1" />
    </div>
  )
}

async function postAuth(endpoint: string, body: Record<string, string>) {
  const urls = Array.from(
    new Set([
      `${API_BASE_URL}${endpoint}`,
      `http://127.0.0.1:8000/api${endpoint}`,
      `http://localhost:8000/api${endpoint}`,
    ])
  )
  for (const u of urls) {
    try {
      const res = await fetch(u, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      return res
    } catch {
      // try next URL
    }
  }
  return null
}

function SignInForm({
  onSuccess,
}: {
  onSuccess: (name: string, email: string, role: SelectedRole) => void
}) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const response = await postAuth("/auth/token/", { email: email.trim(), password })
      if (!response) {
        throw new Error("Unable to reach server. Please try again in a moment.")
      }

      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data.access) {
        throw new Error(data.error || data.detail || "Incorrect email or password.")
      }

      const apiRole = String(data.user?.role || "CUSTOMER").toUpperCase()
      const displayName =
        data.user?.name ||
        email
          .split("@")[0]
          .replace(/[._]/g, " ")
          .replace(/\b\w/g, (l) => l.toUpperCase())
      const userEmail = data.user?.email || email.trim()

      let routedRole: SelectedRole = "customer"

      if (apiRole === "ADMIN" || apiRole === "SUPER_ADMIN") {
        routedRole = "admin"
        localStorage.setItem("adminToken", data.access)
        if (data.refresh) localStorage.setItem("adminRefreshToken", data.refresh)
        const adminObj = {
          id: String(data.user?.id || "admin-" + Date.now()),
          name: displayName,
          email: userEmail,
          role: "admin",
        }
        localStorage.setItem("adminUser", JSON.stringify(adminObj))
        document.cookie = `adminUser=${JSON.stringify({ id: adminObj.id, email: adminObj.email, role: "admin" })}; path=/; max-age=3600; samesite=strict`
      } else if (apiRole === "KITCHEN_STAFF") {
        routedRole = "kitchen"
        localStorage.setItem("staffToken", data.access)
      } else if (apiRole === "RIDER") {
        routedRole = "rider"
        localStorage.setItem("staffToken", data.access)
      } else {
        routedRole = "customer"
        localStorage.setItem("customerToken", data.access)
        if (data.refresh) localStorage.setItem("customerRefreshToken", data.refresh)
        const customerObj = {
          id: String(data.user?.id || "user-" + Date.now()),
          name: displayName,
          email: userEmail,
          role: "user",
          phone: data.user?.phone || undefined,
        }
        localStorage.setItem("user", JSON.stringify(customerObj))
        document.cookie = `user=${JSON.stringify({ id: customerObj.id, email: customerObj.email, role: "user" })}; path=/; max-age=3600; samesite=strict`
      }

      onSuccess(displayName, userEmail, routedRole)
    } catch (err: any) {
      setError(err?.message || "Incorrect email or password.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="text-sm text-red-700 bg-red-50 px-3.5 py-2.5 rounded-lg border border-red-200 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-[#EA3E28] shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label htmlFor="modal-email" className="block text-sm font-medium text-gray-800 mb-1.5">
          Email
        </label>
        <input
          id="modal-email"
          type="text"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-sm text-gray-950 placeholder:text-gray-400 outline-none transition-colors focus:border-gray-900"
        />
      </div>

      <div>
        <label htmlFor="modal-password" className="block text-sm font-medium text-gray-800 mb-1.5">
          Password
        </label>
        <div className="relative">
          <input
            id="modal-password"
            type={showPwd ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full h-11 px-3.5 pr-16 rounded-lg border border-gray-300 bg-white text-sm text-gray-950 placeholder:text-gray-400 outline-none transition-colors focus:border-gray-900"
          />
          <button
            type="button"
            onClick={() => setShowPwd((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500 hover:text-gray-900"
          >
            {showPwd ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full h-11 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors mt-2"
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>{loading ? "Signing in..." : "Sign in"}</span>
      </button>
    </form>
  )
}

function SignUpForm({
  onSuccess,
}: {
  onSuccess: (name: string, email: string, role: SelectedRole) => void
}) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (password.length < 6) {
      setError("Password must be at least 6 characters.")
      return
    }

    setLoading(true)

    try {
      const response = await postAuth("/auth/register/", {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      })
      if (!response) {
        throw new Error("Unable to reach server. Please try again in a moment.")
      }

      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(data.error || data.detail || "Could not create account.")
      }

      if (data.access) {
        localStorage.setItem("customerToken", data.access)
        if (data.refresh) localStorage.setItem("customerRefreshToken", data.refresh)
      }
      const customerObj = {
        id: String(data.user?.id || "user-" + Date.now()),
        name: data.user?.name || name.trim(),
        email: data.user?.email || email.trim(),
        role: "user",
        phone: phone.trim(),
      }
      localStorage.setItem("user", JSON.stringify(customerObj))
      document.cookie = `user=${JSON.stringify({ id: customerObj.id, email: customerObj.email, role: "user" })}; path=/; max-age=3600; samesite=strict`

      onSuccess(customerObj.name, customerObj.email, "customer")
    } catch (err: any) {
      setError(err?.message || "Could not create account.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      {error && (
        <div className="text-sm text-red-700 bg-red-50 px-3.5 py-2.5 rounded-lg border border-red-200 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-[#EA3E28] shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label htmlFor="modal-name" className="block text-sm font-medium text-gray-800 mb-1.5">
          Full name
        </label>
        <input
          id="modal-name"
          type="text"
          autoComplete="name"
          placeholder="Jane Doe"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-sm text-gray-950 placeholder:text-gray-400 outline-none transition-colors focus:border-gray-900"
        />
      </div>

      <div>
        <label htmlFor="modal-signup-email" className="block text-sm font-medium text-gray-800 mb-1.5">
          Email
        </label>
        <input
          id="modal-signup-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-sm text-gray-950 placeholder:text-gray-400 outline-none transition-colors focus:border-gray-900"
        />
      </div>

      <div>
        <label htmlFor="modal-phone" className="block text-sm font-medium text-gray-800 mb-1.5">
          Phone number
        </label>
        <input
          id="modal-phone"
          type="tel"
          autoComplete="tel"
          placeholder="For delivery updates"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
          className="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-sm text-gray-950 placeholder:text-gray-400 outline-none transition-colors focus:border-gray-900"
        />
      </div>

      <div>
        <label htmlFor="modal-signup-password" className="block text-sm font-medium text-gray-800 mb-1.5">
          Password
        </label>
        <div className="relative">
          <input
            id="modal-signup-password"
            type={showPwd ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Minimum 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full h-11 px-3.5 pr-16 rounded-lg border border-gray-300 bg-white text-sm text-gray-950 placeholder:text-gray-400 outline-none transition-colors focus:border-gray-900"
          />
          <button
            type="button"
            onClick={() => setShowPwd((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500 hover:text-gray-900"
          >
            {showPwd ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full h-11 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors mt-2"
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>{loading ? "Creating account..." : "Create account"}</span>
      </button>
    </form>
  )
}

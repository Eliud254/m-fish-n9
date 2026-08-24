"use client"

import React, { createContext, useContext, useState, useEffect } from "react"
import { X, ArrowRight, CheckCircle, Eye, EyeOff, User, Lock, Mail, Shield, UtensilsCrossed, Bike, ShoppingBag, Fish } from "lucide-react"
import Image from "next/image"

type AuthView = "signin" | "signup"
export type SelectedRole = "customer" | "admin" | "kitchen" | "rider"

interface UserProfile {
  name: string
  email: string
  avatar: string // initials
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

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

const AuthModalContext = createContext<AuthModalContextType | undefined>(undefined)

export function useAuthModal() {
  const context = useContext(AuthModalContext)
  if (!context) throw new Error("useAuthModal must be used within an AuthModalProvider")
  return context
}

// ─── Provider ───────────────────────────────────────────────────────────────
export function AuthModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const [view, setView] = useState<AuthView>("signin")
  const [selectedRole, setSelectedRole] = useState<SelectedRole>("customer")
  const [user, setUser] = useState<UserProfile | null>(null)

  // Persist session in localStorage
  useEffect(() => {
    const saved = localStorage.getItem("mfish-user")
    if (saved) {
      try { setUser(JSON.parse(saved)) } catch { }
    }
  }, [])

  const login = (profile: UserProfile) => {
    setUser(profile)
    localStorage.setItem("mfish-user", JSON.stringify(profile))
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
    window.location.href = "/"
  }

  const openModal = (initialView: AuthView = "signin", role: SelectedRole = "customer") => {
    setView(initialView)
    setSelectedRole(role)
    setIsOpen(true)
  }

  const closeModal = () => setIsOpen(false)

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "auto"
    return () => { document.body.style.overflow = "auto" }
  }, [isOpen])

  const handleLogin = (profile: UserProfile) => {
    login(profile)
    setTimeout(() => {
      closeModal()
      if (profile.role === 'admin') {
        window.location.href = "http://localhost:3000/admin"
      } else if (profile.role === 'kitchen') {
        window.location.href = "http://localhost:3002"
      } else if (profile.role === 'rider') {
        window.location.href = "http://localhost:3003"
      } else {
        window.location.href = "/menu"
      }
    }, 1200)
  }

  return (
    <AuthModalContext.Provider value={{ openModal, closeModal, isAuthenticated: !!user, user, login, logout }}>
      {children}
      {isOpen && (
        <AuthModal
          view={view}
          setView={setView}
          selectedRole={selectedRole}
          setSelectedRole={setSelectedRole}
          onClose={closeModal}
          onLogin={handleLogin}
        />
      )}
    </AuthModalContext.Provider>
  )
}

// ─── Modal Shell ─────────────────────────────────────────────────────────────
function AuthModal({
  view, setView, selectedRole, setSelectedRole, onClose, onLogin,
}: {
  view: AuthView
  setView: (v: AuthView) => void
  selectedRole: SelectedRole
  setSelectedRole: (r: SelectedRole) => void
  onClose: () => void
  onLogin: (u: UserProfile) => void
}) {
  const [success, setSuccess] = useState(false)
  const [successName, setSuccessName] = useState("")

  const handleSuccess = (name: string, email: string, role: SelectedRole) => {
    const initials = name.trim().split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    setSuccessName(name.split(" ")[0])
    setSuccess(true)
    onLogin({ name, email, avatar: initials, role })
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-6">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        style={{ animation: "fadeIn 0.2s ease" }}
        onClick={!success ? onClose : undefined}
      />

      {/* Modal */}
      <div
        className="relative w-full max-w-[920px] bg-white rounded-3xl shadow-2xl flex overflow-hidden border border-gray-100"
        style={{ maxHeight: "94vh", animation: "slideUp 0.3s cubic-bezier(.16,1,.3,1)" }}
      >
        {/* Left Panel */}
        <div className="hidden md:flex relative w-[42%] shrink-0 flex-col bg-gray-950">
          <Image
            src="/fish_platter.jpg"
            alt="m-FISH dishes"
            fill
            className="object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/20" />

          <div className="relative z-10 p-8 mt-auto">
            <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-red-900/50">
              <Fish className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-3xl font-black text-white mb-2 leading-tight">
              m-FISH Portal
            </h3>
            <p className="text-white/80 text-sm leading-relaxed">
              Unified access for Customers, Operations Admin, Kitchen Staff, and Delivery Riders.
            </p>
          </div>
        </div>

        {/* Right Panel */}
        <div className="flex-1 flex flex-col overflow-y-auto">
          {!success && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-30 w-9 h-9 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {success ? (
            <SuccessScreen name={successName} role={selectedRole} />
          ) : (
            <div className="flex flex-col flex-1 p-6 sm:p-9">
              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-9 h-9 bg-red-600 rounded-xl flex items-center justify-center text-white font-black shadow-md">
                  <Fish className="w-5 h-5 text-white" />
                </div>
                <span className="font-black text-gray-900 text-xl tracking-tight">m-FISH Account Portal</span>
              </div>

              {/* Role Selection Tabs */}
              <div className="mb-5">
                <label className="block text-[11px] font-black text-gray-500 uppercase tracking-wider mb-2">Select Your Role</label>
                <div className="grid grid-cols-4 gap-1.5 bg-gray-100 p-1.5 rounded-2xl">
                  <RoleTab id="customer" label="Customer" icon={ShoppingBag} active={selectedRole === "customer"} onClick={() => setSelectedRole("customer")} />
                  <RoleTab id="admin" label="Admin" icon={Shield} active={selectedRole === "admin"} onClick={() => setSelectedRole("admin")} />
                  <RoleTab id="kitchen" label="Kitchen" icon={UtensilsCrossed} active={selectedRole === "kitchen"} onClick={() => setSelectedRole("kitchen")} />
                  <RoleTab id="rider" label="Rider" icon={Bike} active={selectedRole === "rider"} onClick={() => setSelectedRole("rider")} />
                </div>
              </div>

              {/* Auth Mode Toggle Pill */}
              <div className="relative flex bg-gray-100 rounded-2xl p-1 mb-5">
                <div
                  className="absolute inset-y-1 rounded-xl bg-white shadow-sm transition-all duration-300"
                  style={{ left: view === "signin" ? "4px" : "50%", right: view === "signin" ? "50%" : "4px" }}
                />
                {(["signin", "signup"] as AuthView[]).map(v => (
                  <button
                    key={v}
                    onClick={() => setView(v)}
                    className={`relative flex-1 py-2 text-xs font-black rounded-xl transition-colors z-10 ${view === v ? "text-gray-900" : "text-gray-400 hover:text-gray-600"}`}
                  >
                    {v === "signin" ? "Sign In" : "Sign Up"}
                  </button>
                ))}
              </div>

              {view === "signin"
                ? <SignInForm selectedRole={selectedRole} onSuccess={handleSuccess} />
                : <SignUpForm selectedRole={selectedRole} onSuccess={handleSuccess} />
              }
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(24px) scale(.97) } to { opacity: 1; transform: none } }
        @keyframes checkPop { 0%{transform:scale(0) rotate(-20deg)} 70%{transform:scale(1.15) rotate(3deg)} 100%{transform:scale(1) rotate(0)} }
      `}</style>
    </div>
  )
}

function RoleTab({ id, label, icon: Icon, active, onClick }: { id: SelectedRole; label: string; icon: any; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-all font-bold text-[11px] ${active
          ? "bg-red-600 text-white shadow-md shadow-red-900/20"
          : "text-gray-600 hover:bg-gray-200/60"
        }`}
    >
      <Icon className="w-4 h-4 mb-0.5" />
      <span>{label}</span>
    </button>
  )
}

function SuccessScreen({ name, role }: { name: string; role: SelectedRole }) {
  const roleNames = { customer: "Customer Storefront", admin: "Admin Dashboard", kitchen: "Kitchen Portal", rider: "Rider PWA" }
  return (
    <div className="flex flex-col items-center justify-center flex-1 p-10 text-center gap-4">
      <div
        className="w-20 h-20 rounded-full bg-red-50 border-4 border-red-100 flex items-center justify-center"
        style={{ animation: "checkPop 0.5s cubic-bezier(.16,1,.3,1) forwards" }}
      >
        <CheckCircle className="w-10 h-10 text-red-600" strokeWidth={2} />
      </div>
      <div>
        <h3 className="text-2xl font-black text-gray-900 mb-1">Welcome, {name}!</h3>
        <p className="text-gray-500 text-sm">Redirecting to <span className="font-bold text-red-600">{roleNames[role]}</span>...</p>
      </div>
      <div className="w-6 h-6 border-2 border-red-600 border-t-transparent rounded-full animate-spin mt-2" />
    </div>
  )
}

function SignInForm({ selectedRole, onSuccess }: { selectedRole: SelectedRole; onSuccess: (name: string, email: string, role: SelectedRole) => void }) {
  const defaults = {
    customer: { email: "customer@mfish.com", pass: "customer123" },
    admin: { email: "admin@mfish.com", pass: "admin123" },
    kitchen: { email: "kitchen@mfish.com", pass: "kitchen123" },
    rider: { email: "rider@mfish.com", pass: "rider123" },
  }

  const [email, setEmail] = useState(defaults[selectedRole].email)
  const [password, setPassword] = useState(defaults[selectedRole].pass)
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    setEmail(defaults[selectedRole].email)
    setPassword(defaults[selectedRole].pass)
  }, [selectedRole])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      if (selectedRole === 'admin' || selectedRole === 'kitchen' || selectedRole === 'rider') {
        const endpoint = selectedRole === 'admin' ? '/auth/token/' : '/auth/staff-token/'
        const urls = [
          `http://127.0.0.1:8000/api${endpoint}`,
          `${API_BASE_URL}${endpoint}`,
          `http://localhost:8000/api${endpoint}`
        ]

        let response: Response | null = null
        for (const u of urls) {
          try {
            const res = await fetch(u, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email, password }),
            })
            if (res) { response = res; break }
          } catch {
            // continue
          }
        }

        if (response && response.ok) {
          const data = await response.json()
          if (data.access) {
            localStorage.setItem(selectedRole === 'admin' ? "adminToken" : "staffToken", data.access)
            const displayName = data.user?.name || (selectedRole === 'admin' ? 'System Admin' : selectedRole === 'kitchen' ? 'Kitchen Staff' : 'Rider User')
            onSuccess(displayName, email, selectedRole)
            return
          }
        }

        // Demo fallback if credentials match defaults
        if (defaults[selectedRole] && email.toLowerCase() === defaults[selectedRole].email.toLowerCase() && password === defaults[selectedRole].pass) {
          const defaultNames = { admin: 'System Admin', kitchen: 'Chef Maina', rider: 'Otieno Rider', customer: 'Jane Wanjiku' }
          onSuccess(defaultNames[selectedRole], email, selectedRole)
          return
        }

        throw new Error(`Invalid credentials for ${selectedRole}`)
      } else {
        const name = email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, l => l.toUpperCase())
        onSuccess(name, email, "customer")
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed. Please check credentials.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <div className="bg-red-50/70 border border-red-100 rounded-xl p-2.5 text-xs text-red-800 flex items-center justify-between">
        <span>Demo Credentials loaded for <strong className="capitalize">{selectedRole}</strong></span>
        <button
          type="button"
          onClick={() => { setEmail(defaults[selectedRole].email); setPassword(defaults[selectedRole].pass) }}
          className="font-bold text-red-600 hover:underline"
        >
          Reset Demo
        </button>
      </div>

      <AuthInput icon={<Mail className="w-4 h-4" />} label="Email Address" type="email" value={email} onChange={setEmail} />
      <AuthInput
        icon={<Lock className="w-4 h-4" />}
        label="Password"
        type={showPwd ? "text" : "password"}
        value={password}
        onChange={setPassword}
        rightEl={
          <button type="button" onClick={() => setShowPwd(v => !v)} className="text-gray-400 hover:text-gray-600">
            {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        }
      />

      {error && <p className="text-xs font-semibold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full h-11 rounded-xl text-white font-black text-sm flex items-center justify-center gap-2 transition-all hover:bg-red-700 shadow-md shadow-red-900/20 disabled:opacity-70 mt-2"
        style={{ background: "#EA3E28" }}
      >
        {loading ? "Authenticating..." : <>Sign In as {selectedRole.toUpperCase()} <ArrowRight className="w-4 h-4" /></>}
      </button>
    </form>
  )
}

function SignUpForm({ selectedRole, onSuccess }: { selectedRole: SelectedRole; onSuccess: (name: string, email: string, role: SelectedRole) => void }) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSuccess(name || "New User", email || "user@example.com", selectedRole)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <AuthInput label="Full Name" icon={<User className="w-4 h-4" />} type="text" placeholder="Jane Doe" value={name} onChange={setName} />
      <AuthInput label="Email Address" icon={<Mail className="w-4 h-4" />} type="email" placeholder="you@example.com" value={email} onChange={setEmail} />
      <AuthInput label="Password" icon={<Lock className="w-4 h-4" />} type="password" placeholder="••••••••" value={password} onChange={setPassword} />
      <button
        type="submit"
        className="w-full h-11 rounded-xl text-white font-black text-sm flex items-center justify-center gap-2 shadow-md mt-2"
        style={{ background: "#EA3E28" }}
      >
        Create Account <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  )
}

function AuthInput({ label, icon, type, placeholder, value, onChange, rightEl }: any) {
  return (
    <div>
      <label className="block text-[10px] font-black text-gray-500 uppercase tracking-wider mb-1">{label}</label>
      <div className="relative flex items-center">
        {icon && <span className="absolute left-3 text-gray-400">{icon}</span>}
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={e => onChange?.(e.target.value)}
          className={`w-full h-10 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold text-gray-900 outline-none transition-all focus:bg-white focus:border-red-600 ${icon ? "pl-9 pr-3" : "px-3"} ${rightEl ? "pr-10" : ""}`}
        />
        {rightEl && <span className="absolute right-3">{rightEl}</span>}
      </div>
    </div>
  )
}

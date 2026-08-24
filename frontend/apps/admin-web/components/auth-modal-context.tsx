"use client"

import React, { createContext, useContext, useState, useEffect } from "react"
import { X, ArrowRight, CheckCircle, Eye, EyeOff, User, Lock, Mail } from "lucide-react"
import Image from "next/image"

type AuthView = "signin" | "signup"

interface UserProfile {
  name: string
  email: string
  avatar: string // initials
}

interface AuthModalContextType {
  openModal: (view?: AuthView) => void
  closeModal: () => void
  isAuthenticated: boolean
  user: UserProfile | null
  login: (user: UserProfile) => void
  logout: () => void
}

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
  const [user, setUser] = useState<UserProfile | null>(null)

  // Persist session in localStorage
  useEffect(() => {
    const saved = localStorage.getItem("mfish-user")
    if (saved) {
      try { setUser(JSON.parse(saved)) } catch {}
    }
  }, [])

  const login = (profile: UserProfile) => {
    setUser(profile)
    localStorage.setItem("mfish-user", JSON.stringify(profile))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("mfish-user")
    localStorage.removeItem("adminUser")
    localStorage.removeItem("adminToken")
    localStorage.removeItem("staffToken")
    document.cookie = "adminUser=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
    window.location.href = "/"
  }

  const openModal = (initialView: AuthView = "signin") => {
    setView(initialView)
    setIsOpen(true)
  }

  const closeModal = () => setIsOpen(false)

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "auto"
    return () => { document.body.style.overflow = "auto" }
  }, [isOpen])

  const handleLogin = (profile: UserProfile) => {
    login(profile)
    setTimeout(() => closeModal(), 1600)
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

// ─── Modal shell ─────────────────────────────────────────────────────────────
function AuthModal({
  view, setView, onClose, onLogin,
}: {
  view: AuthView
  setView: (v: AuthView) => void
  onClose: () => void
  onLogin: (u: UserProfile) => void
}) {
  const [success, setSuccess] = useState(false)
  const [successName, setSuccessName] = useState("")

  const handleSuccess = (name: string, email: string) => {
    const initials = name.trim().split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    setSuccessName(name.split(" ")[0])
    setSuccess(true)
    onLogin({ name, email, avatar: initials })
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
        className="relative w-full max-w-[900px] bg-white rounded-3xl shadow-2xl flex overflow-hidden"
        style={{ maxHeight: "92vh", animation: "slideUp 0.3s cubic-bezier(.16,1,.3,1)" }}
      >
        {/* ── Left panel: food image ── */}
        <div className="hidden md:flex relative w-[42%] shrink-0 flex-col bg-gray-950">
          <Image
            src="/fish_platter.jpg"
            alt="m-FISH dishes"
            fill
            className="object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />

          {/* Brand badge */}
          <div className="relative z-10 p-8 mt-auto">
            <div className="w-12 h-12 bg-white/15 backdrop-blur-md rounded-2xl flex items-center justify-center mb-5 border border-white/20">
              <span className="text-2xl">🐟</span>
            </div>
            <h3 className="text-3xl font-black text-white mb-3 leading-tight">
              Nairobi's #1<br />Fish Delivery
            </h3>
            <p className="text-white/70 text-sm leading-relaxed">
              Fresh catches delivered to your doorstep in 30–45 minutes. Tilapia, whole fish, platters and more.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {["🐟","🍟","🍕","🍔"].map((e,i) => (
                <div key={i} className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-lg backdrop-blur-sm">
                  {e}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right panel: form / success ── */}
        <div className="flex-1 flex flex-col overflow-y-auto">
          {/* Close button */}
          {!success && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-30 w-9 h-9 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {success ? (
            <SuccessScreen name={successName} />
          ) : (
            <div className="flex flex-col flex-1 p-7 sm:p-10">
              {/* Mobile logo */}
              <div className="md:hidden flex items-center gap-2.5 mb-7">
                <div className="w-9 h-9 bg-red-50 rounded-xl border border-red-100 flex items-center justify-center">
                  <span className="text-lg">🐟</span>
                </div>
                <span className="font-black text-gray-900 text-lg">m-FISH</span>
              </div>

              {/* Heading */}
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-1">
                {view === "signin" ? "Welcome back 👋" : "Join m-FISH 🎉"}
              </h2>
              <p className="text-gray-400 text-sm mb-7">
                {view === "signin"
                  ? "Sign in to track orders, save addresses and unlock deals."
                  : "Create a free account — takes less than a minute."}
              </p>

              {/* Toggle pill */}
              <div className="relative flex bg-gray-100 rounded-2xl p-1 mb-7">
                <div
                  className="absolute inset-y-1 rounded-xl bg-white shadow-sm transition-all duration-300"
                  style={{ left: view === "signin" ? "4px" : "50%", right: view === "signin" ? "50%" : "4px" }}
                />
                {(["signin", "signup"] as AuthView[]).map(v => (
                  <button
                    key={v}
                    onClick={() => setView(v)}
                    className={`relative flex-1 py-2.5 text-sm font-black rounded-xl transition-colors z-10 ${view === v ? "text-gray-900" : "text-gray-400 hover:text-gray-600"}`}
                  >
                    {v === "signin" ? "Sign In" : "Sign Up"}
                  </button>
                ))}
              </div>

              {view === "signin"
                ? <SignInForm onSuccess={handleSuccess} />
                : <SignUpForm onSuccess={handleSuccess} />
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

// ─── Success screen ───────────────────────────────────────────────────────────
function SuccessScreen({ name }: { name: string }) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 p-10 text-center gap-5">
      <div
        className="w-24 h-24 rounded-full bg-emerald-50 border-4 border-emerald-100 flex items-center justify-center"
        style={{ animation: "checkPop 0.5s cubic-bezier(.16,1,.3,1) forwards" }}
      >
        <CheckCircle className="w-12 h-12 text-emerald-500" strokeWidth={2} />
      </div>
      <div>
        <h3 className="text-2xl font-black text-gray-900 mb-1">You're in, {name}!</h3>
        <p className="text-gray-400 text-sm">Your m-FISH account is ready. Enjoy the freshest fish in Nairobi.</p>
      </div>
      <div className="flex gap-2 text-2xl">
        {["🐟","🍟","🎉","🍕"].map((e,i) => (
          <span key={i} style={{ animationDelay: `${i * 0.1}s`, animation: "checkPop 0.4s ease forwards" }}>{e}</span>
        ))}
      </div>
    </div>
  )
}

// ─── Sign In Form ─────────────────────────────────────────────────────────────
function SignInForm({ onSuccess }: { onSuccess: (name: string, email: string) => void }) {
  const [email, setEmail]       = useState("")
  const [password, setPassword] = useState("")
  const [showPwd, setShowPwd]   = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!email.trim()) { setError("Please enter your email address."); return }
    if (!password.trim()) { setError("Please enter your password."); return }
    setLoading(true)
    await new Promise(r => setTimeout(r, 1200))
    setLoading(false)
    // Derive display name from email
    const name = email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, l => l.toUpperCase())
    onSuccess(name, email)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <AuthInput
        icon={<Mail className="w-4 h-4" />}
        label="Email Address"
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={setEmail}
      />
      <AuthInput
        icon={<Lock className="w-4 h-4" />}
        label="Password"
        type={showPwd ? "text" : "password"}
        placeholder="••••••••"
        value={password}
        onChange={setPassword}
        rightEl={
          <button type="button" onClick={() => setShowPwd(v => !v)} className="text-gray-400 hover:text-gray-600">
            {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        }
        hint={
          <div className="flex justify-end mt-1">
            <button type="button" className="text-xs font-bold text-[#EA3E28] hover:underline">Forgot password?</button>
          </div>
        }
      />

      {error && <p className="text-xs font-medium text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

      <SubmitButton loading={loading} label="Sign In" />

      <Divider />

      <SocialButtons onSuccess={onSuccess} />
    </form>
  )
}

// ─── Sign Up Form ─────────────────────────────────────────────────────────────
function SignUpForm({ onSuccess }: { onSuccess: (name: string, email: string) => void }) {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName]   = useState("")
  const [email, setEmail]         = useState("")
  const [password, setPassword]   = useState("")
  const [showPwd, setShowPwd]     = useState(false)
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!firstName.trim()) { setError("Please enter your first name."); return }
    if (!email.trim()) { setError("Please enter your email address."); return }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return }
    setLoading(true)
    await new Promise(r => setTimeout(r, 1400))
    setLoading(false)
    const name = `${firstName.trim()} ${lastName.trim()}`.trim()
    onSuccess(name, email)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <AuthInput label="First Name" icon={<User className="w-4 h-4" />} type="text" placeholder="Jane" value={firstName} onChange={setFirstName} />
        <AuthInput label="Last Name" type="text" placeholder="Doe" value={lastName} onChange={setLastName} />
      </div>
      <AuthInput label="Email Address" icon={<Mail className="w-4 h-4" />} type="email" placeholder="you@example.com" value={email} onChange={setEmail} />
      <AuthInput
        label="Password"
        icon={<Lock className="w-4 h-4" />}
        type={showPwd ? "text" : "password"}
        placeholder="Min. 6 characters"
        value={password}
        onChange={setPassword}
        rightEl={
          <button type="button" onClick={() => setShowPwd(v => !v)} className="text-gray-400 hover:text-gray-600">
            {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        }
      />

      {error && <p className="text-xs font-medium text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

      <SubmitButton loading={loading} label="Create My Account" />

      <p className="text-xs text-gray-400 text-center leading-relaxed">
        By signing up, you agree to our{" "}
        <a href="#" className="text-gray-600 underline hover:text-[#EA3E28]">Terms of Service</a>{" "}
        and{" "}
        <a href="#" className="text-gray-600 underline hover:text-[#EA3E28]">Privacy Policy</a>.
      </p>
    </form>
  )
}

// ─── Shared sub-components ────────────────────────────────────────────────────
function AuthInput({
  label, icon, type, placeholder, value, onChange, rightEl, hint
}: {
  label: string; icon?: React.ReactNode; type: string; placeholder?: string;
  value: string; onChange?: (v: string) => void; rightEl?: React.ReactNode; hint?: React.ReactNode
}) {
  return (
    <div>
      <label className="block text-[11px] font-black text-gray-600 uppercase tracking-wider mb-1.5">{label}</label>
      <div className="relative flex items-center">
        {icon && (
          <span className="absolute left-3.5 text-gray-400">{icon}</span>
        )}
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={e => onChange?.(e.target.value)}
          className={`w-full h-12 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 outline-none transition-all hover:bg-white focus:bg-white focus:border-[#EA3E28] focus:ring-2 focus:ring-[#EA3E28]/10 ${icon ? "pl-10 pr-4" : "px-4"} ${rightEl ? "pr-11" : ""}`}
        />
        {rightEl && (
          <span className="absolute right-3.5">{rightEl}</span>
        )}
      </div>
      {hint}
    </div>
  )
}

function SubmitButton({ loading, label }: { loading: boolean; label: string }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full h-12 rounded-xl text-white font-black text-sm flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-[.98] shadow-lg shadow-red-200 disabled:opacity-70 disabled:cursor-not-allowed mt-2"
      style={{ background: "#EA3E28" }}
    >
      {loading ? (
        <>
          <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
          Please wait...
        </>
      ) : (
        <>{label} <ArrowRight className="w-4 h-4" /></>
      )}
    </button>
  )
}

function Divider() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 border-t border-gray-100" />
      <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">or</span>
      <div className="flex-1 border-t border-gray-100" />
    </div>
  )
}

function SocialButtons({ onSuccess }: { onSuccess: (name: string, email: string) => void }) {
  const handle = (provider: string) => {
    const name = provider === "Google" ? "Google User" : "Apple User"
    onSuccess(name, `${provider.toLowerCase()}@example.com`)
  }
  return (
    <div className="grid grid-cols-2 gap-3">
      <button type="button" onClick={() => handle("Google")}
        className="h-11 flex items-center justify-center gap-2 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors font-bold text-sm text-gray-700">
        <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
        Google
      </button>
      <button type="button" onClick={() => handle("Apple")}
        className="h-11 flex items-center justify-center gap-2 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors font-bold text-sm text-gray-700">
        <svg width="17" height="17" viewBox="0 0 814 1000"><path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76 0-103.7 40.8-165.9 40.8s-105-57.8-155.5-127.4C46 790.7 0 663 0 541.8c0-207.8 135.4-317.9 269-317.9 70.6 0 129.5 46.4 170.4 46.4 39.5 0 101.1-49 176.3-49 28.5 0 130.9 2.6 198.3 99.2zm-234-181.5c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z"/></svg>
        Apple
      </button>
    </div>
  )
}

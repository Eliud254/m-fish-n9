"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react"
import { useAuth } from "@/components/auth-context"

export function RegisterClient() {
  const { register, isLoading } = useAuth()

  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (password.length < 6) {
      setError("Password must be at least 6 characters.")
      return
    }

    try {
      await register({
        name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      })
    } catch (err: any) {
      setError(err?.message || "Could not create account. Please check your details.")
    }
  }

  return (
    <div className="w-full max-w-[460px] mx-auto">
      <div className="mb-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-950 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to home</span>
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs p-7 sm:p-9">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-950 tracking-tight mb-1.5">
            Create your account
          </h1>
          <p className="text-sm text-gray-500">
            Save your delivery address and follow orders live.
          </p>
        </div>

        {error && (
          <div className="mb-5 px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#EA3E28]" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-800 mb-1.5">
              Full name
            </label>
            <input
              id="fullName"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Jane Doe"
              required
              className="w-full h-11 px-3.5 rounded-lg bg-white border border-gray-300 text-sm text-gray-950 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-800 mb-1.5">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full h-11 px-3.5 rounded-lg bg-white border border-gray-300 text-sm text-gray-950 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-800 mb-1.5">
              Phone number
            </label>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="For delivery updates"
              required
              className="w-full h-11 px-3.5 rounded-lg bg-white border border-gray-300 text-sm text-gray-950 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-800 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                required
                className="w-full h-11 px-3.5 pr-16 rounded-lg bg-white border border-gray-300 text-sm text-gray-950 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-11 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors mt-2"
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isLoading ? "Creating account..." : "Create account"}</span>
          </button>
        </form>

        <p className="text-center mt-6 pt-5 border-t border-stone-100 text-sm text-gray-600">
          Already have an account?{" "}
          <Link href="/login" className="text-[#EA3E28] font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}

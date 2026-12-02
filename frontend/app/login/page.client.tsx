"use client"

import { useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react"
import { useAuth } from "@/components/auth-context"

export function LoginClient() {
  const searchParams = useSearchParams()
  const redirectUrl = searchParams.get("redirect")
  const { login, isLoading } = useAuth()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    try {
      await login(email.trim(), password, redirectUrl && redirectUrl.startsWith("/") ? redirectUrl : "/menu")
    } catch (err: any) {
      setError(err?.message || "Incorrect email or password.")
    }
  }

  return (
    <div className="w-full max-w-[440px] mx-auto">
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
            Sign in
          </h1>
          <p className="text-sm text-gray-500">
            Enter your account details to continue ordering.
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
            <label htmlFor="email" className="block text-sm font-medium text-gray-800 mb-1.5">
              Email
            </label>
            <input
              id="email"
              type="text"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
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
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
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
            <span>{isLoading ? "Signing in..." : "Sign in"}</span>
          </button>
        </form>

        <p className="text-center mt-6 pt-5 border-t border-stone-100 text-sm text-gray-600">
          New to M-Fish?{" "}
          <Link href="/register" className="text-[#EA3E28] font-semibold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}

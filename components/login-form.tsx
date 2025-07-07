"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState({ email: "", password: "" })

  const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return regex.test(email)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Reset errors
    setErrors({ email: "", password: "" })
    
    // Validate form
    let isValid = true
    
    if (!email) {
      setErrors(prev => ({ ...prev, email: "Email is required" }))
      isValid = false
    } else if (!validateEmail(email)) {
      setErrors(prev => ({ ...prev, email: "Please enter a valid email" }))
      isValid = false
    }
    
    if (!password) {
      setErrors(prev => ({ ...prev, password: "Password is required" }))
      isValid = false
    } else if (password.length < 6) {
      setErrors(prev => ({ ...prev, password: "Password must be at least 6 characters" }))
      isValid = false
    }
    
    if (isValid) {
      setIsLoading(true)
      
      // Simulate API call
      setTimeout(() => {
        setIsLoading(false)
        // Handle successful login here
        console.log("Login successful", { email, password, rememberMe })
      }, 1500)
    }
  }

  return (
    <div className="flex min-h-[550px] w-full max-w-[900px] overflow-hidden rounded-2xl bg-white shadow-[0_10px_40px_rgba(0,0,0,0.12)] transition-all hover:shadow-[0_15px_50px_rgba(0,0,0,0.15)]">
      {/* Left Side - Form */}
      <div className="w-full p-6 md:w-1/2 md:p-8 lg:p-10">
        <div className="mb-6 text-center md:text-left">
          <h2 className="mb-2 text-2xl font-bold text-gray-900">Welcome back</h2>
          <p className="text-sm text-gray-600">Sign in to your M-Fish account</p>
        </div>
        
        {/* Social Login Options */}
        <div className="space-y-3 mb-6">
          <button className="w-full flex items-center justify-center gap-2 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 py-2.5 px-3 rounded-lg transition-all duration-300 hover:shadow-md text-sm">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="text-blue-500">
              <path d="M21.8055 10.0415H21V10H12V14H17.6515C16.827 16.3285 14.6115 18 12 18C8.6865 18 6 15.3135 6 12C6 8.6865 8.6865 6 12 6C13.5295 6 14.921 6.577 15.9805 7.5195L18.809 4.691C17.023 3.0265 14.634 2 12 2C6.4775 2 2 6.4775 2 12C2 17.5225 6.4775 22 12 22C17.5225 22 22 17.5225 22 12C22 11.3295 21.931 10.675 21.8055 10.0415Z" />
            </svg>
            Continue with Google
          </button>
          
          <button className="w-full flex items-center justify-center gap-2 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 py-2.5 px-3 rounded-lg transition-all duration-300 hover:shadow-md text-sm">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="text-blue-700">
              <path d="M24 12.073c0-5.8-4.2-10.6-9.7-11.6v8.6h2.8l.5 3h-3.3v1.8c0 .8.4 1.6 1.6 1.6h1.8v2.5s-1.6.3-3.2.3c-3.2 0-5.3-2-5.3-5.5v-2.7h-3v-3h3v-8.6C4.2 1.473 0 6.273 0 12.073c0 6.6 5.4 12 12 12s12-5.4 12-12z" />
            </svg>
            Continue with Facebook
          </button>
          
          <button className="w-full flex items-center justify-center gap-2 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 py-2.5 px-3 rounded-lg transition-all duration-300 hover:shadow-md text-sm">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="text-gray-900">
              <path d="M17.05 20.28c-.98.95-2.05.88-3.08.5-1.09-.4-2.06-.32-3.19.08-1.38.51-2.25.32-3.11-.5-3.14-3.06-2.74-8.34.77-10.76 1.24-.85 2.65-.87 3.68-.18.92.63 1.76.64 2.76 0 1.15-.72 2.46-.63 3.56.21-.09.1 2.14 1.09 1.63 3.2-2.42-.33-2.89 1.95-1.02 3.05-.74 1.87-1.85 3.7-2 3.4zm2.82-13.6c-1.09 1.18-2.86 1.05-3.75.07-1.1-1.22-.88-2.92.4-3.93 1.19-.94 2.65-1.03 3.8-.07 1.11 1.22.74 2.92-.45 3.93z" />
            </svg>
            Continue with Apple
          </button>
        </div>
        
        {/* Divider */}
        <div className="flex items-center my-6">
          <div className="flex-grow border-t border-gray-300"></div>
          <span className="px-3 text-xs text-gray-500 font-medium">or sign in with email</span>
          <div className="flex-grow border-t border-gray-300"></div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="email" className="text-gray-700 font-medium text-sm">Email address</Label>
            <div className="relative group">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 group-hover:text-red-500 transition-colors" />
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                className={`pl-9 h-10 rounded-lg border-gray-300 focus:border-red-500 focus:ring focus:ring-red-200 focus:ring-opacity-50 transition-all text-sm ${errors.email ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
          </div>
          
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-gray-700 font-medium text-sm">Password</Label>
              <Link href="#" className="text-xs font-medium text-red-600 hover:text-red-700 transition-colors">
                Forgot password?
              </Link>
            </div>
            <div className="relative group">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 group-hover:text-red-500 transition-colors" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className={`pl-9 h-10 rounded-lg border-gray-300 focus:border-red-500 focus:ring focus:ring-red-200 focus:ring-opacity-50 transition-all text-sm ${errors.password ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'}`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
          </div>
          
          <div className="flex items-center">
            <Checkbox
              id="remember"
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(checked as boolean)}
              className="h-3.5 w-3.5 border-gray-300 text-red-600 focus:ring-red-500 rounded"
            />
            <Label htmlFor="remember" className="ml-2 text-xs text-gray-600">
              Remember me for 30 days
            </Label>
          </div>
          
          <Button
            type="submit"
            className="w-full h-10 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-lg font-bold text-sm shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 mt-2"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign in</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>
        
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-600">
            Don't have an account?{" "}
            <Link href="#" className="font-medium text-red-600 hover:text-red-700 transition-colors">
              Create one now
            </Link>
          </p>
        </div>
      </div>
      
      {/* Right Side - Image */}
      <div className="hidden md:block md:w-1/2 bg-gradient-to-br from-red-500 via-red-600 to-red-700 p-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-10 left-10 w-[20rem] h-[20rem] bg-white/5 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute bottom-10 right-10 w-[20rem] h-[20rem] bg-white/5 rounded-full blur-3xl animate-float"></div>
        </div>
        
        <div className="relative z-10 flex h-full flex-col justify-center">
          <div className="mb-6">
            <Image
              src="/logo.png"
              alt="M-fish Logo"
              width={150}
              height={46}
              className="h-12 w-auto"
            />
          </div>
          <h3 className="mb-4 text-2xl font-bold text-white leading-tight">Enjoy the best tilapia dishes in Kenya</h3>
          <p className="mb-8 text-base text-white/90">
            Sign in to order your favorite tilapia dishes, track deliveries, and access exclusive offers.
          </p>
          <div className="flex space-x-3">
            <div className="rounded-full bg-white/20 p-3 backdrop-blur-md">
              <div className="h-1.5 w-1.5 rounded-full bg-white"></div>
            </div>
            <div className="rounded-full bg-white/10 p-3 backdrop-blur-md">
              <div className="h-1.5 w-1.5 rounded-full bg-white/50"></div>
            </div>
            <div className="rounded-full bg-white/10 p-3 backdrop-blur-md">
              <div className="h-1.5 w-1.5 rounded-full bg-white/50"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 
"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Mail, Lock, Loader2, AlertCircle } from "lucide-react"
import { useAuth } from "@/components/auth-context"

export function LoginClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectUrl = searchParams.get("redirect") || "/menu"
  const { login, isLoading } = useAuth()
  
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    
    try {
      await login(email, password)
    } catch (error) {
      setError("Invalid email or password. Please try again.")
    }
  }
  
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-4">
        <Link 
          href="/" 
          className="inline-flex items-center text-gray-600 hover:text-red-600 transition-colors group"
        >
          <span className="flex items-center justify-center w-7 h-7 mr-2 rounded-full bg-white shadow-sm group-hover:bg-red-50 transition-colors">
            <ArrowLeft className="h-4 w-4 text-gray-600 group-hover:text-red-600" />
          </span>
          <span className="font-medium">Back</span>
        </Link>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6 bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
        {/* Left Column - Login Form */}
        <div className="p-6">
          <div className="max-w-md mx-auto">
            <div className="space-y-1 mb-5">
              <h1 className="text-2xl font-bold text-gray-900">Welcome Back</h1>
              <p className="text-sm text-gray-600">Sign in to your account</p>
            </div>
            
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4 flex items-start">
                <AlertCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
            
            {/* Social Login Buttons */}
            <div className="space-y-2 mb-5">
              <Button 
                variant="outline" 
                className="w-full justify-center py-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 shadow-sm text-sm"
                onClick={() => setIsLoading(true)}
              >
                <Image src="/google-logo.svg" alt="Google" width={16} height={16} className="mr-2" />
                <span className="font-medium">Continue with Google</span>
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full justify-center py-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 shadow-sm text-sm"
                onClick={() => setIsLoading(true)}
              >
                <Image src="/facebook-logo.svg" alt="Facebook" width={16} height={16} className="mr-2" />
                <span className="font-medium">Continue with Facebook</span>
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full justify-center py-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 shadow-sm text-sm"
                onClick={() => setIsLoading(true)}
              >
                <Image src="/apple-logo.svg" alt="Apple" width={16} height={16} className="mr-2" />
                <span className="font-medium">Continue with Apple</span>
              </Button>
            </div>
            
            <div className="relative my-5">
              <Separator className="bg-gray-200" />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-3 text-xs text-gray-500 font-medium">
                or continue with email
              </span>
            </div>
            
            {/* Email Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="email" className="text-gray-700 font-medium text-sm">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="Enter your email" 
                    className="pl-8 py-2 h-9 bg-gray-50 border-gray-200 focus:border-red-300 focus:ring focus:ring-red-100 transition-all duration-200 text-sm"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-gray-700 font-medium text-sm">Password</Label>
                  <Link href="/forgot-password" className="text-xs text-red-600 hover:text-red-800 hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input 
                    id="password" 
                    type="password" 
                    placeholder="••••••••" 
                    className="pl-8 py-2 h-9 bg-gray-50 border-gray-200 focus:border-red-300 focus:ring focus:ring-red-100 transition-all duration-200 text-sm"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
              
              <div className="pt-1">
                <Button 
                  type="submit" 
                  className="w-full bg-red-600 hover:bg-red-700 py-2 h-9 font-medium shadow-md hover:shadow-lg transition-all duration-200 text-sm"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing in...
                    </span>
                  ) : (
                    "Sign In"
                  )}
                </Button>
              </div>
            </form>
            
            <p className="text-center mt-5 text-gray-600 text-sm">
              Don't have an account?{" "}
              <Link href="/register" className="text-red-600 hover:text-red-800 font-medium hover:underline">
                Sign up
              </Link>
            </p>
          </div>
        </div>
        
        {/* Right Column - Branding */}
        <div className="hidden md:block relative bg-gradient-to-br from-red-600 to-red-800 p-8 text-white">
          <div className="absolute top-0 right-0 w-64 h-64 bg-red-500 rounded-full filter blur-3xl opacity-20 animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-red-500 rounded-full filter blur-3xl opacity-20"></div>
          
          <div className="relative h-full flex flex-col justify-between">
            <div className="space-y-4">
              <div className="bg-white/10 backdrop-blur-sm p-2 rounded-lg inline-block">
                <Image src="/logo.png" alt="M-Fish" width={120} height={40} className="h-8 w-auto" priority />
              </div>
              <h2 className="text-2xl font-bold leading-tight">Delicious Tilapia Delivered to Your Door</h2>
              <p className="text-sm text-white/90 leading-relaxed">
                Sign in to order Kenya's freshest tilapia dishes, track your delivery, and enjoy exclusive offers.
              </p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20 shadow-lg">
              <div className="flex items-start mb-3">
                <div className="text-yellow-300 text-lg mr-2">★★★★★</div>
                <p className="text-white/90 italic text-sm">
                  "The best tilapia I've ever had! Fast delivery and amazing customer service."
                </p>
              </div>
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-white/20 mr-2 flex items-center justify-center text-white font-bold text-xs">
                  SK
                </div>
                <p className="font-medium text-sm">Sarah K., Nairobi</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 
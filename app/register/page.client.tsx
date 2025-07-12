"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Mail, Lock, User, Phone, Loader2, CheckCircle2, AlertCircle } from "lucide-react"
import { useAuth } from "@/components/auth-context"

export function RegisterClient() {
  const router = useRouter()
  
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [passwordStrength, setPasswordStrength] = useState(0)
  
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPassword = e.target.value
    setPassword(newPassword)
    
    // Simple password strength check
    let strength = 0
    if (newPassword.length > 6) strength += 1
    if (newPassword.match(/[A-Z]/)) strength += 1
    if (newPassword.match(/[0-9]/)) strength += 1
    if (newPassword.match(/[^A-Za-z0-9]/)) strength += 1
    
    setPasswordStrength(strength)
  }
  
  const { register, isLoading } = useAuth()
  const [error, setError] = useState("")
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    
    // Validate passwords match
    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }
    
    try {
      await register({
        name: fullName,
        email,
        phone,
        password
      })
    } catch (error) {
      setError("Registration failed. Please try again.")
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
        {/* Left Column - Branding */}
        <div className="hidden md:block relative bg-gradient-to-br from-red-600 to-red-800 p-8 text-white">
          <div className="absolute top-0 right-0 w-64 h-64 bg-red-500 rounded-full filter blur-3xl opacity-20 animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-red-500 rounded-full filter blur-3xl opacity-20"></div>
          
          <div className="relative h-full flex flex-col justify-between">
            <div className="space-y-4">
              <div className="bg-white/10 backdrop-blur-sm p-2 rounded-lg inline-block">
                <Image src="/logo.png" alt="M-Fish" width={120} height={40} className="h-8 w-auto" priority />
              </div>
              <h2 className="text-2xl font-bold leading-tight">Join the M-Fish Family Today</h2>
              <p className="text-sm text-white/90 leading-relaxed">
                Create an account to enjoy Kenya's freshest tilapia dishes delivered to your door.
              </p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20 shadow-lg">
              <div className="flex items-start mb-3">
                <div className="text-yellow-300 text-lg mr-2">★★★★★</div>
                <p className="text-white/90 italic text-sm">
                  "I order from M-Fish every week. Their delivery is always on time and the food is amazing!"
                </p>
              </div>
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-white/20 mr-2 flex items-center justify-center text-white font-bold text-xs">
                  JM
                </div>
                <p className="font-medium text-sm">John M., Westlands</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Right Column - Registration Form */}
        <div className="p-6">
          <div className="max-w-md mx-auto">
            <div className="space-y-1 mb-5">
              <h1 className="text-2xl font-bold text-gray-900">Create an Account</h1>
              <p className="text-sm text-gray-600">Sign up to start ordering</p>
            </div>
            
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4 flex items-start">
                <AlertCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
            
            {/* Social Registration Buttons */}
            <div className="space-y-2 mb-5">
              <Button 
                variant="outline" 
                className="w-full justify-center py-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 shadow-sm text-sm"
                disabled={isLoading}
              >
                <Image src="/google-logo.svg" alt="Google" width={16} height={16} className="mr-2" />
                <span className="font-medium">Sign up with Google</span>
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full justify-center py-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 shadow-sm text-sm"
                disabled={isLoading}
              >
                <Image src="/facebook-logo.svg" alt="Facebook" width={16} height={16} className="mr-2" />
                <span className="font-medium">Sign up with Facebook</span>
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full justify-center py-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 shadow-sm text-sm"
                disabled={isLoading}
              >
                <Image src="/apple-logo.svg" alt="Apple" width={16} height={16} className="mr-2" />
                <span className="font-medium">Sign up with Apple</span>
              </Button>
            </div>
            
            <div className="relative my-5">
              <Separator className="bg-gray-200" />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-3 text-xs text-gray-500 font-medium">
                or sign up with email
              </span>
            </div>
            
            {/* Email Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="fullName" className="text-gray-700 font-medium text-sm">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input 
                    id="fullName" 
                    type="text" 
                    placeholder="Enter your full name" 
                    className="pl-8 py-2 h-9 bg-gray-50 border-gray-200 focus:border-red-300 focus:ring focus:ring-red-100 transition-all duration-200 text-sm"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
              </div>
              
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
                <Label htmlFor="phone" className="text-gray-700 font-medium text-sm">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input 
                    id="phone" 
                    type="tel" 
                    placeholder="Enter your phone number" 
                    className="pl-8 py-2 h-9 bg-gray-50 border-gray-200 focus:border-red-300 focus:ring focus:ring-red-100 transition-all duration-200 text-sm"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="password" className="text-gray-700 font-medium text-sm">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input 
                    id="password" 
                    type="password" 
                    placeholder="Create a password" 
                    className="pl-8 py-2 h-9 bg-gray-50 border-gray-200 focus:border-red-300 focus:ring focus:ring-red-100 transition-all duration-200 text-sm"
                    value={password}
                    onChange={handlePasswordChange}
                    required
                  />
                </div>
                
                {/* Password strength indicator */}
                {password && (
                  <div className="mt-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-500">Password strength</span>
                      <span className="text-xs font-medium">
                        {passwordStrength === 0 && "Weak"}
                        {passwordStrength === 1 && "Fair"}
                        {passwordStrength === 2 && "Good"}
                        {passwordStrength === 3 && "Strong"}
                        {passwordStrength === 4 && "Very Strong"}
                      </span>
                    </div>
                    <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${
                          passwordStrength === 0 ? "bg-red-500 w-1/5" :
                          passwordStrength === 1 ? "bg-orange-500 w-2/5" :
                          passwordStrength === 2 ? "bg-yellow-500 w-3/5" :
                          passwordStrength === 3 ? "bg-lime-500 w-4/5" :
                          "bg-green-500 w-full"
                        }`}
                      ></div>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="confirmPassword" className="text-gray-700 font-medium text-sm">Confirm Password</Label>
                <div className="relative">
                  <Lock className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input 
                    id="confirmPassword" 
                    type="password" 
                    placeholder="Confirm your password" 
                    className="pl-8 py-2 h-9 bg-gray-50 border-gray-200 focus:border-red-300 focus:ring focus:ring-red-100 transition-all duration-200 text-sm"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  {confirmPassword && password === confirmPassword && (
                    <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" />
                  )}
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
                      Creating Account...
                    </span>
                  ) : (
                    "Create Account"
                  )}
                </Button>
              </div>
            </form>
            
            <p className="text-center mt-5 text-gray-600 text-sm">
              Already have an account?{" "}
              <Link href="/login" className="text-red-600 hover:text-red-800 font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
} 
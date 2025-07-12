"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { Menu, X, User, ShoppingCart, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "./cart-context"
import { useAuth } from "@/components/auth-context"
import { useRouter } from "next/navigation"

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { cart } = useCart()
  const { user, logout, isAuthenticated } = useAuth()
  const router = useRouter()
  
  // Handle scroll event to change header style
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])
  
  const handleCartClick = () => {
    router.push('/checkout')
  }

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-200 ${
        isScrolled
          ? "bg-white/90 backdrop-blur-md shadow-sm"
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
        {/* Logo */}
          <Link href="/" className="flex items-center">
            <Image
              src="/logo.png"
              alt="M-Fish Logo"
              width={120}
              height={40}
              className="h-10 w-auto"
              priority
            />
            <span className="ml-2 text-xl font-bold text-gray-900">M-Fish</span>
          </Link>
          
          {/* Auth & Cart */}
          <div className="flex items-center space-x-3">
            <div className="hidden md:flex items-center space-x-2">
              {isAuthenticated ? (
                <>
                  <span className="text-sm text-gray-600">Welcome, {user?.name}</span>
                  <Button 
                    variant="ghost" 
                    className="text-gray-600 hover:text-red-600 hover:bg-red-50 px-4 py-2 h-9"
                    onClick={logout}
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/login">
                    <Button variant="ghost" className="text-gray-600 hover:text-red-600 hover:bg-red-50 px-4 py-2 h-9">
                      Login
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-4 py-2 h-9 shadow-sm">
                      Sign Up
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Cart Button */}
          <Button
            variant="ghost"
              size="icon" 
              className="relative group"
              aria-label="Go to checkout"
              onClick={handleCartClick}
            >
              <div className={`absolute inset-0 rounded-full transition-colors ${cart.itemCount > 0 ? 'group-hover:bg-red-50' : ''}`}></div>
              <ShoppingCart className={`h-5 w-5 transition-colors ${cart.itemCount > 0 ? 'text-red-600' : 'text-gray-600'}`} />
              {cart.itemCount > 0 && (
                <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-red-600 text-xs font-medium text-white shadow-sm">
                  {cart.itemCount}
                </span>
              )}
          </Button>
            
          <Button
            variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
              <span className="sr-only">Toggle menu</span>
          </Button>
          </div>
        </div>
        </div>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t">
          <nav className="container mx-auto px-4 py-4 flex flex-col space-y-4">
            <div className="border-t border-gray-100 pt-4 mt-2 flex flex-col space-y-3">
              {isAuthenticated ? (
                <>
                  <div className="text-gray-600 font-medium py-2 flex items-center">
                    <User className="h-4 w-4 mr-2" />
                    Welcome, {user?.name}
                  </div>
                  <Button 
                    variant="outline"
                    className="w-full justify-center"
                    onClick={() => {
                      logout()
                      setIsMobileMenuOpen(false)
                    }}
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="text-gray-600 hover:text-red-600 font-medium transition-colors py-2 flex items-center"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <User className="h-4 w-4 mr-2" />
                    Login
                  </Link>
                  <Link href="/register" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white w-full justify-center">
                      Sign Up
                    </Button>
                  </Link>
                </>
              )}
              <Button 
                variant="outline" 
                className="w-full justify-center flex items-center group relative overflow-hidden"
                onClick={() => {
                  setIsMobileMenuOpen(false)
                  router.push('/checkout')
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <ShoppingCart className={`h-4 w-4 mr-2 ${cart.itemCount > 0 ? 'text-red-600' : ''}`} />
                Go to Checkout
                {cart.itemCount > 0 && (
                  <span className="ml-2 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs rounded-full px-2 py-0.5">
                    {cart.itemCount}
                  </span>
                )}
                </Button>
              </div>
            </nav>
      </div>
      )}
    </header>
  )
}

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
      className={`sticky top-0 z-50 w-full transition-all duration-300 bg-white shadow-sm ${
        isScrolled ? "shadow-md" : ""
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-2">
        <div className="flex items-center justify-between">
          {/* Enhanced Logo - Larger Size */}
          <Link 
            href="/" 
            className="flex items-center group transition-transform duration-300 hover:scale-105 font-bold"
          >
            <div className="relative">
              <Image
                src="/logo.png"
                alt="M-Fish Logo"
                width={240}
                height={124}
                className="h-20 sm:h-28 w-auto object-contain drop-shadow-md group-hover:drop-shadow-lg transition-all duration-300"
                priority
              />
            </div>
          </Link>
          
          {/* Navigation Links - KFC Style */}
          <nav className="hidden lg:flex items-center gap-4">
            <Link 
              href="/menu" 
              className="text-sm font-semibold text-gray-700 hover:text-red-600 transition-colors duration-300"
            >
              OUR MENU
            </Link>
            <Link 
              href="#" 
              className="text-sm font-semibold text-gray-700 hover:text-red-600 transition-colors duration-300"
            >
              COUPON WALLET
            </Link>
            <Link 
              href="#" 
              className="text-sm font-semibold text-gray-700 hover:text-red-600 transition-colors duration-300"
            >
              FIND A M-FISH
            </Link>
          </nav>
          
          {/* Auth & Cart - Enhanced Styling */}
          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2">
              {isAuthenticated ? (
                <>
                  <span className="text-sm font-medium text-gray-700">
                    Welcome, <span className="font-semibold">{user?.name}</span>
                  </span>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="transition-all duration-300 px-3 h-8 text-sm font-medium text-gray-700 hover:text-red-600 hover:bg-red-50"
                    onClick={logout}
                  >
                    <LogOut className="h-3.5 w-3.5 mr-1.5" />
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/login">
                    <Button 
                      variant="ghost" 
                      className="transition-all duration-300 px-5 py-2 h-10 font-semibold flex items-center gap-2 text-gray-700 hover:text-red-600 hover:bg-red-50"
                    >
                      <User className="h-4 w-4" />
                      Sign In
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-6 py-2 h-10 font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                      Sign Up
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Enhanced Cart Button */}
            <Button
              variant="ghost"
              size="icon" 
              className="relative group transition-all duration-300 h-10 w-10 hover:bg-red-50"
              aria-label="Go to checkout"
              onClick={handleCartClick}
            >
              <ShoppingCart className={`h-5 w-5 transition-all duration-300 ${
                cart.itemCount > 0 
                  ? "text-red-600" 
                  : "text-gray-700"
              }`} />
              {cart.itemCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-red-600 text-xs font-bold text-white shadow-lg animate-pulse">
                  {cart.itemCount}
                </span>
              )}
            </Button>
            
            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden h-10 w-10 transition-all duration-300 text-gray-700 hover:bg-gray-100"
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

      {/* Enhanced Mobile Navigation */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white/98 backdrop-blur-lg border-t border-gray-200 shadow-lg animate-in slide-in-from-top-2 duration-300">
          <nav className="container mx-auto px-4 py-6 flex flex-col space-y-4">
            <div className="flex flex-col space-y-3">
              {isAuthenticated ? (
                <>
                  <div className="text-gray-700 font-semibold py-3 flex items-center border-b border-gray-100 pb-4">
                    <User className="h-5 w-5 mr-3 text-red-600" />
                    <span>Welcome, <span className="font-bold">{user?.name}</span></span>
                  </div>
                  <Button 
                    variant="outline"
                    className="w-full justify-center h-11 font-semibold border-2 hover:border-red-500 hover:text-red-600 transition-all duration-300"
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
                    className="text-gray-700 hover:text-red-600 font-semibold transition-colors py-3 flex items-center border-b border-gray-100"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <User className="h-5 w-5 mr-3 text-red-600" />
                    Login
                  </Link>
                  <Link href="/register" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white w-full justify-center h-11 font-semibold shadow-lg hover:shadow-xl transition-all duration-300">
                      Sign Up
                    </Button>
                  </Link>
                </>
              )}
              <Button 
                variant="outline" 
                className="w-full justify-center flex items-center group relative overflow-hidden h-11 font-semibold border-2 hover:border-red-500 hover:text-red-600 transition-all duration-300 mt-4"
                onClick={() => {
                  setIsMobileMenuOpen(false)
                  router.push('/checkout')
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <ShoppingCart className={`h-5 w-5 mr-2 ${cart.itemCount > 0 ? 'text-red-600' : ''}`} />
                Go to Checkout
                {cart.itemCount > 0 && (
                  <span className="ml-2 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold rounded-full px-2.5 py-1 shadow-md">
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

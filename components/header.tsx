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
      className={`sticky top-0 z-50 w-full transition-all duration-300 bg-white border-b border-gray-100 ${
        isScrolled ? "shadow-md" : "shadow-sm"
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between h-20">
          {/* Polished Logo - Increased Size */}
          <Link 
            href="/" 
            className="flex items-center group transition-transform duration-300 hover:scale-[1.02]"
          >
            <div className="relative">
              <Image
                src="/logo.png"
                alt="M-Fish Logo"
                width={250}
                height={110}
                className="h-[74px] sm:h-[90px] lg:h-[106px] w-auto object-contain transition-all duration-300"
                priority
              />
            </div>
          </Link>
          
          {/* Navigation Links - Desktop */}
          <nav className="hidden lg:flex items-center gap-6">
            <Link 
              href="/menu" 
              className="text-sm font-semibold text-gray-700 hover:text-red-600 transition-colors duration-200"
            >
              OUR MENU
            </Link>
            <Link 
              href="#" 
              className="text-sm font-semibold text-gray-700 hover:text-red-600 transition-colors duration-200"
            >
              COUPON WALLET
            </Link>
            <Link 
              href="#" 
              className="text-sm font-semibold text-gray-700 hover:text-red-600 transition-colors duration-200"
            >
              FIND A M-FISH
            </Link>
          </nav>
          
          {/* Cart - Polished Styling */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Polished Cart Button */}
            <Button
              variant="ghost"
              size="icon" 
              onClick={handleCartClick}
              className="relative group transition-all duration-200 h-9 w-9 hover:bg-red-50 rounded-full"
              aria-label="View cart"
            >
              <ShoppingCart className={`h-4 w-4 transition-all duration-200 ${
                cart.itemCount > 0 
                  ? "text-red-600" 
                  : "text-gray-700"
              }`} />
              {cart.itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-red-600 text-[10px] font-bold text-white shadow-md">
                  {cart.itemCount > 99 ? '99+' : cart.itemCount}
                </span>
              )}
            </Button>
            
            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden h-9 w-9 transition-all duration-200 text-gray-700 hover:bg-gray-100 rounded-full"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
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
              <Button 
                variant="outline" 
                className="w-full justify-center flex items-center group relative overflow-hidden h-11 font-semibold border-2 hover:border-red-500 hover:text-red-600 transition-all duration-300"
                onClick={() => {
                  setIsMobileMenuOpen(false)
                  router.push('/checkout')
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <ShoppingCart className="h-5 w-5 text-gray-700 group-hover:text-red-600 transition-colors" />
                Go to Checkout
                {cart.itemCount > 0 && (
                  <span className="ml-2 bg-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {cart.itemCount > 99 ? '99+' : cart.itemCount}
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

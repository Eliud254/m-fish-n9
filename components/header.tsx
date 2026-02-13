"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { Menu, X, User, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "./cart-context"
import { useAuth } from "@/components/auth-context"
import { useRouter } from "next/navigation"
import { CartDrawer } from "./cart-drawer"
import { cn } from "@/lib/utils"

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { cart, setIsOpen } = useCart()
  const { user, logout, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const handleCartClick = () => {
    setIsOpen(true)
  }

  const navItems = [
    { label: "OUR MENU", href: "/menu" },
    { label: "COUPON WALLET", href: "/promos" },
    { label: "FIND A HUB", href: "/locations" },
  ]

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 w-full bg-white transition-shadow duration-300",
          isScrolled && "shadow-md"
        )}
      >
        {/* Red accent line at top */}
        <div className="h-[3px] bg-red-600 w-full" />

        <div className="max-w-[1200px] mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between h-[70px]">
            {/* Logo */}
            <Link href="/" className="shrink-0">
              <div className="relative w-[160px] h-[160px]">
                <Image
                  src="/logo.png"
                  alt="m-FISH Logo"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            </Link>

            {/* Desktop Navigation - Center */}
            <nav className="hidden md:flex items-center gap-8">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="text-[13px] font-extrabold tracking-wide text-gray-900 hover:text-red-600 transition-colors uppercase"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Right: Sign In + Cart */}
            <div className="flex items-center gap-4">
              {/* Cart */}
              <Button
                variant="ghost"
                size="icon"
                onClick={handleCartClick}
                className="relative h-10 w-10 rounded-full hover:bg-gray-100"
                aria-label="View cart"
              >
                <ShoppingCart className="h-5 w-5 text-gray-700" />
                {cart.itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                    {cart.itemCount}
                  </span>
                )}
              </Button>

              {/* Sign In */}
              <Link
                href="/auth"
                className="hidden sm:flex items-center gap-2 text-[13px] font-bold text-gray-700 hover:text-red-600 transition-colors"
              >
                <User className="h-5 w-5" />
                <span>Sign In</span>
              </Link>

              {/* Mobile toggle */}
              <button
                className="md:hidden p-2 text-gray-700 hover:text-red-600 transition-colors"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white shadow-lg">
            <div className="px-4 py-3 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="block py-3 px-3 text-[14px] font-extrabold text-gray-900 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors uppercase"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/auth"
                className="flex items-center gap-2 py-3 px-3 text-[14px] font-bold text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <User className="h-5 w-5" />
                Sign In
              </Link>
            </div>
          </div>
        )}
      </header>

      <CartDrawer />
    </>
  )
}

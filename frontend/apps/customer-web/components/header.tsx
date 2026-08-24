"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { Menu, X, User, ShoppingCart } from "lucide-react"
import { Button } from "@mfish/ui"
import { useCart } from "./cart-context"
import { useAuthModal } from "@/components/auth-modal-context"
import { useRouter } from "next/navigation"
import { CartDrawer } from "./cart-drawer"
import { cn } from "@/lib/utils"

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { cart, setIsOpen } = useCart()
  const { openModal, logout, isAuthenticated, user } = useAuthModal()
  const [userMenuOpen, setUserMenuOpen] = useState(false)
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
            <Link href="/" className="shrink-0 flex items-center">
              <div className="relative w-[140px] h-[45px] md:w-[180px] md:h-[60px]">
                <Image
                  src="/logo2.png"
                  alt="m-FISH Logo"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            </Link>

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

              {/* Sign In / User Profile */}
              {isAuthenticated && user ? (
                <div className="hidden sm:flex items-center gap-2 relative">
                  <button
                    onClick={() => setUserMenuOpen(v => !v)}
                    className="flex items-center gap-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-full pl-1 pr-3 py-1 transition-colors"
                  >
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-black shrink-0"
                      style={{ background: "#EA3E28" }}
                    >
                      {user.avatar}
                    </div>
                    <span className="text-[13px] font-bold text-gray-800">{user.name.split(" ")[0]}</span>
                  </button>
                  {userMenuOpen && (
                    <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50">
                      <div className="px-4 py-2 border-b border-gray-100 mb-1">
                        <p className="text-xs font-black text-gray-900 truncate">{user.name}</p>
                        <p className="text-[11px] text-gray-400 truncate">{user.email}</p>
                      </div>
                      <Link
                        href="/account"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        Account & Orders
                      </Link>
                      <button
                        onClick={() => { logout(); setUserMenuOpen(false) }}
                        className="w-full text-left px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50 transition-colors border-t border-gray-100"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => openModal("signin")}
                  className="hidden sm:flex items-center gap-2 text-[13px] font-bold text-gray-700 hover:text-red-600 transition-colors"
                >
                  <User className="h-5 w-5" />
                  <span>Sign In</span>
                </button>
              )}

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
              {isAuthenticated && user ? (
                <>
                  <div className="flex items-center gap-3 px-3 py-3 border-b border-gray-100 mb-1">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-black" style={{ background: "#EA3E28" }}>
                      {user.avatar}
                    </div>
                    <div>
                      <p className="text-sm font-black text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                    </div>
                  </div>
                  <button
                    className="flex items-center gap-2 py-3 px-3 w-full text-left text-[14px] font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    onClick={() => { logout(); setIsMobileMenuOpen(false) }}
                  >
                    <User className="h-5 w-5" />
                    Sign Out
                  </button>
                </>
              ) : (
                <button
                  className="flex items-center gap-2 py-3 px-3 w-full text-left text-[14px] font-bold text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  onClick={() => { openModal("signin"); setIsMobileMenuOpen(false) }}
                >
                  <User className="h-5 w-5" />
                  Sign In
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <CartDrawer />
    </>
  )
}

"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter, usePathname } from "next/navigation"
import {
  ShoppingCart,
  MapPin,
  Menu,
  X,
  ArrowRight,
  Check,
  ChevronDown,
} from "lucide-react"
import { useCart } from "./cart-context"
import { useAuthModal } from "@/components/auth-modal-context"
import { cn } from "@/lib/utils"

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isAddressOpen, setIsAddressOpen] = useState(false)
  const [isPartnerOpen, setIsPartnerOpen] = useState(false)
  const [deliveryAddress, setDeliveryAddress] = useState("")
  const [draftAddress, setDraftAddress] = useState("")
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const partnerRef = useRef<HTMLDivElement>(null)
  const addressRef = useRef<HTMLDivElement>(null)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const { cart, setIsOpen } = useCart()
  const { openModal, logout, isAuthenticated, user } = useAuthModal()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    setIsMobileMenuOpen(false)
    setIsPartnerOpen(false)
    setIsAddressOpen(false)
    setUserMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    const saved = localStorage.getItem("mfish-delivery-address")
    if (saved) {
      setDeliveryAddress(saved)
      setDraftAddress(saved)
    }

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15)
    }
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node
      if (partnerRef.current && !partnerRef.current.contains(target)) {
        setIsPartnerOpen(false)
      }
      if (addressRef.current && !addressRef.current.contains(target)) {
        setIsAddressOpen(false)
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserMenuOpen(false)
      }
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsPartnerOpen(false)
        setIsAddressOpen(false)
        setUserMenuOpen(false)
        setIsMobileMenuOpen(false)
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)
    return () => {
      window.removeEventListener("scroll", handleScroll)
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [])

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = draftAddress.trim()
    if (!clean) return
    setDeliveryAddress(clean)
    localStorage.setItem("mfish-delivery-address", clean)
    setIsAddressOpen(false)
    router.push(`/menu?address=${encodeURIComponent(clean)}`)
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-200 bg-[#FCF9F2]",
        isScrolled
          ? "shadow-sm border-b border-gray-200/80 backdrop-blur-md bg-[#FCF9F2]/95 py-2"
          : "py-3 border-b border-gray-100"
      )}
    >
      <div className="max-w-[1280px] mx-auto px-3 sm:px-4 md:px-8">
        <div className="flex items-center justify-between h-[60px] sm:h-[72px] gap-2">
          {/* Left: Official M-FISH Logo + User Delivery Location Input */}
          <div className="flex items-center gap-2 sm:gap-5 min-w-0">
            <Link href="/" className="shrink-0 flex items-center">
              <div className="relative w-[132px] h-[42px] min-[375px]:w-[150px] min-[375px]:h-[48px] sm:w-[215px] sm:h-[66px]">
                <Image
                  src="/logo2.png"
                  alt="M-Fish"
                  fill
                  className="object-contain object-left"
                  priority
                />
              </div>
            </Link>

            {/* User Delivery Location Pill */}
            <div ref={addressRef} className="relative hidden md:block">
              <button
                type="button"
                onClick={() => {
                  setIsAddressOpen((v) => !v)
                  setIsPartnerOpen(false)
                  setUserMenuOpen(false)
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-gray-200 text-gray-800 text-xs font-bold hover:border-[#EA3E28] transition-all shadow-xs max-w-[230px]"
              >
                <MapPin className="w-3.5 h-3.5 text-[#EA3E28] shrink-0" />
                <span className="truncate">
                  {deliveryAddress || "Set delivery address"}
                </span>
              </button>

              {isAddressOpen && (
                <form
                  onSubmit={handleSaveAddress}
                  className="absolute left-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-stone-200 p-3 z-50"
                >
                  <label className="block text-[11px] font-bold text-gray-500 mb-1.5">
                    Where should we deliver?
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={draftAddress}
                      onChange={(e) => setDraftAddress(e.target.value)}
                      placeholder="Enter street or area..."
                      className="flex-1 h-9 px-3 rounded-xl bg-[#FCF9F2] border border-stone-200 text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:border-[#EA3E28] focus:outline-none"
                      autoFocus
                    />
                    <button
                      type="submit"
                      aria-label="Save delivery address"
                      className="h-9 px-3 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white text-xs font-bold inline-flex items-center justify-center shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Center Customer Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7 text-[13px] font-bold text-gray-700">
            <Link
              href="/menu"
              className={cn(
                "hover:text-[#EA3E28] transition-colors",
                pathname === "/menu" && "text-[#EA3E28]"
              )}
            >
              Menu
            </Link>
            <Link
              href="/order"
              className={cn(
                "hover:text-[#EA3E28] transition-colors",
                pathname === "/order" && "text-[#EA3E28]"
              )}
            >
              Track Order
            </Link>

            {/* Partner Dropdown */}
            <div ref={partnerRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsPartnerOpen((v) => !v)
                  setIsAddressOpen(false)
                  setUserMenuOpen(false)
                }}
                className={cn(
                  "inline-flex items-center gap-1 hover:text-[#EA3E28] transition-colors",
                  (isPartnerOpen || pathname.startsWith("/riders")) && "text-[#EA3E28]"
                )}
              >
                <span>Partner</span>
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 transition-transform duration-150",
                    isPartnerOpen && "rotate-180"
                  )}
                />
              </button>

              {isPartnerOpen && (
                <div className="absolute left-0 mt-3 w-64 bg-white rounded-2xl shadow-lg border border-stone-200/90 p-2 z-50 space-y-1">
                  <Link
                    href="/riders"
                    onClick={() => setIsPartnerOpen(false)}
                    className="block px-3.5 py-2.5 rounded-xl hover:bg-[#FCF9F2] transition-colors group"
                  >
                    <span className="block text-sm font-bold text-gray-950 group-hover:text-[#EA3E28] transition-colors">
                      Riders
                    </span>
                    <span className="block text-xs font-normal text-gray-500 mt-0.5">
                      Apply to deliver &amp; earn flexibly
                    </span>
                  </Link>
                  <Link
                    href="/riders/how-it-works"
                    onClick={() => setIsPartnerOpen(false)}
                    className="block px-3.5 py-2.5 rounded-xl hover:bg-[#FCF9F2] transition-colors group"
                  >
                    <span className="block text-sm font-bold text-gray-950 group-hover:text-[#EA3E28] transition-colors">
                      How Riding Works
                    </span>
                    <span className="block text-xs font-normal text-gray-500 mt-0.5">
                      Rider story, gear &amp; onboarding steps
                    </span>
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/why-mfish"
              className={cn(
                "hover:text-[#EA3E28] transition-colors",
                pathname === "/why-mfish" && "text-[#EA3E28]"
              )}
            >
              Why M-Fish
            </Link>
            <Link
              href="/faqs"
              className={cn(
                "hover:text-[#EA3E28] transition-colors",
                pathname === "/faqs" && "text-[#EA3E28]"
              )}
            >
              FAQs
            </Link>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-full bg-white border border-gray-200 text-gray-800 text-xs font-bold hover:border-[#EA3E28] hover:bg-gray-50 transition-all shadow-xs relative"
            >
              <ShoppingCart className="w-3.5 h-3.5 text-gray-700" />
              <span className="hidden sm:inline">Cart ({cart.itemCount})</span>
              <span className="sr-only">Cart ({cart.itemCount})</span>
              {cart.itemCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#EA3E28] absolute -top-0.5 -right-0.5" />
              )}
            </button>

            {isAuthenticated && user ? (
              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen((v) => !v)
                    setIsPartnerOpen(false)
                    setIsAddressOpen(false)
                  }}
                  className="flex items-center gap-2 bg-white hover:bg-gray-50 border border-gray-200 rounded-full pl-1 pr-2.5 py-1 transition-all"
                >
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[11px] font-black shrink-0 bg-[#EA3E28]">
                    {user.avatar || user.name?.charAt(0) || "U"}
                  </div>
                  <span className="text-xs font-bold text-gray-800 max-w-[80px] truncate hidden sm:inline">
                    {user.name?.split(" ")[0]}
                  </span>
                </button>

                {userMenuOpen && (
                  <div className="absolute top-full right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-100 mb-1">
                      <p className="text-xs font-black text-gray-900 truncate">{user.name}</p>
                      <p className="text-[11px] text-gray-400 truncate">{user.email}</p>
                    </div>
                    <Link
                      href="/account"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Account &amp; Profile
                    </Link>
                    <Link
                      href="/order"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Track My Orders
                    </Link>
                    <button
                      onClick={() => {
                        logout()
                        setUserMenuOpen(false)
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-bold text-[#EA3E28] hover:bg-red-50 transition-colors border-t border-gray-100"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openModal("signin")}
                className="hidden sm:inline-flex text-xs font-bold text-gray-800 hover:text-[#EA3E28] px-2.5 py-1.5 transition-colors"
              >
                Sign In
              </button>
            )}

            <Link
              href="/menu"
              className="hidden sm:inline-flex items-center gap-1.5 bg-[#EA3E28] hover:bg-[#D32F1E] text-white text-xs font-black px-4 sm:px-5 py-2.5 rounded-full transition-all shadow-md shadow-red-500/20"
            >
              <span>Order Now</span>
              <ArrowRight className="w-3 h-3 text-white" />
            </Link>

            <button
              type="button"
              className="lg:hidden p-2 text-gray-700 hover:text-[#EA3E28] rounded-full shrink-0"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[60px] sm:top-[72px] bottom-0 z-[60] flex flex-col bg-[#FCF9F2] border-t border-gray-200/80 shadow-2xl shadow-stone-900/10">
          <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-5">
            <form onSubmit={handleSaveAddress} className="flex items-center gap-2 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-sm">
              <MapPin className="ml-1 w-4 h-4 text-[#EA3E28] shrink-0" />
              <input
                type="text"
                value={draftAddress}
                onChange={(e) => setDraftAddress(e.target.value)}
                placeholder="Set delivery address..."
                className="min-w-0 flex-1 h-9 px-1 bg-transparent text-sm font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none"
              />
              <button
                type="submit"
                className="h-9 px-4 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white text-xs font-bold shrink-0"
              >
                Go
              </button>
            </form>

            <div className="flex flex-col divide-y divide-stone-200/80 border-y border-stone-200/80">
            <Link
              href="/menu"
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-3 text-sm font-bold text-gray-800 hover:text-[#EA3E28] flex items-center justify-between"
            >
              <span>Menu</span>
              <span className="text-xs text-[#EA3E28]">Order →</span>
            </Link>
            <Link
              href="/order"
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-3 text-sm font-bold text-gray-800 hover:text-[#EA3E28]"
            >
              Track Order
            </Link>
            </div>

            <div className="rounded-2xl bg-white border border-stone-200 p-3.5">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                Partner
              </span>
              <Link
                href="/riders"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-1 text-sm font-bold text-gray-800 hover:text-[#EA3E28]"
              >
                Riders
              </Link>
              <Link
                href="/riders/how-it-works"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-1 text-sm font-bold text-gray-800 hover:text-[#EA3E28]"
              >
                How Riding Works
              </Link>
            </div>

            <div className="flex flex-col divide-y divide-stone-200/80 border-y border-stone-200/80">
              <Link
                href="/why-mfish"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-3 text-sm font-bold text-gray-800 hover:text-[#EA3E28]"
              >
                Why M-Fish
              </Link>
              <Link
                href="/faqs"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-3 text-sm font-bold text-gray-800 hover:text-[#EA3E28]"
              >
                FAQs
              </Link>
            </div>
            {!isAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false)
                  openModal("signin")
                }}
                className="text-left text-sm font-bold text-[#EA3E28]"
              >
                Sign In / Create Account
              </button>
            )}
          </div>
          <div className="shrink-0 border-t border-gray-200 bg-[#FCF9F2] px-4 sm:px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <Link
              href="/menu"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full min-h-12 py-3 rounded-xl bg-[#EA3E28] hover:bg-[#D32F1E] text-white font-black text-sm flex items-center justify-center gap-2 shadow-md shadow-red-500/20"
            >
              <span>Start Your Order</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

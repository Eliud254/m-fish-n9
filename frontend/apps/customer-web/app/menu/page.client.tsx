"use client"

import { useSearchParams, useRouter } from "next/navigation"
import { Suspense, useState, useRef, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  MapPin, ChevronDown, Clock, Search, Fish,
  Flame, Leaf, ShoppingBag, X, ChevronRight, Home,
  BookOpen, LogIn, CookingPot, Utensils, Waves, Salad,
  Box, Tag, User, Bell, ShoppingCart, Plus, Minus,
  Pizza, Sandwich, Coffee, GlassWater, Wine, Beef,
  Soup, Apple, Shell, Package, ChevronUp
} from "lucide-react"
import { useCart } from "@/components/cart-context"
import { useAuthModal } from "@/components/auth-modal-context"
import { CartDrawer } from "@/components/cart-drawer"
import { AddressAutocomplete } from "@/components/address-autocomplete"
import { productsApi } from "@/lib/api"
import { ItemModal } from "@/components/item-modal"
import { ProductCard } from "@/components/product-card"

// ─── Brand ───────────────────────────────────────────────────────────────────
const BRAND = "#EA3E28"
const BRAND_D = "#d63420"
const BRAND_L = "#FFF2F0"

// ─── Sidebar nav items ───────────────────────────────────────────────────────
const NAV = [
  { label: "Home", icon: Home, key: null },
  { label: "Fish & Ugali", icon: Utensils, key: "Fish & Ugali" },
  { label: "Fish & Chips", icon: Flame, key: "Fish & Chips" },
  { label: "Fish & Rice", icon: CookingPot, key: "Fish & Rice" },
  { label: "Fish & Chapati", icon: Waves, key: "Fish & Chapati" },
  { label: "Fish & Potatoes", icon: Leaf, key: "Fish & Potatoes" },
  { label: "African Staples", icon: Apple, key: "African Staples" },
  { label: "Fish Pizza", icon: Pizza, key: "Fish Pizza" },
  { label: "Fish Burgers", icon: Sandwich, key: "Fish Burgers" },
  { label: "Fish Wraps", icon: Package, key: "Fish Wraps" },
  { label: "Fish Pasta", icon: Box, key: "Fish Pasta" },
  { label: "Fish Soups", icon: Soup, key: "Fish Soups" },
  { label: "Fish Salads", icon: Salad, key: "Fish Salads" },
  { label: "Fish Snacks", icon: Tag, key: "Fish Snacks" },
  { label: "Whole Fish", icon: Fish, key: "Whole Fish" },
  { label: "Fish Platters", icon: Shell, key: "Fish Platters" },
]

// ─── Horizontal category chips ────────────────────────────────────────────────
const CHIPS = [
  { label: "Fish & Ugali", emoji: "🍲" },
  { label: "Fish & Chips", emoji: "🍟" },
  { label: "Fish & Rice", emoji: "🍚" },
  { label: "Fish & Chapati", emoji: "🫓" },
  { label: "Fish & Potatoes", emoji: "🥔" },
  { label: "African Staples", emoji: "🥔" },
  { label: "Fish Pizza", emoji: "🍕" },
  { label: "Fish Burgers", emoji: "🍔" },
  { label: "Fish Wraps", emoji: "🌯" },
  { label: "Fish Pasta", emoji: "🍝" },
  { label: "Fish Soups", emoji: "🥣" },
  { label: "Fish Salads", emoji: "🥗" },
  { label: "Fish Snacks", emoji: "🍡" },
  { label: "Whole Fish", emoji: "🐟" },
  { label: "Fish Platters", emoji: "🦪" },
]

const DRINKS = [
  { id: "d1", name: "Coca-Cola", price: 80, desc: "Ice-cold classic Coke", image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80" },
  { id: "d2", name: "Fanta Orange", price: 80, desc: "Refreshing citrus fizz", image: "https://images.unsplash.com/photo-1622240506921-042a4e71c172?w=400&q=80" },
  { id: "d3", name: "Sprite", price: 80, desc: "Crisp lemon-lime soda", image: "https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?w=400&q=80" },
  { id: "d4", name: "Mineral Water", price: 60, desc: "Still spring water 500ml", image: "https://images.unsplash.com/photo-1559839914-17aae19cb548?w=400&q=80" },
  { id: "d5", name: "Fresh Mango Juice", price: 150, desc: "Freshly squeezed mango", image: "https://images.unsplash.com/photo-1622597467836-f38240662c8b?w=400&q=80" },
  { id: "d6", name: "Fresh Passion Juice", price: 150, desc: "Tropical passion fruit", image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400&q=80" },
  { id: "d7", name: "Dawa Special", price: 200, desc: "Ginger, lime & honey", image: "https://images.unsplash.com/photo-1597403491447-3ab08f8e445f?w=400&q=80" },
  { id: "d8", name: "Tusker Beer", price: 250, desc: "Kenya's favourite lager", image: "https://images.unsplash.com/photo-1614316311893-6ce7f86445f0?w=400&q=80" },
  { id: "d9", name: "White Cap Lager", price: 250, desc: "Crisp & refreshing lager", image: "https://images.unsplash.com/photo-1614316311893-6ce7f86445f0?w=400&q=80" },
  { id: "d10", name: "Coconut Water", price: 120, desc: "Natural electrolytes", image: "https://images.unsplash.com/photo-1595988220675-520ef22a9446?w=400&q=80" },
  { id: "d11", name: "Tamarind Juice", price: 130, desc: "Sweet & tangy coastal drink", image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&q=80" },
  { id: "d12", name: "Masala Chai", price: 100, desc: "Spiced tea with milk", image: "https://images.unsplash.com/photo-1576092768241-dec231879bfc?w=400&q=80" },
  { id: "d13", name: "Fresh Apple Juice", price: 150, desc: "Fresh pressed green apples", image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400&q=80" },
  { id: "d14", name: "Pineapple & Mint", price: 160, desc: "Tropical sweet & refreshing", image: "https://images.unsplash.com/photo-1550426735-c33c7ccfa89c?w=400&q=80" },
  { id: "d15", name: "Strawberry Shake", price: 250, desc: "Creamy strawberry milkshake", image: "https://images.unsplash.com/photo-1572490122747-3968b75bb827?w=400&q=80" },
  { id: "d16", name: "Vanilla Shake", price: 250, desc: "Classic rich vanilla shake", image: "https://images.unsplash.com/photo-1572490122747-3968b75bb827?w=400&q=80" },
  { id: "d17", name: "Chocolate Shake", price: 250, desc: "Decadent chocolate milkshake", image: "https://images.unsplash.com/photo-1572490122747-3968b75bb827?w=400&q=80" },
  { id: "d18", name: "Fresh Cold Milk", price: 100, desc: "Chilled fresh dairy milk", image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&q=80" },
]

// ─── Stores data ─────────────────────────────────────────────────────────────
const STORES = [
  {
    id: 1,
    name: "Lake Victoria Fresh Market",
    cuisine: "Whole fish • Fish & Ugali • Fillets",
    rating: 4.8, reviews: "200+", time: "18–30 min", delivery: "KSh 0",
    badge: "Top Pick", image: "/fish_ugali.jpg", tag: "🐟 Tilapia Specialist",
    keywords: ["fish & ugali", "whole fish", "fish & rice", "african staples"],
  },
  {
    id: 2,
    name: "Ocean Bay Seafood Grill",
    cuisine: "Grilled whole fish • Fish platters • Soups",
    rating: 4.6, reviews: "200+", time: "22–35 min", delivery: "KSh 0",
    badge: "Popular", image: "/fish_platter.jpg", tag: "🔥 Best Grilled",
    keywords: ["whole fish", "fish platters", "fish soups", "fish salads"],
  },
  {
    id: 3,
    name: "Mama Odhiambo's Kitchen",
    cuisine: "Fish & Ugali • Chapati • African Staples",
    rating: 4.9, reviews: "200+", time: "15–25 min", delivery: "KSh 50",
    badge: "Favourite", image: "/coastal_rice.jpg", tag: "❤️ Community Favourite",
    keywords: ["fish & ugali", "fish & chapati", "african staples", "fish & potatoes"],
  },
  {
    id: 4,
    name: "The Pizza & Burger Joint",
    cuisine: "Fish Pizza • Fish Burgers • Fish Wraps",
    rating: 4.5, reviews: "200+", time: "25–40 min", delivery: "KSh 0",
    badge: null, image: "/fish_pizza.jpg", tag: "🍕 Pizza & Burgers",
    keywords: ["fish pizza", "fish burgers", "fish wraps"],
  },
  {
    id: 5,
    name: "Coastal Bites & Co.",
    cuisine: "Fish Snacks • Samosas • Spring Rolls • Skewers",
    rating: 4.7, reviews: "200+", time: "20–35 min", delivery: "KSh 80",
    badge: null, image: "/fish_burger.jpg", tag: "🍢 Snacks & Bites",
    keywords: ["fish snacks", "fish burgers", "fish wraps"],
  },
  {
    id: 6,
    name: "Nairobi Fish Fry House",
    cuisine: "Crispy Fish & Chips • Rice • Pasta",
    rating: 4.4, reviews: "200+", time: "20–30 min", delivery: "KSh 0",
    badge: "Deals", image: "/fish_chips.jpg", tag: "🍟 Crispy & Hot",
    keywords: ["fish & chips", "fish & rice", "fish pasta"],
  },
  {
    id: 7,
    name: "The Smoked Fish Co.",
    cuisine: "Cold-smoked salmon • Trout • Gift packs",
    rating: 4.6, reviews: "200+", time: "30–45 min", delivery: "KSh 100",
    badge: null, image: "/fish_platter.jpg", tag: "🌿 Artisan Smoked",
    keywords: ["whole fish", "fish platters", "fish salads"],
  },
  {
    id: 8,
    name: "Fresh Haul Family Packs",
    cuisine: "Fish Platters • Whole Fish • Fish & Ugali bundles",
    rating: 4.5, reviews: "200+", time: "20–35 min", delivery: "KSh 0",
    badge: "Value", image: "/fish_platter.jpg", tag: "📦 Family Value",
    keywords: ["fish platters", "whole fish", "fish & ugali"],
  },
  {
    id: 9,
    name: "Green Catch Health Bar",
    cuisine: "Fish Salads • Fish Soups • Steamed fish",
    rating: 4.7, reviews: "200+", time: "20–30 min", delivery: "KSh 60",
    badge: null, image: "/coastal_rice.jpg", tag: "🥗 Eat Clean",
    keywords: ["fish salads", "fish soups", "fish & potatoes"],
  },
]

// ─── Star renderer ────────────────────────────────────────────────────────────
function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <svg key={i} className={`w-3 h-3 ${i <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200"}`} viewBox="0 0 24 24">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </span>
  )
}

// ─── Sidebar ─────────────────────────────────────────────────────────────────
function Sidebar({ active, setActive, openModal, user, isAuthenticated, logout }: {
  active: string | null
  setActive: (v: string | null) => void
  openModal: (v?: any, initialRole?: any) => void
  user: any
  isAuthenticated: boolean
  logout: () => void
}) {
  const [collapsed, setCollapsed] = useState(false)
  return (
    <aside className="hidden md:flex flex-col w-[210px] xl:w-[230px] shrink-0">
      <nav className="sticky top-[70px] flex flex-col gap-0.5 pt-5 pb-10 max-h-[calc(100vh-80px)] overflow-y-auto scrollbar-hide">
        {/* Home */}
        {NAV.slice(0, 1).map(item => {
          const isActive = active === null
          const Icon = item.icon
          return (
            <button
              key={item.label}
              onClick={() => setActive(null)}
              className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 group
                ${isActive ? "text-white shadow-sm" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"}`}
              style={isActive ? { background: BRAND } : {}}
            >
              <Icon className={`w-5 h-5 shrink-0 transition-colors ${isActive ? "text-white" : "text-gray-400 group-hover:text-gray-600"}`} />
              <span className="truncate">{item.label}</span>
            </button>
          )
        })}

        {/* Divider with collapse toggle */}
        <div className="my-2 flex items-center gap-2">
          <div className="flex-1 border-t border-gray-200" />
          <button
            onClick={() => setCollapsed(c => !c)}
            className="text-[10px] font-bold text-gray-400 hover:text-gray-600 flex items-center gap-0.5 transition-colors"
          >
            {collapsed ? <><ChevronUp className="w-3 h-3 rotate-180" /> Show</> : <><ChevronUp className="w-3 h-3" /> Hide</>}
          </button>
        </div>

        {/* Category label */}
        {!collapsed && (
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-3 mb-1">Menu Categories</p>
        )}

        {/* All 15 menu categories */}
        {!collapsed && NAV.slice(1).map(item => {
          const isActive = active === item.key
          const Icon = item.icon
          return (
            <button
              key={item.label}
              onClick={() => setActive(isActive ? null : item.key)}
              className={`flex items-center gap-3 w-full text-left px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-150 group
                ${isActive ? "text-white shadow-sm" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"}`}
              style={isActive ? { background: BRAND } : {}}
            >
              <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? "text-white" : "text-gray-400 group-hover:text-gray-600"}`} />
              <span className="truncate text-[13px]">{item.label}</span>
            </button>
          )
        })}

        {/* Divider */}
        <div className="my-3 border-t border-gray-200" />

        {/* Browse All */}
        <button
          onClick={() => setActive(null)}
          className="flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all"
        >
          <BookOpen className="w-5 h-5 text-gray-400" />
          Browse All
        </button>

        {/* User / Sign In */}
        {isAuthenticated && user ? (
          <div className="mt-2 mx-1 rounded-2xl border border-gray-100 bg-gray-50 p-3 space-y-2.5">
            {/* Avatar + name */}
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-black shrink-0 shadow-sm"
                style={{ background: BRAND }}
              >
                {user.avatar}
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-black text-gray-900 leading-tight truncate">{user.name}</p>
                <p className="text-[11px] text-gray-400 truncate">{user.email}</p>
              </div>
            </div>
            {/* Sign out */}
            <button
              onClick={logout}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-bold text-red-500 bg-red-50 hover:bg-red-100 transition-colors"
            >
              <LogIn className="w-3.5 h-3.5 rotate-180" />
              Sign Out
            </button>
          </div>
        ) : (
          <button
            onClick={() => openModal("signin")}
            className="flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all"
          >
            <LogIn className="w-5 h-5 text-gray-400" />
            Sign in or Register
          </button>
        )}
      </nav>
    </aside>
  )
}

// ─── Main content ─────────────────────────────────────────────────────────────
function MenuContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const address = searchParams.get("address") || "Your location"
  const { cart, addToCart, setIsOpen: setCartOpen } = useCart()
  const { openModal, isAuthenticated, user, logout } = useAuthModal()

  const [active, setActive] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [addrOpen, setAddrOpen] = useState(false)
  const addrRef = useRef<HTMLDivElement>(null)

  const [mealsList, setMealsList] = useState<any[]>([])
  const [loadingProducts, setLoadingProducts] = useState(true)

  // Close dropdown when clicking outside
  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (addrRef.current && !addrRef.current.contains(e.target as Node)) {
        setAddrOpen(false)
      }
    }
    if (addrOpen) document.addEventListener("mousedown", onOutside)
    return () => document.removeEventListener("mousedown", onOutside)
  }, [addrOpen])

const DEFAULT_MEALS = [
  { id: "m1", label: "Wet Fry Whole Tilapia & Ugali", price: "KSh 650", priceValue: 650, image: "/fish_ugali.jpg", tag: "Best Seller", desc: "Fresh Lake Victoria Tilapia simmered in rich tomato, onion & herb gravy with soft white ugali & kachumbari.", category: "Fish & Ugali" },
  { id: "m2", label: "Dry Fry Whole Tilapia & Chips", price: "KSh 700", priceValue: 700, image: "/fish_chips.jpg", tag: "Popular", desc: "Crispy deep-fried whole Tilapia served with golden hand-cut fries and tangy tartar sauce.", category: "Fish & Chips" },
  { id: "m3", label: "Grilled Fish & Coconut Rice", price: "KSh 750", priceValue: 750, image: "/coastal_rice.jpg", tag: "Chef Choice", desc: "Charcoal grilled fish marinated in lemon spices served with fragrant coastal coconut rice.", category: "Fish & Rice" },
  { id: "m4", label: "Crispy Omena & Soft Chapati", price: "KSh 450", priceValue: 450, image: "/fish_burger.jpg", tag: "Value Meal", desc: "Spiced Lake Victoria Omena sautéed with onions and bell peppers served with 2 hot chapatis.", category: "Fish & Chapati" },
  { id: "m5", label: "Lake Victoria Whole Fish Platter", price: "KSh 1,200", priceValue: 1200, image: "/fish_platter.jpg", tag: "Family Pack", desc: "Large jumbo whole Tilapia with ugali, chips, extra kachumbari & tartar dip.", category: "Fish Platters" },
  { id: "m6", label: "Smoked Salmon & Fresh Salad", price: "KSh 850", priceValue: 850, image: "/fish_pizza.jpg", tag: "Fresh", desc: "Artisanal cold-smoked salmon slices over crisp garden greens and lemon dressing.", category: "Fish Salads" },
]

  useEffect(() => {
    async function loadProducts() {
      try {
        const fetched = await productsApi.getAll()
        if (Array.isArray(fetched) && fetched.length > 0) {
          const mapped = fetched.map((p: any) => ({
            id: p.id,
            label: p.name,
            price: `KSh ${Number(p.price).toLocaleString()}`,
            priceValue: Number(p.price),
            image: p.image || "/fish_ugali.jpg",
            tag: p.popular ? "Popular" : null,
            desc: p.description || "",
            category: p.category || "Fish & Ugali",
          }))
          setMealsList(mapped)
        } else {
          setMealsList(DEFAULT_MEALS)
        }
      } catch (err) {
        console.error("Error fetching live products:", err)
        setMealsList(DEFAULT_MEALS)
      } finally {
        setLoadingProducts(false)
      }
    }
    loadProducts()
  }, [])

  const filteredFeatured = mealsList.filter(item => {
    const catOk = active
      ? item.category.toLowerCase() === active.toLowerCase() || item.category.toLowerCase().includes(active.toLowerCase())
      : true
    const qOk = query
      ? item.label.toLowerCase().includes(query.toLowerCase()) || item.desc.toLowerCase().includes(query.toLowerCase())
      : true
    return catOk && qOk
  })

  const filtered = STORES.filter(s => {
    const catOk = active
      ? s.keywords.some(k => k.toLowerCase().includes(active.toLowerCase()))
      : true
    const qOk = query
      ? s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.cuisine.toLowerCase().includes(query.toLowerCase())
      : true
    return catOk && qOk
  })

  // Current section label for heading
  const sectionLabel = active
    ? (NAV.find(n => n.key === active)?.label ?? active)
    : "Markets & Restaurants near you"

  return (
    <div className="min-h-screen" style={{ background: "#f5f5f5" }}>
      {/* ── Top Header (DoorDash style) ──────────────────────────── */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 md:px-6 h-[70px] flex items-center justify-between gap-4">

          {/* Left: Logo & Search */}
          <div className="flex items-center gap-6 flex-1 min-w-0">
            <Link href="/" className="shrink-0 flex items-center">
              <div className="relative w-[100px] h-[36px] md:w-[120px] md:h-[40px]">
                <Image src="/logo2.png" alt="m-FISH Logo" fill className="object-contain" priority />
              </div>
            </Link>

            {/* Search */}
            <div className="hidden lg:flex flex-1 items-center gap-2 bg-gray-100 rounded-full px-4 py-2.5 max-w-[400px] transition-colors focus-within:bg-gray-200/50">
              <Search className="w-4 h-4 text-gray-500 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search m-FISH menu"
                className="bg-transparent flex-1 outline-none text-sm text-gray-900 placeholder-gray-500 font-bold min-w-0"
              />
              {query && (
                <button onClick={() => setQuery("")} className="shrink-0 text-gray-400 hover:text-gray-600">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Middle: Address & Toggle */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            {/* Address pill + dropdown */}
            <div ref={addrRef} className="relative shrink-0">
              <button
                onClick={() => setAddrOpen(v => !v)}
                className="flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-bold text-gray-800 bg-gray-100 hover:bg-gray-200 transition-colors max-w-[220px]"
              >
                <MapPin className="w-4 h-4 shrink-0 text-gray-900" />
                <span className="truncate">{address}</span>
                <ChevronDown
                  className="w-4 h-4 shrink-0 text-gray-900 transition-transform duration-200"
                  style={{ transform: addrOpen ? "rotate(180deg)" : "none" }}
                />
              </button>

              {/* Dropdown */}
              {addrOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-[calc(100%+8px)] z-50 w-[360px] bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 animate-fadeIn">
                  <p className="text-sm font-extrabold text-gray-900 mb-3">Change delivery address</p>

                  <div className="border-2 rounded-xl overflow-hidden transition-colors focus-within:border-[#EA3E28]" style={{ borderColor: "#e5e7eb" }}>
                    <AddressAutocomplete
                      placeholder="Search for your address..."
                      countryCode="ke"
                      variant="compact"
                      autoFocus
                      onSelect={(addr) => {
                        setAddrOpen(false)
                        router.push(`/menu?address=${encodeURIComponent(addr)}`)
                      }}
                      className="px-3"
                      inputClassName="h-10 text-sm text-gray-900 placeholder-gray-400"
                    />
                  </div>

                  <button onClick={() => openModal("signin")} className="mt-3 flex items-center gap-2 w-full text-left bg-gray-100 hover:bg-gray-200 transition-colors rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-700">
                    <User className="w-4 h-4 text-gray-500" />
                    Sign in for saved addresses
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center bg-gray-100 rounded-full p-1 shrink-0">
              <div className="px-4 py-1.5 rounded-full bg-white text-gray-900 shadow-sm text-sm font-bold cursor-default">
                Delivery Only
              </div>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/order"
              className="hidden sm:flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-colors"
            >
              <Package className="w-4 h-4 text-red-600" />
              Track Order
            </Link>

            <button
              onClick={() => setCartOpen(true)}
              className="flex items-center gap-2 px-3 md:px-4 py-2 rounded-full text-white font-bold transition-colors shadow-sm hover:opacity-90"
              style={{ background: BRAND }}
            >
              <ShoppingCart className="w-4 h-4 md:w-5 md:h-5" />
              <span className="text-sm">{cart.itemCount}</span>
            </button>

            <div className="hidden xl:flex items-center gap-2 ml-2">
              {isAuthenticated && user ? (
                <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-full pl-1 pr-3 py-1">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-black shrink-0"
                    style={{ background: BRAND }}
                  >
                    {user.avatar}
                  </div>
                  <span className="text-[13px] font-bold text-gray-800">{user.name.split(" ")[0]}</span>
                  <button
                    onClick={logout}
                    className="ml-1 text-[12px] font-bold text-red-400 hover:text-red-600 transition-colors"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <>
                  <button onClick={() => openModal("signin")} className="px-4 py-2 text-sm font-bold text-gray-700 hover:bg-gray-100 rounded-full transition-colors">
                    Sign In
                  </button>
                  <button onClick={() => openModal("signup")} className="px-4 py-2 text-sm font-bold text-white rounded-full transition-colors shadow-sm" style={{ background: BRAND }}>
                    Sign Up
                  </button>
                </>
              )}
            </div>
          </div>

        </div>
      </header>

      {/* ── Body: sidebar + content ───────────────────────────────── */}
      <div className="max-w-[1400px] mx-auto px-4 md:px-6 flex gap-6">
        <Sidebar active={active} setActive={setActive} openModal={openModal} user={user} isAuthenticated={isAuthenticated} logout={logout} />

        {/* ── Main scrollable area ─────────────────────────────────── */}
        <main className="flex-1 min-w-0 pb-20">

          {/* Horizontal category chips */}
          <div className="pt-5 pb-1">
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">What can we get you?</p>
            <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
              {CHIPS.map(cat => {
                const isActive = active === cat.label
                return (
                  <button
                    key={cat.label}
                    onClick={() => setActive(isActive ? null : cat.label)}
                    className="flex items-center gap-1.5 shrink-0 px-4 py-2 rounded-full border text-sm font-semibold transition-all duration-200"
                    style={isActive
                      ? { background: BRAND, color: "#fff", borderColor: BRAND, boxShadow: "0 4px 14px rgba(234,62,40,0.25)" }
                      : { background: "#fff", color: "#374151", borderColor: "#e5e7eb" }
                    }
                  >
                    <span className="text-base leading-none">{cat.emoji}</span>
                    {cat.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* ── Featured catches ──────────────────────────────────── */}
          {filteredFeatured.length > 0 && (
            <section className="mt-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-extrabold text-gray-900 tracking-tight">
                  {!active && !query ? "Today's Best Catches" : "Menu Items"}
                </h2>
                {active && (
                  <button onClick={() => setActive(null)} className="text-xs font-bold text-red-600 hover:underline">
                    Clear filter
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredFeatured.map(item => (
                  <ProductCard
                    key={item.id}
                    id={item.id}
                    name={item.label}
                    description={item.desc}
                    price={item.priceValue}
                    image={item.image}
                    tag={item.tag}
                    onAddToCart={() => setSelectedItem(item)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* ── Stores & Hubs Section ─────────────────────────────── */}
          <section className="mt-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-gray-900 tracking-tight">{sectionLabel}</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map(store => (
                <div
                  key={store.id}
                  onClick={() => setSelectedItem({
                    id: `store-${store.id}`,
                    label: store.name,
                    price: "KSh 650",
                    priceValue: 650,
                    image: store.image,
                    tag: store.tag,
                    desc: store.cuisine,
                  })}
                  className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col group cursor-pointer"
                >
                  <div className="relative h-44 w-full bg-gray-100 overflow-hidden">
                    <Image src={store.image} alt={store.name} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                    {store.badge && (
                      <span className="absolute top-3 left-3 text-white text-[11px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm" style={{ background: BRAND }}>
                        {store.badge}
                      </span>
                    )}

                    {/* DoorDash-Style Floating Circle (+) Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedItem({
                          id: `store-${store.id}`,
                          label: store.name,
                          price: "KSh 650",
                          priceValue: 650,
                          image: store.image,
                          tag: store.tag,
                          desc: store.cuisine,
                        })
                      }}
                      className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-white text-gray-900 border border-gray-200 shadow-md flex items-center justify-center hover:bg-[#EA3E28] hover:text-white hover:border-[#EA3E28] transition-all duration-200 active:scale-95 group/plus"
                      aria-label="Add meal to order"
                    >
                      <Plus className="h-4 w-4 text-gray-700 group-hover/plus:text-white transition-colors" />
                    </button>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-extrabold text-gray-900 text-base leading-tight group-hover:text-red-600 transition-colors">{store.name}</h3>
                        <div className="flex items-center gap-1 shrink-0 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
                          <Stars rating={store.rating} />
                          <span className="text-xs font-bold text-amber-800">{store.rating}</span>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 font-medium mt-1">{store.cuisine}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between text-xs text-gray-500 font-semibold">
                      <span className="flex items-center gap-1 text-gray-700">
                        <Clock className="w-3.5 h-3.5 text-gray-400" /> {store.time}
                      </span>
                      <span>Delivery: {store.delivery}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

        </main>
      </div>

      {/* Cart drawer */}
      <CartDrawer />

      {/* Item Modal */}
      {selectedItem && (
        <ItemModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onAdd={(configuredItem) => {
            addToCart(configuredItem)
            setSelectedItem(null)
          }}
        />
      )}

    </div>
  )
}

export function MenuClient() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-bold text-gray-600">Loading M-Fish Menu...</p>
        </div>
      </div>
    }>
      <MenuContent />
    </Suspense>
  )
}
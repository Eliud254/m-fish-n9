"use client"

import { Suspense, useState, useRef, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import {
  MapPin,
  ChevronDown,
  Search,
  X,
  User,
  ShoppingCart,
  Package,
  Menu,
  Plus,
  Utensils,
  Flame,
  CookingPot,
  Fish,
  Sandwich,
  Pizza,
  Shell,
  Coffee,
  LogIn,
} from "lucide-react"
import { useCart } from "@/components/cart-context"
import { useAuthModal } from "@/components/auth-modal-context"
import { CartDrawer } from "@/components/cart-drawer"
import { AddressAutocomplete } from "@/components/address-autocomplete"
import { productsApi } from "@/lib/api"
import { ItemModal } from "@/components/item-modal"
import { ProductCard } from "@/components/product-card"

const BRAND = "#EA3E28"

const CATEGORIES = [
  { label: "All dishes", icon: Utensils, key: null },
  { label: "Fish & Ugali", icon: CookingPot, key: "Fish & Ugali" },
  { label: "Fish & Chips", icon: Flame, key: "Fish & Chips" },
  { label: "Fish & Rice", icon: CookingPot, key: "Fish & Rice" },
  { label: "Whole Fish", icon: Fish, key: "Whole Fish" },
  { label: "Fish Platters", icon: Shell, key: "Fish Platters" },
  { label: "Fish Burgers", icon: Sandwich, key: "Fish Burgers" },
  { label: "Fish Pizza", icon: Pizza, key: "Fish Pizza" },
  { label: "Drinks", icon: Coffee, key: "Drinks" },
]

const DEFAULT_MEALS = [
  {
    id: "m1",
    label: "Wet Fry Whole Tilapia & Ugali",
    price: "KSh 650",
    priceValue: 650,
    image: "/fish_ugali.jpg",
    desc: "Fresh Lake Victoria tilapia simmered in rich tomato, onion, and herb gravy alongside warm white ugali and kachumbari.",
    category: "Fish & Ugali",
  },
  {
    id: "m2",
    label: "Crispy Fried Tilapia & Chips",
    price: "KSh 700",
    priceValue: 700,
    image: "/fish_chips.jpg",
    desc: "Golden deep-fried whole tilapia paired with hand-cut chips, fresh lemon, and house tartar sauce.",
    category: "Fish & Chips",
  },
  {
    id: "m3",
    label: "Coconut Swahili Fish Curry & Rice",
    price: "KSh 750",
    priceValue: 750,
    image: "/coastal_rice.jpg",
    desc: "Tender boneless fillets simmered in spiced coastal coconut cream over fragrant steamed rice.",
    category: "Fish & Rice",
  },
  {
    id: "m4",
    label: "Crispy Fish Fillet Burger & Fries",
    price: "KSh 550",
    priceValue: 550,
    image: "/fish_burger.jpg",
    desc: "Crunchy breaded Nile perch fillet on a toasted brioche bun with crisp lettuce, tartar sauce, and fries.",
    category: "Fish Burgers",
  },
  {
    id: "m5",
    label: "Family Samaki Feast Platter",
    price: "KSh 1,850",
    priceValue: 1850,
    image: "/fish_platter.jpg",
    desc: "Whole wet-fry and crispy tilapia with boneless perch strips, double ugali, chips, and fresh kachumbari. Serves 4.",
    category: "Fish Platters",
  },
  {
    id: "m6",
    label: "Smoked Fish & Herb Flatbread Pizza",
    price: "KSh 850",
    priceValue: 850,
    image: "/fish_pizza.jpg",
    desc: "Hand-stretched crust topped with flaked smoked fish, mozzarella, sweet peppers, and herb oil.",
    category: "Fish Pizza",
  },
]

const SIGNATURE_SPECIALS = [
  {
    id: "s1",
    label: "Pan-Seared Omena & Soft Chapati",
    priceValue: 450,
    image: "/fish_ugali.jpg",
    desc: "Crispy spiced silver cyprinid sautéed with red onions, tomatoes, and herbs, served with two warm chapatis.",
    category: "Fish & Ugali",
    prepTime: "15–20 min",
  },
  {
    id: "s2",
    label: "Grilled Whole Tilapia (Herb Crust)",
    priceValue: 850,
    image: "/fish_platter.jpg",
    desc: "Charcoal-grilled whole tilapia basted in garlic, coriander, and lemon butter until crisp on the outside.",
    category: "Whole Fish",
    prepTime: "20–30 min",
  },
  {
    id: "s3",
    label: "Boneless Nile Perch Strips & Chips",
    priceValue: 680,
    image: "/fish_chips.jpg",
    desc: "100% boneless Nile perch fingers fried crisp in clean sunflower oil with seasoned chips and tartar dip.",
    category: "Fish & Chips",
    prepTime: "15–20 min",
  },
]

const DRINKS = [
  { id: "d1", name: "Fresh Mango Juice", price: 150, desc: "Cold-pressed seasonal mango, 350ml", image: "/drinks/mango-juice.jpg" },
  { id: "d2", name: "Fresh Passion Juice", price: 150, desc: "Pressed passion fruit over ice, 350ml", image: "/drinks/passion-juice.jpg" },
  { id: "d3", name: "Tamarind Cooler", price: 130, desc: "Sweet and tangy coastal tamarind drink", image: "/drinks/tamarind-cooler.jpg" },
  { id: "d5", name: "Sprite / Fanta / Coke", price: 100, desc: "Chilled 500ml bottle", image: "/drinks/soda.jpg" },
  { id: "d6", name: "Still Mineral Water", price: 60, desc: "Chilled 500ml bottle", image: "/drinks/mineral-water.jpg" },
]

function MenuContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const queryAddr = searchParams.get("address")

  const { cart, addToCart, setIsOpen: setCartOpen } = useCart()
  const { openModal, isAuthenticated, user, logout } = useAuthModal()

  const [savedAddr, setSavedAddr] = useState("Set delivery address")
  const [active, setActive] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [addrOpen, setAddrOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [addedDrinkId, setAddedDrinkId] = useState<string | null>(null)
  const addrRef = useRef<HTMLDivElement>(null)

  const [mealsList, setMealsList] = useState<any[]>([])
  const [loadingProducts, setLoadingProducts] = useState(true)

  useEffect(() => {
    if (queryAddr) {
      setSavedAddr(queryAddr)
      localStorage.setItem("mfish-delivery-address", queryAddr)
    } else {
      const stored = localStorage.getItem("mfish-delivery-address")
      if (stored) setSavedAddr(stored)
    }
  }, [queryAddr])

  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (addrRef.current && !addrRef.current.contains(e.target as Node)) {
        setAddrOpen(false)
      }
    }
    if (addrOpen) document.addEventListener("mousedown", onOutside)
    return () => document.removeEventListener("mousedown", onOutside)
  }, [addrOpen])

  useEffect(() => {
    async function loadProducts() {
      try {
        const res: any = await productsApi.getAll()
        const fetched = Array.isArray(res) ? res : res?.results || []
        if (fetched.length > 0) {
          const mapped = fetched.map((p: any) => ({
            id: p.id,
            label: p.name,
            price: `KSh ${Number(p.price).toLocaleString()}`,
            priceValue: Number(p.price),
            image: p.image || "/fish_ugali.jpg",
            desc: p.description || "",
            category: p.category || "Fish & Ugali",
          }))
          setMealsList(mapped)
        } else {
          setMealsList(DEFAULT_MEALS)
        }
      } catch {
        setMealsList(DEFAULT_MEALS)
      } finally {
        setLoadingProducts(false)
      }
    }
    loadProducts()
  }, [])

  const matchesFilter = (item: { category?: string; label: string; desc: string }) => {
    const catOk = active
      ? (item.category || "").toLowerCase().includes(active.toLowerCase()) ||
        item.label.toLowerCase().includes(active.toLowerCase())
      : true
    const qOk = query
      ? item.label.toLowerCase().includes(query.toLowerCase()) ||
        item.desc.toLowerCase().includes(query.toLowerCase())
      : true
    return catOk && qOk
  }

  const filteredMeals = active === "Drinks" ? [] : mealsList.filter(matchesFilter)
  const filteredSpecials =
    active === "Drinks" ? [] : SIGNATURE_SPECIALS.filter(matchesFilter)
  const showDrinks = active === null || active === "Drinks" || Boolean(query)
  const filteredDrinks = DRINKS.filter((d) =>
    query
      ? d.name.toLowerCase().includes(query.toLowerCase()) ||
        d.desc.toLowerCase().includes(query.toLowerCase())
      : true
  )

  const handleQuickAddDrink = (drink: (typeof DRINKS)[number]) => {
    addToCart({
      id: drink.id,
      name: drink.name,
      price: drink.price,
      image: drink.image,
      description: drink.desc,
    })
    setAddedDrinkId(drink.id)
    setTimeout(() => setAddedDrinkId(null), 1200)
  }

  return (
    <div className="min-h-screen bg-[#FCF9F2] text-gray-900">
      {/* ─── Sticky Menu Header ───────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-[#FCF9F2]/95 backdrop-blur-md border-b border-stone-200/80">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-4 md:px-6 h-[64px] sm:h-[74px] flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Logo & Dish Search */}
          <div className="flex items-center gap-3 sm:gap-5 flex-1 min-w-0">
            <Link href="/" className="shrink-0 flex items-center">
              <div className="relative w-[112px] h-[36px] min-[375px]:w-[135px] min-[375px]:h-[42px] md:w-[165px] md:h-[50px]">
                <Image
                  src="/logo2.png"
                  alt="M-Fish"
                  fill
                  className="object-contain object-left"
                  priority
                />
              </div>
            </Link>

            <div className="hidden lg:flex flex-1 items-center gap-2 bg-white border border-stone-300 rounded-full px-4 py-2 max-w-[300px] focus-within:border-gray-950 transition-colors">
              <Search className="w-4 h-4 text-gray-400 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search dishes..."
                className="bg-transparent flex-1 outline-none text-sm text-gray-950 placeholder:text-gray-400 min-w-0"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="shrink-0 text-gray-400 hover:text-gray-700"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Middle: Delivery Address Picker */}
          <div className="hidden md:flex items-center shrink-0">
            <div ref={addrRef} className="relative">
              <button
                type="button"
                onClick={() => setAddrOpen((v) => !v)}
                className="flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-gray-800 bg-white border border-stone-200 hover:border-[#EA3E28] transition-colors max-w-[230px]"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0 text-[#EA3E28]" />
                <span className="truncate">{savedAddr}</span>
                <ChevronDown
                  className="w-3.5 h-3.5 shrink-0 text-gray-500 transition-transform duration-150"
                  style={{ transform: addrOpen ? "rotate(180deg)" : "none" }}
                />
              </button>

              {addrOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-[calc(100%+8px)] z-50 w-[340px] bg-white rounded-2xl shadow-xl border border-stone-200 p-4">
                  <p className="text-xs font-bold text-gray-950 mb-2.5">Delivery address</p>

                  <div className="border border-stone-300 rounded-xl overflow-hidden focus-within:border-gray-950 transition-colors">
                    <AddressAutocomplete
                      placeholder="Enter street, estate, or area..."
                      variant="compact"
                      autoFocus
                      onSelect={(addr) => {
                        setSavedAddr(addr)
                        localStorage.setItem("mfish-delivery-address", addr)
                        setAddrOpen(false)
                        router.push(`/menu?address=${encodeURIComponent(addr)}`)
                      }}
                      className="px-3"
                      inputClassName="h-10 text-sm text-gray-950 placeholder:text-gray-400"
                    />
                  </div>

                  {!isAuthenticated && (
                    <button
                      type="button"
                      onClick={() => {
                        setAddrOpen(false)
                        openModal("signin")
                      }}
                      className="mt-3 flex items-center gap-2 w-full text-left bg-[#FCF9F2] hover:bg-stone-100 border border-stone-200 transition-colors rounded-xl px-3 py-2 text-xs font-semibold text-gray-700"
                    >
                      <User className="w-3.5 h-3.5 text-gray-500" />
                      <span>Sign in for saved addresses</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: Links, Cart & Account */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <Link
              href="/why-mfish"
              className="hidden xl:inline-flex text-xs font-bold text-gray-700 hover:text-[#EA3E28] px-2 py-1.5 transition-colors"
            >
              Why M-Fish
            </Link>
            <Link
              href="/riders"
              className="hidden xl:inline-flex text-xs font-bold text-gray-700 hover:text-[#EA3E28] px-2 py-1.5 transition-colors"
            >
              Riders
            </Link>
            <Link
              href="/faqs"
              className="hidden xl:inline-flex text-xs font-bold text-gray-700 hover:text-[#EA3E28] px-2 py-1.5 transition-colors"
            >
              FAQs
            </Link>
            <Link
              href="/order"
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full bg-white border border-stone-200 hover:border-[#EA3E28] text-gray-800 text-xs font-bold transition-colors"
            >
              <Package className="w-3.5 h-3.5 text-[#EA3E28]" />
              <span>Track Order</span>
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="flex items-center gap-1.5 px-2.5 min-[375px]:px-4 py-2 rounded-full text-white text-xs font-bold transition-opacity hover:opacity-95"
              style={{ background: BRAND }}
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden min-[375px]:inline">Cart ({cart.itemCount})</span>
              <span className="sr-only">Cart ({cart.itemCount})</span>
            </button>

            <div className="hidden lg:flex items-center gap-2 ml-1">
              {isAuthenticated && user ? (
                <div className="flex items-center gap-2 bg-white border border-stone-200 rounded-full pl-1 pr-3 py-1">
                  <Link href="/account" className="flex items-center gap-2 hover:opacity-80">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[11px] font-bold shrink-0"
                      style={{ background: BRAND }}
                    >
                      {user.avatar || user.name?.charAt(0) || "U"}
                    </div>
                    <span className="text-xs font-bold text-gray-800">
                      {user.name?.split(" ")[0]}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="ml-1 text-[11px] font-bold text-[#EA3E28] hover:underline"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => openModal("signin")}
                  className="px-3 py-2 text-xs font-bold text-gray-800 hover:text-[#EA3E28] transition-colors"
                >
                  Sign In
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle menu navigation"
              className="xl:hidden p-2 rounded-full text-gray-700 hover:bg-stone-200/60 transition-colors"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="xl:hidden bg-[#FCF9F2] border-t border-stone-200 px-4 py-3 space-y-3">
            <div className="flex items-center gap-2 bg-white border border-stone-300 rounded-xl px-3 py-2 lg:hidden">
              <Search className="w-4 h-4 text-gray-400 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search dishes..."
                className="bg-transparent flex-1 outline-none text-sm text-gray-950 placeholder:text-gray-400"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/order" onClick={() => setMobileNavOpen(false)} className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-bold text-gray-800">
                Track Order
              </Link>
              <Link href="/riders" onClick={() => setMobileNavOpen(false)} className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-bold text-gray-800">
                Riders
              </Link>
              <Link href="/why-mfish" onClick={() => setMobileNavOpen(false)} className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-bold text-gray-800">
                Why M-Fish
              </Link>
              <Link href="/faqs" onClick={() => setMobileNavOpen(false)} className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-bold text-gray-800">
                FAQs
              </Link>
              {isAuthenticated && user ? (
                <Link href="/account" onClick={() => setMobileNavOpen(false)} className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-bold text-gray-800">
                  My Account
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false)
                    openModal("signin")
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#EA3E28] text-white text-xs font-bold"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ─── Body: Sidebar + Menu Content ─────────────────────────────────── */}
      <div className="max-w-[1360px] mx-auto px-4 md:px-6 flex gap-8">
        {/* Clean Editorial Sidebar */}
        <aside className="hidden md:flex flex-col w-[210px] shrink-0">
          <nav className="sticky top-[88px] flex flex-col gap-1 pt-6 pb-10">
            <p className="text-xs font-bold text-gray-500 px-3 mb-2">Categories</p>
            {CATEGORIES.map((item) => {
              const isActive = active === item.key
              const Icon = item.icon
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setActive(item.key)}
                  className={`flex items-center gap-2.5 w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-[#EA3E28] text-white"
                      : "text-gray-700 hover:bg-white hover:text-gray-950"
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-gray-400"}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              )
            })}

            <div className="my-3 border-t border-stone-200/90" />

            {isAuthenticated && user ? (
              <div className="px-3 py-2 space-y-2">
                <Link href="/account" className="block text-xs font-bold text-gray-950 hover:text-[#EA3E28] truncate">
                  {user.name}
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="text-xs font-semibold text-[#EA3E28] hover:underline"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openModal("signin")}
                className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-gray-700 hover:text-[#EA3E28] transition-colors"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign in to account</span>
              </button>
            )}
          </nav>
        </aside>

        {/* Main Menu Content */}
        <main className="flex-1 min-w-0 py-6 sm:py-8 pb-20 space-y-10">
          {/* Page Opener & Mobile Filter Pills */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight">
                  M-Fish Kitchen Menu
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                  Freshly prepared to order and dispatched hot in insulated thermal bags.
                </p>
              </div>
              {(active || query) && (
                <button
                  type="button"
                  onClick={() => {
                    setActive(null)
                    setQuery("")
                  }}
                  className="text-xs font-semibold text-[#EA3E28] hover:underline self-start sm:self-auto"
                >
                  Show all dishes
                </button>
              )}
            </div>

            <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 md:hidden">
              {CATEGORIES.map((cat) => {
                const isActive = active === cat.key
                return (
                  <button
                    key={cat.label}
                    type="button"
                    onClick={() => setActive(cat.key)}
                    className={`shrink-0 px-3.5 py-2 rounded-full border text-xs font-semibold transition-colors ${
                      isActive
                        ? "bg-[#EA3E28] text-white border-[#EA3E28]"
                        : "bg-white text-gray-700 border-stone-200 hover:border-stone-400"
                    }`}
                  >
                    {cat.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 1. Fresh Catch & Daily Dishes */}
          {loadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div key={n} className="bg-white rounded-2xl border border-stone-200 h-72 animate-pulse" />
              ))}
            </div>
          ) : (
            filteredMeals.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-lg font-bold text-gray-950">
                  {active ? active : "Popular dishes"}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredMeals.map((item) => (
                    <ProductCard
                      key={item.id}
                      id={item.id}
                      name={item.label}
                      description={item.desc}
                      price={item.priceValue}
                      image={item.image}
                      onAddToCart={() => setSelectedItem(item)}
                    />
                  ))}
                </div>
              </section>
            )
          )}

          {/* 2. Signature Specials */}
          {filteredSpecials.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-gray-950">
                House specials
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredSpecials.map((item) => (
                  <ProductCard
                    key={item.id}
                    id={item.id}
                    name={item.label}
                    description={item.desc}
                    price={item.priceValue}
                    image={item.image}
                    onAddToCart={() => setSelectedItem(item)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* 3. Cold Drinks & Refreshments */}
          {showDrinks && filteredDrinks.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-gray-950">
                Drinks &amp; refreshments
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredDrinks.map((drink) => {
                  const justAdded = addedDrinkId === drink.id
                  return (
                    <div
                      key={drink.id}
                      onClick={() => handleQuickAddDrink(drink)}
                      className="group flex flex-col bg-white rounded-2xl border border-stone-200/90 hover:border-stone-400 transition-colors cursor-pointer overflow-hidden"
                    >
                      <div className="relative w-full aspect-[4/3] bg-stone-100 overflow-hidden">
                        <Image
                          src={drink.image}
                          alt={drink.name}
                          fill
                          className="object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleQuickAddDrink(drink)
                          }}
                          aria-label={`Add ${drink.name}`}
                          className={`absolute bottom-3 right-3 w-9 h-9 rounded-full border shadow-sm flex items-center justify-center transition-colors ${
                            justAdded
                              ? "bg-gray-950 text-white border-gray-950"
                              : "bg-white text-gray-900 border-stone-200 hover:bg-[#EA3E28] hover:text-white hover:border-[#EA3E28]"
                          }`}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <h3 className="text-base font-bold text-gray-950 leading-snug group-hover:text-[#EA3E28] transition-colors">
                            {drink.name}
                          </h3>
                          <p className="text-xs text-gray-600 mt-1 line-clamp-2 leading-relaxed">
                            {drink.desc}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                          <span className="text-sm font-bold text-gray-950 tabular-nums">
                            KSh {drink.price}
                          </span>
                          <span className={`text-xs font-semibold ${justAdded ? "text-gray-950" : "text-[#EA3E28]"}`}>
                            {justAdded ? "Added" : "Add to cart"}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {!loadingProducts &&
            filteredMeals.length === 0 &&
            filteredSpecials.length === 0 &&
            (!showDrinks || filteredDrinks.length === 0) && (
              <div className="bg-white rounded-2xl border border-stone-200/90 p-10 text-center space-y-3">
                <p className="text-base font-bold text-gray-950">No matching dishes found</p>
                <p className="text-sm text-gray-600">
                  Try clearing your search or choosing another category.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActive(null)
                    setQuery("")
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white text-sm font-semibold transition-colors"
                >
                  View full menu
                </button>
              </div>
            )}
        </main>
      </div>

      <CartDrawer />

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
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FCF9F2]">
          <div className="text-center space-y-2">
            <div className="w-8 h-8 border-2 border-[#EA3E28] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-medium text-gray-600">Loading menu...</p>
          </div>
        </div>
      }
    >
      <MenuContent />
    </Suspense>
  )
}

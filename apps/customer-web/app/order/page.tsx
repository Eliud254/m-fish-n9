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

// ─── Brand ───────────────────────────────────────────────────────────────────
const BRAND   = "#EA3E28"
const BRAND_D = "#d63420"
const BRAND_L = "#FFF2F0"

// ─── Sidebar nav items ───────────────────────────────────────────────────────
const NAV = [
  { label: "Home",             icon: Home,       key: null },
  { label: "Fish & Ugali",     icon: Utensils,   key: "Fish & Ugali" },
  { label: "Fish & Chips",     icon: Flame,      key: "Fish & Chips" },
  { label: "Fish & Rice",      icon: CookingPot, key: "Fish & Rice" },
  { label: "Fish & Chapati",   icon: Waves,      key: "Fish & Chapati" },
  { label: "Fish & Potatoes",  icon: Leaf,       key: "Fish & Potatoes" },
  { label: "African Staples",  icon: Apple,      key: "African Staples" },
  { label: "Fish Pizza",       icon: Pizza,      key: "Fish Pizza" },
  { label: "Fish Burgers",     icon: Sandwich,   key: "Fish Burgers" },
  { label: "Fish Wraps",       icon: Package,    key: "Fish Wraps" },
  { label: "Fish Pasta",       icon: Box,        key: "Fish Pasta" },
  { label: "Fish Soups",       icon: Soup,       key: "Fish Soups" },
  { label: "Fish Salads",      icon: Salad,      key: "Fish Salads" },
  { label: "Fish Snacks",      icon: Tag,        key: "Fish Snacks" },
  { label: "Whole Fish",       icon: Fish,       key: "Whole Fish" },
  { label: "Fish Platters",    icon: Shell,      key: "Fish Platters" },
]

// ─── Horizontal category chips ────────────────────────────────────────────────
const CHIPS = [
  { label: "Fish & Ugali",    emoji: "🐟" },
  { label: "Fish & Chips",    emoji: "🍟" },
  { label: "Fish & Rice",     emoji: "🍚" },
  { label: "Fish & Chapati",  emoji: "🫓" },
  { label: "Fish & Potatoes", emoji: "🥔" },
  { label: "African Staples", emoji: "🌿" },
  { label: "Fish Pizza",      emoji: "🍕" },
  { label: "Fish Burgers",    emoji: "🍔" },
  { label: "Fish Wraps",      emoji: "🌯" },
  { label: "Fish Pasta",      emoji: "🍝" },
  { label: "Fish Soups",      emoji: "🍲" },
  { label: "Fish Salads",     emoji: "🥗" },
  { label: "Fish Snacks",     emoji: "🍢" },
  { label: "Whole Fish",      emoji: "🐠" },
  { label: "Fish Platters",   emoji: "🍱" },
]

const DRINKS = [
  { id: "d1", name: "Coca-Cola",           price: 80,  emoji: "🥤", desc: "Ice-cold classic Coke", image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80" },
  { id: "d2", name: "Fanta Orange",        price: 80,  emoji: "🍊", desc: "Refreshing citrus fizz", image: "https://images.unsplash.com/photo-1622240506921-042a4e71c172?w=400&q=80" },
  { id: "d3", name: "Sprite",              price: 80,  emoji: "💚", desc: "Crisp lemon-lime soda", image: "https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?w=400&q=80" },
  { id: "d4", name: "Mineral Water",       price: 60,  emoji: "💧", desc: "Still spring water 500ml", image: "https://images.unsplash.com/photo-1559839914-17aae19cb548?w=400&q=80" },
  { id: "d5", name: "Fresh Mango Juice",   price: 150, emoji: "🥭", desc: "Freshly squeezed mango", image: "https://images.unsplash.com/photo-1622597467836-f38240662c8b?w=400&q=80" },
  { id: "d6", name: "Fresh Passion Juice", price: 150, emoji: "🍹", desc: "Tropical passion fruit", image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400&q=80" },
  { id: "d7", name: "Dawa Special",        price: 200, emoji: "🍋", desc: "Ginger, lime & honey", image: "https://images.unsplash.com/photo-1597403491447-3ab08f8e445f?w=400&q=80" },
  { id: "d8", name: "Tusker Beer",         price: 250, emoji: "🍺", desc: "Kenya's favourite lager", image: "https://images.unsplash.com/photo-1614316311893-6ce7f86445f0?w=400&q=80" },
  { id: "d9", name: "White Cap Lager",     price: 250, emoji: "🍻", desc: "Crisp & refreshing lager", image: "https://images.unsplash.com/photo-1614316311893-6ce7f86445f0?w=400&q=80" },
  { id: "d10", name: "Coconut Water",      price: 120, emoji: "🥥", desc: "Natural electrolytes", image: "https://images.unsplash.com/photo-1595988220675-520ef22a9446?w=400&q=80" },
  { id: "d11", name: "Tamarind Juice",     price: 130, emoji: "🌺", desc: "Sweet & tangy coastal drink", image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&q=80" },
  { id: "d12", name: "Masala Chai",        price: 100, emoji: "☕", desc: "Spiced tea with milk", image: "https://images.unsplash.com/photo-1576092768241-dec231879bfc?w=400&q=80" },
  { id: "d13", name: "Fresh Apple Juice",  price: 150, emoji: "🍏", desc: "Fresh pressed green apples", image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400&q=80" },
  { id: "d14", name: "Pineapple & Mint",   price: 160, emoji: "🍍", desc: "Tropical sweet & refreshing", image: "https://images.unsplash.com/photo-1550426735-c33c7ccfa89c?w=400&q=80" },
  { id: "d15", name: "Strawberry Shake",   price: 250, emoji: "🍓", desc: "Creamy strawberry milkshake", image: "https://images.unsplash.com/photo-1572490122747-3968b75bb827?w=400&q=80" },
  { id: "d16", name: "Vanilla Shake",      price: 250, emoji: "🍦", desc: "Classic rich vanilla shake", image: "https://images.unsplash.com/photo-1572490122747-3968b75bb827?w=400&q=80" },
  { id: "d17", name: "Chocolate Shake",    price: 250, emoji: "🍫", desc: "Decadent chocolate milkshake", image: "https://images.unsplash.com/photo-1572490122747-3968b75bb827?w=400&q=80" },
  { id: "d18", name: "Fresh Cold Milk",    price: 100, emoji: "🥛", desc: "Chilled fresh dairy milk", image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&q=80" },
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

// ─── Featured items ───────────────────────────────────────────────────────────
const FEATURED = [
  // Fish & Ugali
  { id: "f1", label: "Fish + Ugali + Sukuma",      price: "KSh 380",   priceValue: 380,  image: "/fish_ugali.jpg",    tag: "Bestseller",  desc: "Classic Kenyan combo – crispy fried fish with ugali and fresh sukuma wiki.", category: "Fish & Ugali" },
  { id: "f14", label: "Wet Fry Fish + Brown Ugali", price: "KSh 420",   priceValue: 420,  image: "/fish_ugali.jpg",    tag: "Healthy",     desc: "Rich tomato and onion wet fry fish served with nutritious brown ugali.", category: "Fish & Ugali" },
  { id: "f15", label: "Deep Fried Tilapia + Ugali", price: "KSh 400",   priceValue: 400,  image: "/fish_ugali.jpg",    tag: null,          desc: "Whole deep fried tilapia served with white ugali and kachumbari.", category: "Fish & Ugali" },

  // Fish & Chips
  { id: "f2", label: "Crispy Fish & Chips",         price: "KSh 450",   priceValue: 450,  image: "/fish_chips.jpg",    tag: "Hot",          desc: "Golden crispy battered fish with thick-cut chips and tartare sauce.", category: "Fish & Chips" },
  { id: "f16", label: "Spicy Masala Fish & Chips",  price: "KSh 480",   priceValue: 480,  image: "/fish_chips.jpg",    tag: "Spicy",        desc: "Fish and chips tossed in our signature spicy masala sauce.", category: "Fish & Chips" },
  { id: "f17", label: "Garlic Butter Fish & Chips", price: "KSh 500",   priceValue: 500,  image: "/fish_chips.jpg",    tag: null,           desc: "Grilled fish glazed with garlic butter, served with crispy fries.", category: "Fish & Chips" },

  // Fish & Rice
  { id: "f3", label: "Fish + Coconut Rice",         price: "KSh 420",   priceValue: 420,  image: "/coastal_rice.jpg",  tag: "Coastal",      desc: "Tender fish fillet served on fragrant coconut rice with a squeeze of lime.", category: "Fish & Rice" },
  { id: "f18", label: "Fish + Veggie Fried Rice",   price: "KSh 450",   priceValue: 450,  image: "/coastal_rice.jpg",  tag: null,           desc: "Crispy fish chunks served with vegetable fried rice.", category: "Fish & Rice" },
  { id: "f19", label: "Fish + Pilau",               price: "KSh 480",   priceValue: 480,  image: "/coastal_rice.jpg",  tag: "Swahili",      desc: "Swahili spiced pilau rice served with a side of wet fry fish.", category: "Fish & Rice" },

  // Fish & Chapati
  { id: "f9", label: "Fish + Chapati Combo",        price: "KSh 400",   priceValue: 400,  image: "/coastal_rice.jpg",  tag: "Popular",      desc: "Fried fish served with soft Kenyan chapati.", category: "Fish & Chapati" },
  { id: "f20", label: "Wet Fry Fish + Brown Chapati",price: "KSh 420",   priceValue: 420,  image: "/coastal_rice.jpg",  tag: "Healthy",      desc: "Wet fry fish in rich gravy served with wholewheat brown chapati.", category: "Fish & Chapati" },

  // Fish & Potatoes
  { id: "f10", label: "Fish + Mashed Potatoes",     price: "KSh 450",   priceValue: 450,  image: "/fish_chips.jpg",    tag: null,           desc: "Tender fish fillet with creamy mashed potatoes.", category: "Fish & Potatoes" },
  { id: "f21", label: "Grilled Fish + Roast Potatoes",price:"KSh 480",  priceValue: 480,  image: "/fish_chips.jpg",    tag: "Premium",      desc: "Herb grilled fish served with crispy oven-roasted potatoes.", category: "Fish & Potatoes" },

  // African Staples (Arrow roots, yams, sweet potatoes, etc)
  { id: "f11", label: "Fish + Mukimo",              price: "KSh 480",   priceValue: 480,  image: "/fish_platter.jpg",  tag: "Traditional",  desc: "Classic fish served with traditional mukimo.", category: "African Staples" },
  { id: "f22", label: "Fish + Arrow Roots (Nduma)", price: "KSh 450",   priceValue: 450,  image: "/fish_platter.jpg",  tag: "Healthy",      desc: "Fresh fish served with boiled arrow roots (Nduma).", category: "African Staples" },
  { id: "f23", label: "Fish + Sweet Potatoes",      price: "KSh 420",   priceValue: 420,  image: "/fish_platter.jpg",  tag: "Traditional",  desc: "Fried fish served with sweet potatoes (Ngwaci).", category: "African Staples" },
  { id: "f24", label: "Fish + Boiled Yams",         price: "KSh 460",   priceValue: 460,  image: "/fish_platter.jpg",  tag: "Authentic",    desc: "Wet fry fish in thick sauce served with soft boiled yams.", category: "African Staples" },
  { id: "f25", label: "Fish + Plantains (Matoke)",  price: "KSh 480",   priceValue: 480,  image: "/fish_platter.jpg",  tag: "Popular",      desc: "Delicious fish stew served with traditional cooked plantains (Matoke).", category: "African Staples" },

  // Fish Pizza
  { id: "f4", label: "M-FISH Signature Fish Pizza", price: "KSh 850",   priceValue: 850,  image: "/fish_pizza.jpg",    tag: "Signature",    desc: "Stone-baked pizza topped with flaked fish, capers, olives & mozzarella.", category: "Fish Pizza" },
  { id: "f26", label: "Spicy Tuna & Olive Pizza",   price: "KSh 800",   priceValue: 800,  image: "/fish_pizza.jpg",    tag: "Spicy",        desc: "Thin crust pizza with spicy tuna, black olives, and fresh chili.", category: "Fish Pizza" },
  { id: "f27", label: "Creamy Seafood Pizza",       price: "KSh 950",   priceValue: 950,  image: "/fish_pizza.jpg",    tag: "Premium",      desc: "White sauce pizza loaded with mixed seafood and extra cheese.", category: "Fish Pizza" },

  // Fish Burgers
  { id: "f6", label: "Crispy Fish Burger",          price: "KSh 520",   priceValue: 520,  image: "/fish_burger.jpg",   tag: "Popular",      desc: "Juicy crispy fish fillet in a toasted brioche bun with slaw and special sauce.", category: "Fish Burgers" },
  { id: "f13", label: "Burger Meal + Milkshake",    price: "KSh 750",   priceValue: 750,  image: "/fish_burger.jpg",   tag: "Combo",        desc: "Crispy fish burger served with a premium creamy milkshake.", category: "Fish Burgers" },
  { id: "f28", label: "Double Decker Fish Burger",  price: "KSh 700",   priceValue: 700,  image: "/fish_burger.jpg",   tag: "Hungry",       desc: "Two crispy fish fillets stacked high with cheese and lettuce.", category: "Fish Burgers" },

  // Fish Wraps
  { id: "f12", label: "Fish Wrap Combo + Drink",    price: "KSh 600",   priceValue: 600,  image: "/fish_wrap.jpg",     tag: "Meal Deal",    desc: "Our signature fish wrap filled with fresh veggies and a free drink of your choice.", category: "Fish Wraps" },
  { id: "f29", label: "Spicy Fish Shawarma",        price: "KSh 450",   priceValue: 450,  image: "/fish_wrap.jpg",     tag: "Hot",          desc: "Grilled fish flakes wrapped in flatbread with spicy garlic sauce.", category: "Fish Wraps" },
  { id: "f30", label: "Avocado & Fish Wrap",        price: "KSh 480",   priceValue: 480,  image: "/fish_wrap.jpg",     tag: "Healthy",      desc: "Fresh fish and sliced avocado wrapped tightly with a light dressing.", category: "Fish Wraps" },

  // Fish Pasta
  { id: "f31", label: "Creamy Garlic Fish Pasta",   price: "KSh 550",   priceValue: 550,  image: "/coastal_rice.jpg",  tag: "New",          desc: "Penne pasta tossed in a creamy garlic sauce with tender fish chunks.", category: "Fish Pasta" },
  { id: "f32", label: "Tomato Basil Fish Spaghetti",price: "KSh 520",   priceValue: 520,  image: "/coastal_rice.jpg",  tag: null,           desc: "Spaghetti served with a rich tomato, basil, and fish ragu.", category: "Fish Pasta" },

  // Fish Soups
  { id: "f7", label: "Coconut Fish Soup",           price: "KSh 380",   priceValue: 380,  image: "/fish_ugali.jpg",    tag: null,           desc: "Creamy coconut broth with chunks of fish, lemongrass, ginger and chilli.", category: "Fish Soups" },
  { id: "f33", label: "Clear Pepper Fish Soup",     price: "KSh 350",   priceValue: 350,  image: "/fish_ugali.jpg",    tag: "Spicy",        desc: "Light and spicy clear broth with fresh fish and hot peppers.", category: "Fish Soups" },
  { id: "f34", label: "Creamy Seafood Chowder",     price: "KSh 450",   priceValue: 450,  image: "/fish_ugali.jpg",    tag: "Premium",      desc: "Thick and hearty cream-based soup loaded with fish and potatoes.", category: "Fish Soups" },

  // Fish Salads
  { id: "f35", label: "Grilled Fish Garden Salad",  price: "KSh 420",   priceValue: 420,  image: "/coastal_rice.jpg",  tag: "Healthy",      desc: "Mixed greens, cherry tomatoes, and cucumber topped with grilled fish.", category: "Fish Salads" },
  { id: "f36", label: "Caesar Salad with Fish",     price: "KSh 480",   priceValue: 480,  image: "/coastal_rice.jpg",  tag: null,           desc: "Classic Caesar salad topped with crispy fish flakes and croutons.", category: "Fish Salads" },

  // Fish Snacks
  { id: "f8", label: "Fish Samosas (6 pcs)",        price: "KSh 280",   priceValue: 280,  image: "/fish_chips.jpg",    tag: "Snack",        desc: "Crispy triangular pastry filled with spiced fish and herbs.", category: "Fish Snacks" },
  { id: "f37", label: "Crispy Fish Fingers",        price: "KSh 350",   priceValue: 350,  image: "/fish_chips.jpg",    tag: "Kids",         desc: "Golden battered fish fingers served with tartare sauce.", category: "Fish Snacks" },
  { id: "f38", label: "Fish Spring Rolls (4 pcs)",  price: "KSh 300",   priceValue: 300,  image: "/fish_chips.jpg",    tag: "Snack",        desc: "Crispy spring rolls stuffed with fish and mixed vegetables.", category: "Fish Snacks" },

  // Whole Fish
  { id: "f39", label: "Jumbo Whole Tilapia",        price: "KSh 950",   priceValue: 950,  image: "/fish_platter.jpg",  tag: "Sharing",      desc: "Large whole tilapia (wet fry or dry fry), perfect for sharing.", category: "Whole Fish" },
  { id: "f40", label: "Medium Deep Fried Tilapia",  price: "KSh 700",   priceValue: 700,  image: "/fish_platter.jpg",  tag: null,           desc: "Crispy deep fried medium-sized tilapia.", category: "Whole Fish" },

  // Fish Platters
  { id: "f5", label: "M-FISH Family Platter",       price: "KSh 2,200", priceValue: 2200, image: "/fish_platter.jpg",  tag: "Family Deal",  desc: "Feeds 4–6 people. Whole fish, chips, ugali, salad & two dipping sauces.", category: "Fish Platters" },
  { id: "f41", label: "Ultimate Seafood Platter",   price: "KSh 3,500", priceValue: 3500, image: "/fish_platter.jpg",  tag: "Premium",      desc: "A massive feast of fish fillets, whole fish, prawns, calamari, chips and sides.", category: "Fish Platters" },
]

// ─── Star renderer ────────────────────────────────────────────────────────────
function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(i => (
        <svg key={i} className={`w-3 h-3 ${i <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200"}`} viewBox="0 0 24 24">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      ))}
    </span>
  )
}

// ─── Sidebar ─────────────────────────────────────────────────────────────────
function Sidebar({ active, setActive, openModal, user, isAuthenticated, logout }: {
  active: string | null
  setActive: (v: string | null) => void
  openModal: (v: string) => void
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

// ─── Fish Preparation Styles ──────────────────────────────────────────────────
const PREP_STYLES = [
  { id: "deep-fried", label: "Deep Fried", desc: "Crispy and golden" },
  { id: "wet-fry", label: "Wet Fry", desc: "Rich tomato & onion gravy" },
  { id: "dry-fry", label: "Dry Fry", desc: "Pan-fried with spices" },
  { id: "grilled", label: "Grilled", desc: "Smoky and healthy" },
  { id: "fresh", label: "Fresh (Uncooked)", desc: "Whole fresh fish to cook at home" },
  { id: "fillet", label: "Fillet (Uncooked)", desc: "Boneless cuts for your recipes" },
]

// ─── Drink categories ─────────────────────────────────────────────────────────
const DRINK_CATS = [
  { id: "soft",  label: "Soft Drinks", emoji: "🥤", drinks: ["d1","d2","d3","d4"] },
  { id: "juice", label: "Juices",      emoji: "🍹", drinks: ["d5","d6","d7","d10","d11", "d13", "d14"] },
  { id: "milk",  label: "Milk & Shakes",emoji: "🥛", drinks: ["d15","d16","d17","d18"] },
  { id: "beer",  label: "Beer",        emoji: "🍺", drinks: ["d8","d9"] },
  { id: "hot",   label: "Hot Drinks",  emoji: "☕", drinks: ["d12"] },
]

// ─── Drinks Picker ────────────────────────────────────────────────────────────
function DrinksPicker({
  drinkQtys,
  setDrinkQty,
}: {
  drinkQtys: Record<string, number>
  setDrinkQty: (id: string, val: number) => void
}) {
  const [activeTab, setActiveTab] = useState("soft")
  const activeCat = DRINK_CATS.find(c => c.id === activeTab)!
  const catDrinks = activeCat.drinks.map(id => DRINKS.find(d => d.id === id)!).filter(Boolean)

  return (
    <div className="px-4 py-4 sm:px-5">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <GlassWater className="w-4 h-4 shrink-0" style={{ color: BRAND }} />
        <p className="font-black text-gray-900 text-sm">Add drinks to your order</p>
        <span className="ml-1 text-[11px] font-semibold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Optional</span>
      </div>

      {/* Category tabs */}
      <div className="flex gap-1.5 overflow-x-auto scrollbar-hide pb-1 mb-4">
        {DRINK_CATS.map(cat => {
          const count = cat.drinks.reduce((s, id) => s + (drinkQtys[id] ?? 0), 0)
          const isActive = activeTab === cat.id
          return (
            <button
              key={cat.id}
              onClick={() => setActiveTab(cat.id)}
              className="relative shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-150"
              style={isActive ? { background: BRAND, color: "#fff" } : { background: "#f3f4f6", color: "#374151" }}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
              {count > 0 && (
                <span
                  className="absolute -top-1.5 -right-1 w-4 h-4 rounded-full text-[9px] font-black flex items-center justify-center shadow"
                  style={{ background: isActive ? "#fff" : BRAND, color: isActive ? BRAND : "#fff" }}
                >
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Drink cards */}
      <div className="flex flex-col gap-2">
        {catDrinks.map(drink => {
          const dqty = drinkQtys[drink.id] ?? 0
          const isAdded = dqty > 0
          return (
            <div
              key={drink.id}
              className="flex items-center gap-3 rounded-2xl border-2 p-3 transition-all duration-200"
              style={
                isAdded
                  ? { borderColor: BRAND, background: "#FFF8F7" }
                  : { borderColor: "#f3f4f6", background: "#fafafa" }
              }
            >
              {/* Emoji badge */}
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
                style={{ background: isAdded ? "#FFF2F0" : "#f3f4f6" }}
              >
                {drink.emoji}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-extrabold text-gray-900 leading-tight">{drink.name}</p>
                <p className="text-[11px] text-gray-400 mt-0.5 leading-tight">{drink.desc}</p>
                <p className="text-sm font-black mt-1" style={{ color: BRAND }}>KSh {drink.price}</p>
              </div>

              {/* Qty stepper — always visible */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => setDrinkQty(drink.id, dqty - 1)}
                  disabled={dqty === 0}
                  className="w-8 h-8 flex items-center justify-center rounded-full border-2 transition-all duration-150 disabled:opacity-25 disabled:cursor-not-allowed"
                  style={
                    dqty > 0
                      ? { borderColor: BRAND, color: BRAND, background: "#FFF2F0" }
                      : { borderColor: "#e5e7eb", color: "#9ca3af", background: "#fff" }
                  }
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>

                <span
                  className="w-7 text-center text-sm font-black"
                  style={{ color: dqty > 0 ? BRAND : "#d1d5db" }}
                >
                  {dqty}
                </span>

                <button
                  onClick={() => setDrinkQty(drink.id, dqty + 1)}
                  className="w-8 h-8 flex items-center justify-center rounded-full text-white transition-all duration-150 hover:opacity-90 active:scale-95"
                  style={{ background: BRAND }}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Item Modal ────────────────────────────────────────────────────────────────
function ItemModal({ item, onClose, onAdd }: {
  item: any
  onClose: () => void
  onAdd: (qty: number, drinks: Array<{ id: string; name: string; price: number; qty: number; image: string }>, prepStyle: string) => void
}) {
  const [qty, setQty] = useState(1)
  const [selectedPrep, setSelectedPrep] = useState(PREP_STYLES[0].label)
  const [drinkQtys, setDrinkQtys] = useState<Record<string, number>>(() =>
    Object.fromEntries(DRINKS.map(d => [d.id, 0]))
  )

  const setDrinkQty = (id: string, val: number) =>
    setDrinkQtys(prev => ({ ...prev, [id]: Math.max(0, val) }))

  const selectedDrinks = DRINKS.filter(d => drinkQtys[d.id] > 0).map(d => ({ ...d, qty: drinkQtys[d.id] }))
  const totalDrinkQty  = selectedDrinks.reduce((s, d) => s + d.qty, 0)
  const drinkTotal     = selectedDrinks.reduce((s, d) => s + d.price * d.qty, 0)
  const grandTotal     = item.priceValue * qty + drinkTotal

  useEffect(() => {
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = "auto" }
  }, [])

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero image */}
        <div className="relative w-full h-44 sm:h-52 shrink-0">
          <Image src={item.image} alt={item.label} fill className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
          {item.tag && (
            <span className="absolute top-3 left-3 text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow" style={{ background: BRAND }}>
              {item.tag}
            </span>
          )}
          <div className="absolute bottom-0 left-0 right-0 px-5 pb-4">
            <h2 className="text-lg font-black text-white leading-tight drop-shadow">{item.label}</h2>
            <p className="text-base font-bold mt-0.5 text-white/90">{item.price}</p>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1">
          {/* Description */}
          <div className="px-5 pt-4 pb-3 border-b border-gray-100">
            <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
          </div>

          {/* Preparation Style */}
          <div className="px-5 pt-5 pb-2 border-b border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-black text-gray-900 text-sm">Preparation Style</h3>
              <span className="text-[10px] font-bold tracking-wider text-[#EA3E28] bg-[#FFF2F0] px-2 py-0.5 rounded-sm uppercase">Required</span>
            </div>
            <div className="space-y-2">
              {PREP_STYLES.map(prep => (
                <label 
                  key={prep.id} 
                  onClick={() => setSelectedPrep(prep.label)}
                  className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${selectedPrep === prep.label ? 'border-[#EA3E28] bg-[#FFF8F7]' : 'border-gray-100 bg-white hover:border-gray-200'}`}
                >
                  <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${selectedPrep === prep.label ? 'border-[#EA3E28]' : 'border-gray-300'}`}>
                    {selectedPrep === prep.label && <div className="w-2.5 h-2.5 rounded-full bg-[#EA3E28]" />}
                  </div>
                  <div>
                    <p className={`text-sm font-extrabold ${selectedPrep === prep.label ? 'text-[#EA3E28]' : 'text-gray-900'}`}>{prep.label}</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">{prep.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Drinks picker */}
          <DrinksPicker drinkQtys={drinkQtys} setDrinkQty={setDrinkQty} />
        </div>

        {/* Selected drinks summary strip */}
        {selectedDrinks.length > 0 && (
          <div className="px-4 py-2.5 border-t shrink-0" style={{ background: "#FFF2F0", borderColor: "#FDDAD6" }}>
            <div className="flex items-start gap-2">
              <GlassWater className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: BRAND }} />
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-black text-gray-700 mb-1.5">Your drinks ({totalDrinkQty})</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedDrinks.map(d => (
                    <span
                      key={d.id}
                      className="inline-flex items-center gap-1 bg-white rounded-full px-2.5 py-1 text-[11px] font-semibold text-gray-800 border shadow-sm"
                      style={{ borderColor: "#FDDAD6" }}
                    >
                      {d.emoji} {d.name} ×{d.qty}
                      <button
                        onClick={() => setDrinkQty(d.id, 0)}
                        className="ml-0.5 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
              <span className="text-xs font-black shrink-0 mt-0.5" style={{ color: BRAND }}>+KSh {drinkTotal.toLocaleString()}</span>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-gray-100 bg-white shrink-0">
          <div className="flex items-center gap-3">
            {/* Qty selector */}
            <div className="flex items-center bg-gray-100 rounded-full h-11 shrink-0">
              <button
                onClick={() => setQty(Math.max(1, qty - 1))}
                disabled={qty <= 1}
                className="w-11 h-11 flex items-center justify-center rounded-l-full hover:bg-gray-200 transition-colors disabled:opacity-30"
              >
                <Minus className="w-4 h-4 text-gray-900" />
              </button>
              <span className="w-6 text-center font-black text-gray-900 text-sm">{qty}</span>
              <button
                onClick={() => setQty(qty + 1)}
                className="w-11 h-11 flex items-center justify-center rounded-r-full hover:bg-gray-200 transition-colors"
              >
                <Plus className="w-4 h-4 text-gray-900" />
              </button>
            </div>

            {/* CTA */}
            <button
              onClick={() => onAdd(qty, selectedDrinks, selectedPrep)}
              className="flex-1 h-11 rounded-full flex items-center justify-between px-5 text-white font-extrabold text-sm transition-all hover:scale-[1.02] active:scale-[0.98] shadow-md"
              style={{ background: BRAND }}
            >
              <span>
                Add to cart
                {totalDrinkQty > 0 && (
                  <span className="ml-1 text-white/75 font-semibold text-[11px]">
                    + {totalDrinkQty} drink{totalDrinkQty > 1 ? "s" : ""}
                  </span>
                )}
              </span>
              <span className="tabular-nums">KSh {grandTotal.toLocaleString()}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}


// ─── Main content ─────────────────────────────────────────────────────────────
function OrderContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const address = searchParams.get("address") || "Your location"
  const { cart, addToCart, setIsOpen: setCartOpen } = useCart()
  const { openModal, isAuthenticated, user, logout } = useAuthModal()

  const [active, setActive]           = useState<string | null>(null)
  const [query, setQuery]             = useState("")
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [addrOpen, setAddrOpen]       = useState(false)
  const addrRef                       = useRef<HTMLDivElement>(null)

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

  const filteredFeatured = FEATURED.filter(item => {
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

            {/* Search (hidden on very small screens) */}
            <div className="hidden lg:flex flex-1 items-center gap-2 bg-gray-100 rounded-full px-4 py-2.5 max-w-[400px] transition-colors focus-within:bg-gray-200/50">
              <Search className="w-4 h-4 text-gray-500 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search m-FISH"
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

                  {/* Real address autocomplete */}
                  <div className="border-2 rounded-xl overflow-hidden transition-colors focus-within:border-[#EA3E28]" style={{ borderColor: "#e5e7eb" }}>
                    <AddressAutocomplete
                      placeholder="Search for your address..."
                      countryCode="ke"
                      variant="compact"
                      autoFocus
                      onSelect={(addr) => {
                        setAddrOpen(false)
                        router.push(`/order?address=${encodeURIComponent(addr)}`)
                      }}
                      className="px-3"
                      inputClassName="h-10 text-sm text-gray-900 placeholder-gray-400"
                    />
                  </div>

                  <button onClick={() => openModal("signin")} className="mt-3 flex items-center gap-2 w-full text-left bg-gray-100 hover:bg-gray-200 transition-colors rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-700">
                    <User className="w-4 h-4 text-gray-500" />
                    Sign in for saved addresses
                  </button>
                  <div className="mt-3 border-t border-gray-100 pt-3">
                    <button onClick={() => setAddrOpen(false)} className="flex items-start gap-3 w-full text-left hover:bg-gray-50 rounded-xl px-2 py-2 transition-colors group">
                      <div className="mt-0.5 w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center" style={{ borderColor: BRAND }}>
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: BRAND }} />
                      </div>
                      <div>
                        <p className="text-sm font-bold leading-tight" style={{ color: BRAND }}>{address}</p>
                        <p className="text-[11px] text-gray-400 font-medium mt-0.5">Current delivery address</p>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Delivery only indicator */}
            <div className="flex items-center bg-gray-100 rounded-full p-1 shrink-0">
              <div className="px-4 py-1.5 rounded-full bg-white text-gray-900 shadow-sm text-sm font-bold cursor-default">
                Delivery Only
              </div>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-3 shrink-0">
            <button className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full hover:bg-gray-100 text-gray-700 transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            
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

          {/* Horizontal category chips (mobile + desktop supplemental) */}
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
                {!active && !query && (
                  <Link href="/menu" className="flex items-center gap-0.5 text-sm font-bold hover:underline" style={{ color: BRAND }}>
                    See all <ChevronRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {filteredFeatured.map((item, idx) => (
                  <button
                    key={item.id || idx}
                    onClick={() => setSelectedItem(item)}
                    className="group text-left bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 relative"
                  >
                    <div className="relative h-32 w-full overflow-hidden">
                      {item.tag && (
                        <span className="absolute top-2 left-2 z-10 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-sm" style={{ background: BRAND }}>
                          {item.tag}
                        </span>
                      )}
                      {/* Plus icon overlay - ALWAYS visible */}
                      <div className="absolute bottom-2 right-2 z-10 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md text-gray-900 hover:scale-110 hover:text-[#EA3E28] transition-all duration-200">
                        <Plus className="w-5 h-5" />
                      </div>
                      <Image src={item.image} alt={item.label} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                    <div className="p-2.5">
                      <p className="text-[12px] font-bold text-gray-900 leading-tight line-clamp-2">{item.label}</p>
                      <p className="text-[12px] font-extrabold mt-1" style={{ color: BRAND }}>{item.price}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* ── Promo banner (home only) ──────────────────────────── */}
          {!active && !query && (
            <div
              className="mt-7 rounded-2xl overflow-hidden relative h-32 md:h-36 flex items-center px-6 md:px-10 shadow-md"
              style={{ background: `linear-gradient(135deg, ${BRAND} 0%, #ff6b50 100%)` }}
            >
              <div className="relative z-10 flex flex-col gap-1">
                <p className="text-white/80 text-[10px] font-bold uppercase tracking-widest">Limited time offer</p>
                <h3 className="text-white text-xl md:text-2xl font-black leading-tight">
                  Join Catch Club &amp; get<br/>
                  <span className="text-white/90">KSh 0 delivery fees</span>
                </h3>
                <button className="mt-2 self-start bg-white text-sm font-extrabold px-4 py-1.5 rounded-full hover:bg-gray-100 transition-colors" style={{ color: BRAND }}>
                  Join now →
                </button>
              </div>
              <div className="absolute right-6 top-1/2 -translate-y-1/2 text-7xl md:text-8xl opacity-20 select-none pointer-events-none rotate-12">🐟</div>
            </div>
          )}

          {/* ── Section heading ───────────────────────────────────── */}
          <section className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-gray-900 tracking-tight">
                {sectionLabel}
              </h2>
              <div className="flex items-center gap-3">
                {(active || query) && (
                  <button
                    onClick={() => { setActive(null); setQuery("") }}
                    className="flex items-center gap-1 text-sm font-semibold text-gray-500 hover:text-gray-800 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" /> Clear
                  </button>
                )}
                <span className="text-sm text-gray-400 font-medium">{filtered.length} found</span>
              </div>
            </div>

            {/* Store cards */}
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-gray-400">
                <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ background: BRAND_L }}>
                  <Fish className="w-8 h-8" style={{ color: BRAND }} />
                </div>
                <p className="font-bold text-lg text-gray-600">No results found</p>
                <p className="text-sm mt-1 text-gray-400">Try clearing the filter or searching something else</p>
                <button
                  onClick={() => { setActive(null); setQuery("") }}
                  className="mt-5 px-5 py-2 rounded-full text-sm font-bold text-white transition-colors"
                  style={{ background: BRAND }}
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered.map(store => (
                  <Link
                    key={store.id}
                    href={`/store/${store.id}`}
                    className="group bg-white rounded-2xl shadow-sm overflow-hidden flex flex-col hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
                  >
                    <div className="relative h-44 w-full overflow-hidden">
                      {store.badge && (
                        <span className="absolute top-3 left-3 z-10 text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-sm" style={{ background: BRAND }}>
                          {store.badge}
                        </span>
                      )}
                      
                      {/* Plus icon overlay - ALWAYS visible */}
                      <button 
                        className="absolute bottom-3 right-3 z-20 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-all duration-200"
                        onClick={(e) => {
                          e.preventDefault();
                          setSelectedItem({
                            id: `store-${store.id}`,
                            label: `${store.name} Special`,
                            price: "KSh 850",
                            priceValue: 850,
                            image: store.image,
                            desc: `Chef's special combo from ${store.name}. Includes: ${store.cuisine}.`,
                            category: "Store Special"
                          });
                        }}
                      >
                        <Plus className="w-6 h-6 text-[#EA3E28]" />
                      </button>

                      <Image src={store.image} alt={store.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
                      <span className="absolute bottom-3 left-3 z-10 bg-black/55 backdrop-blur-sm text-white text-[11px] font-semibold px-2.5 py-1 rounded-full">
                        {store.tag}
                      </span>
                    </div>
                    <div className="p-4 flex-1">
                      <h3 className="font-extrabold text-gray-900 text-[15px] leading-tight group-hover:underline">
                        {store.name}
                      </h3>
                      <p className="text-[12px] text-gray-500 font-medium mt-0.5 line-clamp-1">{store.cuisine}</p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2.5">
                        <span className="flex items-center gap-1 text-[12px] font-bold text-gray-700">
                          <Stars rating={store.rating} />
                          {store.rating} ({store.reviews})
                        </span>
                        <span className="flex items-center gap-1 text-[12px] font-medium text-gray-500">
                          <Clock className="w-3 h-3" />
                          {store.time}
                        </span>
                        <span className="text-[12px] font-extrabold" style={{ color: store.delivery === "KSh 0" ? "#16a34a" : "#6b7280" }}>
                          {store.delivery} delivery
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* ── Why m-FISH strip ─────────────────────────────────── */}
          <section className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { icon: <Flame className="w-6 h-6 text-orange-500" />, title: "Always Fresh", desc: "Sourced from local fishers every morning — never frozen." },
              { icon: <Leaf className="w-6 h-6 text-green-500" />, title: "Sustainably Caught", desc: "We partner only with responsible, eco-certified fishers." },
              { icon: <ShoppingBag className="w-6 h-6" style={{ color: BRAND }} />, title: "Fast Delivery", desc: "Temperature-controlled bags keep your order ice-cold en route." },
            ].map((item, idx) => (
              <div key={idx} className="bg-white rounded-2xl p-5 shadow-sm flex items-start gap-3">
                <div className="p-2 rounded-xl bg-gray-50 shrink-0">{item.icon}</div>
                <div>
                  <p className="font-extrabold text-gray-900 text-sm">{item.title}</p>
                  <p className="text-[12px] text-gray-500 mt-0.5 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </section>
        </main>
      </div>
      
      {/* ── Cart Drawer & Modals ────────────────────────────────────────── */}
      <CartDrawer />

      {selectedItem && (
        <ItemModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onAdd={(qty, drinks, prepStyle) => {
            // Add the main item
            for (let i = 0; i < qty; i++) {
              addToCart({
                id: selectedItem.id,
                name: selectedItem.label,
                price: selectedItem.priceValue,
                image: selectedItem.image,
                prepStyle: prepStyle
              })
            }
            // Add each selected drink
            drinks.forEach(drink => {
              for (let i = 0; i < drink.qty; i++) {
                addToCart({
                  id: drink.id,
                  name: drink.name,
                  price: drink.price,
                  image: drink.image
                })
              }
            })
            setSelectedItem(null)
            setCartOpen(true)
          }}
        />
      )}
    </div>
  )
}

// ─── Page (Suspense for useSearchParams) ─────────────────────────────────────
export default function OrderPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: "#f5f5f5" }}>
        <div className="w-14 h-14 rounded-full flex items-center justify-center animate-bounce" style={{ background: BRAND_L }}>
          <Fish className="w-7 h-7" style={{ color: BRAND }} />
        </div>
        <p className="font-semibold text-gray-500 text-sm">Finding fresh fish near you…</p>
      </div>
    }>
      <OrderContent />
    </Suspense>
  )
}

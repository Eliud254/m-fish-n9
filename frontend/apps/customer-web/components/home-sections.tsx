"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Flame, Leaf, Clock, Star, Shield, ChevronRight } from "lucide-react"

const BRAND = "#EA3E28"

// ─── Category Grid — premium with labels, overlay, hover ──────────────────────
const CATEGORIES = [
  { img: "/fish_ugali.jpg", label: "Whole Fish", emoji: "🐟", href: "/order" },
  { img: "/fish_chips.jpg", label: "Fresh Fillets", emoji: "🍟", href: "/order" },
  { img: "/fish_platter.jpg", label: "Family Platters", emoji: "🍱", href: "/order" },
  { img: "/fish_burger.jpg", label: "Value Combos", emoji: "🍔", href: "/order" },
  { img: "/fish_pizza.jpg", label: "Fish Snacks", emoji: "🍕", href: "/order" },
  { img: "/coastal_rice.jpg", label: "Specialty", emoji: "🍚", href: "/order" },
]

export function CategoryGrid() {
  return (
    <section className="py-12 bg-white">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6">
        {/* Section header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-[11px] font-black uppercase tracking-widest text-[#EA3E28] mb-1">Browse Menu</p>
            <h2 className="text-2xl md:text-3xl font-black text-gray-900 leading-tight" style={{ fontFamily: "var(--font-sans)" }}>
              What are you craving?
            </h2>
          </div>
          <Link
            href="/order"
            className="hidden sm:flex items-center gap-1 text-sm font-bold text-[#EA3E28] hover:gap-2 transition-all duration-200"
          >
            See all <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Category grid — 4 cols on mobile, 8 on desktop */}
        <div className="grid grid-cols-4 md:grid-cols-6 gap-2 md:gap-3">
          {CATEGORIES.map((cat, i) => (
            <Link
              key={i}
              href={cat.href}
              className="group relative flex flex-col items-center gap-2 cursor-pointer"
            >
              {/* Image circle */}
              <div className="relative w-full overflow-hidden rounded-2xl border-2 border-transparent group-hover:border-[#EA3E28]/40 transition-all duration-300 shadow-sm group-hover:shadow-xl group-hover:-translate-y-1"
                style={{ aspectRatio: "1/1" }}>
                <Image
                  src={cat.img}
                  alt={cat.label}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent group-hover:from-black/70 transition-all duration-300" />
                {/* Emoji */}
                <span className="absolute bottom-2 left-2 text-xl leading-none drop-shadow-lg">{cat.emoji}</span>
              </div>
              {/* Label */}
              <p className="text-center text-[11px] md:text-xs font-bold text-gray-700 group-hover:text-[#EA3E28] transition-colors duration-200 leading-tight">
                {cat.label}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── How It Works ─────────────────────────────────────────────────────────────
const STEPS = [
  {
    step: "01",
    title: "Choose your fish",
    desc: "Browse 15+ menu categories from top-rated Nairobi kitchens and markets.",
    emoji: "🐟",
    color: "#FFF2F0",
    border: "#FDDAD6",
  },
  {
    step: "02",
    title: "Pick prep style",
    desc: "Deep fried, wet fry, grilled or fresh — choose exactly how you want it.",
    emoji: "🍳",
    color: "#FFF8F0",
    border: "#FDE8C8",
  },
  {
    step: "03",
    title: "Get it delivered",
    desc: "Track your rider in real time. Fresh, hot, and delivered fast to your door.",
    emoji: "🛵",
    color: "#F0FDF4",
    border: "#BBF7D0",
  },
]

export function HowItWorks() {
  return (
    <section className="py-14 bg-gray-50">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6">
        <div className="text-center mb-10">
          <p className="text-[11px] font-black uppercase tracking-widest text-[#EA3E28] mb-2">Simple & Fast</p>
          <h2 className="text-2xl md:text-3xl font-black text-gray-900 leading-tight" style={{ fontFamily: "var(--font-sans)" }}>
            How m-FISH works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {/* Connector line (desktop only) */}
          <div className="hidden md:block absolute top-14 left-[33%] right-[33%] h-0.5 bg-gray-200 z-0" />

          {STEPS.map((step, i) => (
            <div
              key={i}
              className="relative z-10 flex flex-col items-center text-center p-6 bg-white rounded-2xl shadow-sm border hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group"
              style={{ borderColor: step.border }}
            >
              {/* Step badge */}
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-4 transition-transform duration-300 group-hover:scale-110"
                style={{ background: step.color }}
              >
                {step.emoji}
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Step {step.step}</span>
              <h3 className="text-base font-extrabold text-gray-900 mb-2" style={{ fontFamily: "var(--font-sans)", lineHeight: 1.2 }}>
                {step.title}
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── App Download ─────────────────────────────────────────────────────────────
export function AppDownload() {
  return (
    <section className="py-12 bg-white">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6">
        <div
          className="relative flex flex-col md:flex-row items-stretch overflow-hidden rounded-3xl shadow-xl"
          style={{ background: "linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #0a0a0a 100%)" }}
        >
          {/* Left content */}
          <div className="flex-1 p-8 md:p-12 flex flex-col justify-center z-10">
            <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-3 py-1 mb-4 w-fit">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] font-bold text-white/80 uppercase tracking-wider">Coming Soon</span>
            </div>
            <h2 className="text-2xl md:text-4xl font-black text-white leading-tight mb-3" style={{ fontFamily: "var(--font-sans)" }}>
              m-FISH on your<br />
              <span style={{ color: "#FF6B50" }}>phone</span>
            </h2>
            <p className="text-white/60 text-sm mb-7 leading-relaxed max-w-xs">
              Quick and easy orders, exclusive savings, live rider tracking and loyalty rewards — all in your pocket.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#" className="flex items-center gap-2.5 bg-white text-gray-900 rounded-xl px-4 py-2.5 hover:bg-gray-100 transition-colors shadow-lg group">
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-.22.15-2.16 3.8.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.84M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                </svg>
                <div>
                  <div className="text-[9px] text-gray-500 leading-none">Download on the</div>
                  <div className="text-xs font-bold">App Store</div>
                </div>
              </a>
              <a href="#" className="flex items-center gap-2.5 bg-white text-gray-900 rounded-xl px-4 py-2.5 hover:bg-gray-100 transition-colors shadow-lg">
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3.18 23.76A2 2 0 0 1 2 22V2a2 2 0 0 1 1.18-1.76l11.19 11.75L3.18 23.76zm15.29-8.61L5.32 22.51l9.7-5.55 3.45-1.81zM22 12a2 2 0 0 1-1.11 1.79L17.76 15.5 14.12 12l3.64-3.5 3.13 1.71A2 2 0 0 1 22 12zM5.32 1.49L18.47 8.9 15.02 10.7 3.18.24A2 2 0 0 1 5.32 1.49z" />
                </svg>
                <div>
                  <div className="text-[9px] text-gray-500 leading-none">Get it on</div>
                  <div className="text-xs font-bold">Google Play</div>
                </div>
              </a>
            </div>
          </div>

          {/* Right: decorative map visual */}
          <div className="flex-1 relative min-h-[200px] md:min-h-0 overflow-hidden">
            <div className="absolute inset-0 opacity-20">
              <svg className="w-full h-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
                {[30, 60, 90, 120, 150, 180, 210, 240, 270].map(y => <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="white" strokeWidth="0.5" />)}
                {[40, 80, 120, 160, 200, 240, 280, 320, 360, 400].map(x => <line key={x} x1={x} y1="0" x2={x} y2="300" stroke="white" strokeWidth="0.5" />)}
                <path d="M60 240 Q120 180 180 140 Q250 100 330 70" stroke="#FF6B50" strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray="8,4" />
                <circle cx="60" cy="240" r="8" fill="#FF6B50" />
                <circle cx="330" cy="70" r="8" fill="#FF6B50" />
                <circle cx="330" cy="70" r="20" fill="#FF6B50" fillOpacity="0.2" />
              </svg>
            </div>
            {/* Floating cards */}
            <div className="absolute top-6 right-6 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl px-4 py-3 max-w-[180px]">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">🛵</span>
                <p className="text-xs font-extrabold text-white">Rider nearby!</p>
              </div>
              <p className="text-[11px] text-white/60">Arriving in ~8 minutes</p>
            </div>
            <div className="absolute bottom-6 left-6 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl px-4 py-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <p className="text-xs font-extrabold text-white">4.9 • Just delivered</p>
              </div>
              <p className="text-[11px] text-white/60">"Super fresh Tilapia! 🐟"</p>
            </div>
          </div>

          {/* Decorative brand blob */}
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-10" style={{ background: BRAND }} />
          <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full opacity-10" style={{ background: "#FF6B50" }} />
        </div>
      </div>
    </section>
  )
}

// ─── Promo Banner ─────────────────────────────────────────────────────────────
const TICKER_DISHES = [
  { name: "Fish & Ugali", img: "/fish_ugali.jpg", discount: "-25%", price: "KSh 650", href: "/order" },
  { name: "Fish & Chips", img: "/fish_chips.jpg", discount: "-20%", price: "KSh 700", href: "/order" },
  { name: "Fish & Chapati", img: "/fish_wrap.jpg", discount: "-15%", price: "KSh 600", href: "/order" },
  { name: "Fish & Coconut Rice", img: "/coastal_rice.jpg", discount: "-25%", price: "KSh 750", href: "/order" },
  { name: "Fish Burger", img: "/fish_burger.jpg", discount: "-20%", price: "KSh 550", href: "/order" },
  { name: "Fish Pizza", img: "/fish_pizza.jpg", discount: "-25%", price: "KSh 1,200", href: "/order" },
  { name: "Grilled Fish Platter", img: "/fish_platter.jpg", discount: "-30%", price: "KSh 2,400", href: "/order" },
]

export function PromoBanner() {
  return (
    <section className="w-full overflow-hidden relative" style={{ background: BRAND }}>
      {/* Decorative circle */}
      <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-36 h-36 rounded-full bg-black/10 pointer-events-none" />

      {/* Main text */}
      <div className="relative max-w-[1200px] mx-auto px-4 md:px-6 py-14 text-center">
        <span className="absolute top-6 left-16 text-white/20 text-3xl select-none">✦</span>
        <span className="absolute top-8 right-32 text-white/15 text-2xl select-none">✦</span>
        <span className="absolute bottom-8 right-20 text-white/20 text-3xl select-none">✦</span>



        <h2 className="text-3xl md:text-5xl font-black text-white mb-4 leading-tight" style={{ fontFamily: "var(--font-sans)" }}>
          Up to 25% off<br />
          <span className="text-white/80">meal deals</span>
        </h2>
        <p className="text-white/80 text-sm md:text-base max-w-lg mx-auto leading-relaxed mb-6">
          Need a midweek pick-me-up, a break from cooking for the family or just fancy your favourite seafood dish?
        </p>
        <Link
          href="/order"
          className="inline-flex items-center gap-2 bg-white font-extrabold px-7 py-3 rounded-full text-sm hover:bg-gray-100 transition-all hover:scale-105 shadow-xl"
          style={{ color: BRAND }}
        >
          Order now <ArrowRight className="w-4 h-4" />
        </Link>
        <p className="text-white/40 text-[10px] mt-4">
          Subject to availability. Participating kitchens only. Terms apply.
        </p>
      </div>

      {/* Refined Menu Food Ticker / Pill Badges Marquee */}
      <div className="relative overflow-hidden w-full bg-black/15 py-4 border-t border-white/15">
        <div className="flex items-center gap-5 animate-marquee whitespace-nowrap">
          {[...TICKER_DISHES, ...TICKER_DISHES, ...TICKER_DISHES].map((dish, i) => (
            <Link
              key={i}
              href={dish.href}
              className="inline-flex items-center gap-3.5 pl-2 pr-6 py-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-base font-semibold shadow-sm hover:bg-white/25 hover:scale-105 transition-all cursor-pointer shrink-0"
            >
              <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-white/60 shadow shrink-0">
                <Image src={dish.img} alt={dish.name} fill className="object-cover" />
              </div>
              <span className="font-semibold text-base tracking-tight">{dish.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Testimonials ────────────────────────────────────────────────────────────
const REVIEWS = [
  {
    name: "Wanjiru M.",
    location: "Westlands, Nairobi",
    avatar: "🧑🏾‍🦱",
    rating: 5,
    text: "Best fish delivery in Nairobi! The tilapia arrived piping hot and super fresh. Will definitely order again every week. 🐟",
    dish: "Fish + Ugali + Sukuma",
  },
  {
    name: "Brian O.",
    location: "Kasarani",
    avatar: "👨🏿",
    rating: 5,
    text: "I love how I can choose my preparation style — wet fry is my go-to. Fast delivery and very professional packaging.",
    dish: "Crispy Fish & Chips",
  },
  {
    name: "Amina K.",
    location: "Eastleigh, Nairobi",
    avatar: "👩🏽",
    rating: 5,
    text: "Ordered the family platter and it was absolutely amazing. Great value for money and everyone in the family loved it!",
    dish: "m-FISH Family Platter",
  },
]

export function Testimonials() {
  return (
    <section className="py-14 bg-white">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-black text-gray-900 leading-tight" style={{ fontFamily: "var(--font-sans)" }}>
            What Nairobians are saying
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {REVIEWS.map((review, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 p-6 flex flex-col gap-4 group"
            >
              {/* Stars */}
              <div className="flex items-center gap-1">
                {Array.from({ length: review.rating }).map((_, s) => (
                  <Star key={s} className="w-4 h-4 text-amber-400 fill-amber-400" />
                ))}
              </div>

              {/* Review text */}
              <p className="text-sm text-gray-700 leading-relaxed flex-1 italic">"{review.text}"</p>

              {/* Dish badge */}
              <div className="inline-flex items-center gap-1.5 bg-[#FFF2F0] border border-[#FDDAD6] rounded-full px-3 py-1 w-fit">
                <span className="text-xs">🐟</span>
                <span className="text-[11px] font-bold text-[#EA3E28]">{review.dish}</span>
              </div>

              {/* Reviewer */}
              <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-xl shrink-0">
                  {review.avatar}
                </div>
                <div>
                  <p className="text-sm font-extrabold text-gray-900 leading-tight">{review.name}</p>
                  <p className="text-[11px] text-gray-500">{review.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Business Cards ───────────────────────────────────────────────────────────
const CARDS = [
  {
    title: "Partner with us",
    desc: "Join m-FISH and reach more customers than ever. We handle delivery, so you can focus on the food.",
    img: "/fish_platter.jpg",
    href: "/partner",
    badge: "🤝 For Restaurants",
  },
  {
    title: "Ride with us",
    desc: "The freedom to fit work around your life. Plus great fees, perks and discounts.",
    img: "/fish_chips.jpg",
    href: "/driver",
    badge: "🛵 For Riders",
  },
  {
    title: "m-FISH for Work",
    desc: "From team lunches to meal allowances for your late-night workers, we've got your workplace meals covered.",
    img: "/fish_burger.jpg",
    href: "/business",
    badge: "💼 For Business",
  },
  {
    title: "Gift Cards",
    desc: "Looking for a unique way to treat your friends and family? Give the gift of great seafood.",
    img: "/fish_pizza.jpg",
    href: "/gift-cards",
    badge: "🎁 Gift Ideas",
  },
]

export function BusinessCards() {
  return (
    <section className="py-14 bg-gray-50">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6">
        <div className="mb-8">
          <p className="text-[11px] font-black uppercase tracking-widest text-[#EA3E28] mb-1">Grow With Us</p>
          <h2 className="text-2xl md:text-3xl font-black text-gray-900 leading-tight" style={{ fontFamily: "var(--font-sans)" }}>
            More ways to use m-FISH
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CARDS.map((card, i) => (
            <Link
              key={i}
              href={card.href}
              className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              {/* Image */}
              <div className="relative w-full overflow-hidden" style={{ aspectRatio: "4/3" }}>
                <Image
                  src={card.img}
                  alt={card.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                {/* Badge */}
                <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-gray-800 text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-sm">
                  {card.badge}
                </span>
              </div>

              {/* Content */}
              <div className="p-5 flex flex-col flex-1">
                <h3 className="text-base font-extrabold text-gray-900 mb-2 leading-tight group-hover:text-[#EA3E28] transition-colors duration-200">
                  {card.title}
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed flex-1 mb-4">{card.desc}</p>
                <div
                  className="flex items-center gap-1.5 text-sm font-bold transition-colors"
                  style={{ color: BRAND }}
                >
                  Get started <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Trust Strip ─────────────────────────────────────────────────────────────
export function TrustStrip() {
  return null
}

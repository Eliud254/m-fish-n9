"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  Clock,
  Facebook,
  Fish,
  Flame,
  Instagram,
  Plus,
  Twitter,
  Users,
  UtensilsCrossed,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { useCart } from "./cart-context"

interface PillarItem {
  id: string
  num: string
  title: string
  tagline: string
  bg: string
  accent: string
  icon: LucideIcon
  dish: string
  price: number
  prepTime: string
  desc: string
  image: string
}

const PASTEL_PILLARS: PillarItem[] = [
  {
    id: "wetfry",
    num: "01",
    title: "Wet Fry & Deep Fried",
    tagline: "Whole Lake Victoria Tilapia",
    bg: "#FFF6F4",
    accent: "#EA3E28",
    icon: Fish,
    dish: "Deep Fried Tilapia (Large)",
    price: 850,
    prepTime: "20-25 mins",
    desc: "Crispy deep-fried or tomato-and-herb wet fry whole tilapia, scored and cooked to order alongside warm ugali.",
    image: "/fish_ugali.jpg",
  },
  {
    id: "curry",
    num: "02",
    title: "Curry & Stews",
    tagline: "Coconut Swahili & Smoked Catfish",
    bg: "#FDF6E7",
    accent: "#B45309",
    icon: Flame,
    dish: "Coconut Swahili Fish Curry",
    price: 1100,
    prepTime: "25-30 mins",
    desc: "Tender fillets simmered in coastal coconut cream infused with cardamom, fresh lime, and herbs over spiced rice.",
    image: "/coastal_rice.jpg",
  },
  {
    id: "fillets",
    num: "03",
    title: "Perch Fillets & Chips",
    tagline: "100% Boneless Nile Perch",
    bg: "#F2F5F9",
    accent: "#2563EB",
    icon: UtensilsCrossed,
    dish: "Crispy Nile Perch Fillet",
    price: 750,
    prepTime: "15-20 mins",
    desc: "Boneless Lake Victoria Nile Perch strips coated in seasoned crumbs and fried golden with hand-cut chips.",
    image: "/fish_burger.jpg",
  },
  {
    id: "platters",
    num: "04",
    title: "Family Feasts",
    tagline: "Family Samaki Platter Feast",
    bg: "#F4EDE2",
    accent: "#DC2626",
    icon: Users,
    dish: "Family Samaki Platter Feast",
    price: 2200,
    prepTime: "30-35 mins",
    desc: "Whole fried tilapia, wet-fry tilapia, 500g Nile perch fillets, double ugali, sukuma wiki, and fresh kachumbari. Serves 4–5.",
    image: "/fish_platter.jpg",
  },
  {
    id: "lake",
    num: "05",
    title: "Lake Specials",
    tagline: "Omena Fry & Fish Fingers",
    bg: "#EDF5EE",
    accent: "#15803D",
    icon: Award,
    dish: "Lake Delicacy Omena Fry",
    price: 450,
    prepTime: "15 mins",
    desc: "Sun-dried Silver Cyprinid (Omena) pan-seared with sweet onions, green peppers, tomatoes, and mild chillies.",
    image: "/fish_chips.jpg",
  },
]

// ─── 1. "What's on M-Fish?" Accordion Showcase ─────────────────────────────────
export function WhatsOnDeckSection() {
  const [activeCard, setActiveCard] = useState<string>("wetfry")
  const [addedItem, setAddedItem] = useState<string | null>(null)
  const { addToCart, setIsOpen } = useCart()

  const handleQuickAdd = (dishName: string, price: number, image: string, desc: string, id: string) => {
    addToCart({
      id: `pillar-${id}`,
      name: dishName,
      price,
      image,
      description: desc,
      prepStyle: dishName.includes("Wet Fry") ? "Wet Fry Stew" : "Crispy Fried",
      options: { side: "Ugali" },
    })
    setAddedItem(id)
    setTimeout(() => setAddedItem(null), 1500)
    setIsOpen(true)
  }

  return (
    <section id="whats-on-mfish" className="py-16 sm:py-24 bg-[#FCF9F2] border-b border-stone-200/70 overflow-hidden">
      <div className="max-w-[1240px] mx-auto px-4 md:px-8">
        <div className="text-center max-w-xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-5xl font-black text-gray-950 tracking-[-0.02em] leading-tight mb-3">
            What&apos;s on M-Fish?
          </h2>
          <p className="text-gray-600 text-sm sm:text-base font-normal max-w-md mx-auto mb-7 leading-relaxed">
            Every dish is cooked fresh to order in our central kitchens and packed hot for delivery.
          </p>

          <div className="flex items-center justify-center gap-3">
            <Link
              href="/menu"
              className="px-6 py-2.5 rounded-full bg-[#EA3E28] hover:bg-[#d3331f] text-white text-xs font-bold transition-colors"
            >
              Order Online
            </Link>
            <Link
              href="/menu"
              className="px-6 py-2.5 rounded-full bg-white border border-stone-300 hover:border-gray-900 text-gray-900 text-xs font-bold transition-colors"
            >
              View Full Menu
            </Link>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-3.5 h-auto lg:h-[430px] max-w-[1240px] mx-auto">
          {PASTEL_PILLARS.map((col) => {
            const isExpanded = activeCard === col.id
            const Icon = col.icon

            return (
              <div
                key={col.id}
                onClick={() => setActiveCard(col.id)}
                className={`rounded-3xl cursor-pointer transition-all duration-500 overflow-hidden border relative ${
                  isExpanded
                    ? "lg:flex-[4.2] p-6 sm:p-8 border-black/[0.08] shadow-sm"
                    : "lg:flex-[0.85] p-5 border-black/[0.05] hover:border-black/15"
                }`}
                style={{ backgroundColor: col.bg }}
              >
                {isExpanded ? (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 h-full">
                    {/* Left Content Column */}
                    <div className="md:col-span-6 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-black/[0.06] shrink-0">
                            <Icon className="w-4 h-4" style={{ color: col.accent }} strokeWidth={2} />
                          </div>
                          <div>
                            <h3 className="text-xl sm:text-2xl font-black text-gray-950 leading-tight">
                              {col.title}
                            </h3>
                            <p className="text-xs font-medium text-gray-500">
                              {col.tagline}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-baseline justify-between gap-3 border-t border-black/[0.08] pt-5 mb-2.5">
                          <span className="text-lg sm:text-xl font-bold text-gray-950 leading-snug">
                            {col.dish}
                          </span>
                          <span className="text-base sm:text-lg font-black text-gray-950 shrink-0">
                            KSh {col.price.toLocaleString()}
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6">
                          {col.desc}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleQuickAdd(col.dish, col.price, col.image, col.desc, col.id)
                          }}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#EA3E28] hover:bg-[#d3331f] text-white text-xs font-bold transition-colors"
                        >
                          {addedItem === col.id ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                          <span>{addedItem === col.id ? "Added to Cart" : "Add to Cart"}</span>
                        </button>

                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500">
                          <Clock className="w-3.5 h-3.5 text-gray-400" />
                          <span>{col.prepTime}</span>
                        </span>
                      </div>
                    </div>

                    {/* Right Explicit-Height Culinary Photo */}
                    <div className="md:col-span-6 flex items-center">
                      <div className="relative w-full h-[220px] sm:h-[260px] lg:h-[364px] rounded-2xl overflow-hidden bg-white shadow-sm border-2 border-white">
                        <Image
                          src={col.image}
                          alt={col.dish}
                          fill
                          className="object-cover object-center"
                          sizes="(max-width: 768px) 100vw, 45vw"
                          priority
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex lg:flex-col items-center justify-between h-full py-0.5 gap-4">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-black/[0.06] shrink-0">
                      <Icon className="w-4 h-4" style={{ color: col.accent }} strokeWidth={2} />
                    </div>

                    <div className="my-auto hidden lg:flex items-center justify-center">
                      <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-gray-800 rotate-180 [writing-mode:vertical-rl] select-none whitespace-nowrap">
                        {col.title}
                      </span>
                    </div>

                    <div className="lg:hidden flex-1 text-left">
                      <p className="text-sm font-bold text-gray-900">{col.title}</p>
                      <p className="text-xs text-gray-500">{col.tagline}</p>
                    </div>

                    <div className="w-8 h-8 rounded-full bg-white/80 border border-black/[0.06] flex items-center justify-center shrink-0 text-gray-700">
                      <Plus className="w-3.5 h-3.5" />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// ─── 2. Moving Network Cards ("Built around every order") ─────────────────────
export function JoinNetworkSection() {
  const CARDS = [
    {
      role: "Whole Lake Tilapia",
      tag: "Signature Kitchen",
      desc: "Deep-fried or rich wet-fry tilapia scored with herbs and dispatched piping hot with warm ugali.",
      linkText: "Order now",
      href: "/menu",
      img: "/fish_ugali.jpg",
      cardBg: "#FAF3EA",
      border: "border-[#E8DAC8]",
    },
    {
      role: "Ride with M-Fish",
      tag: "Rider Partners",
      desc: "Deliver hot sealed meals on your own schedule with clear payouts and smart route dispatch.",
      linkText: "Apply to ride",
      href: "/riders",
      img: "/hero.png",
      cardBg: "#FDF2EF",
      border: "border-[#F2D6CE]",
    },
    {
      role: "Feasts for teams & families",
      tag: "Group Platters",
      desc: "Share whole fish platters crafted for office lunches, family dinners, and weekend gatherings.",
      linkText: "View platters",
      href: "/menu",
      img: "/fish_platter.jpg",
      cardBg: "#F7F1E8",
      border: "border-[#E6D9C7]",
    },
    {
      role: "Coastal coconut curries",
      tag: "Slow-Simmered",
      desc: "Boneless fish fillets simmered daily in fragrant spiced coconut sauce alongside seasoned rice.",
      linkText: "Explore curries",
      href: "/menu",
      img: "/coastal_rice.jpg",
      cardBg: "#FBF5E6",
      border: "border-[#EADDC2]",
    },
    {
      role: "Crispy perch & chips",
      tag: "Cooked Fresh",
      desc: "Seasoned boneless perch flash-fried to a golden crunch in fresh oil alongside hand-cut chips.",
      linkText: "Explore menu",
      href: "/menu",
      img: "/fish_chips.jpg",
      cardBg: "#F4F1EA",
      border: "border-[#E2DCD0]",
    },
    {
      role: "Handcrafted fish burgers",
      tag: "Quick Bites",
      desc: "Crunchy fillet burgers layered with crisp lettuce, ripe tomatoes, and house tartar sauce.",
      linkText: "Browse menu",
      href: "/menu",
      img: "/fish_burger.jpg",
      cardBg: "#FBF0EC",
      border: "border-[#EED4CA]",
    },
  ]

  const ALL_CARDS = [...CARDS, ...CARDS]

  return (
    <section
      id="network"
      className="py-16 sm:py-24 bg-gradient-to-b from-[#FCF9F2] via-[#F2EAE0] to-[#FCF9F2] overflow-hidden"
    >
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 mb-8 sm:mb-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h2 className="text-3xl sm:text-4xl font-black text-gray-950 tracking-[-0.02em]">
            Built around every order
          </h2>
          <Link
            href="/menu"
            className="text-xs sm:text-sm font-bold text-gray-800 hover:text-[#EA3E28] inline-flex items-center gap-1.5 transition-colors"
          >
            <span>Explore full menu</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
        <div className="animate-infinite-marquee py-2">
          {ALL_CARDS.map((card, i) => (
            <Link
              key={i}
              href={card.href}
              style={{ backgroundColor: card.cardBg }}
              className={`w-[272px] min-[375px]:w-[300px] sm:w-[350px] min-h-[450px] sm:min-h-[520px] mr-4 sm:mr-6 shrink-0 rounded-3xl overflow-hidden border ${card.border} hover:border-gray-400/70 transition-colors flex flex-col justify-between group/card`}
            >
              <div className="relative w-full h-[240px] sm:h-[295px] overflow-hidden shrink-0">
                <Image
                  src={card.img}
                  alt={card.role}
                  fill
                  className="object-cover object-center group-hover/card:scale-[1.03] transition-transform duration-700"
                  sizes="(max-width: 374px) 272px, (max-width: 768px) 300px, 350px"
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-20 pointer-events-none"
                  style={{
                    background: `linear-gradient(to top, ${card.cardBg} 12%, transparent 100%)`,
                  }}
                />
              </div>

              <div className="px-6 sm:px-7 pb-7 pt-2 flex flex-col flex-1 justify-between">
                <div>
                  <span className="text-[11px] font-bold text-gray-500 block mb-1.5">
                    {card.tag}
                  </span>
                  <h3 className="text-xl sm:text-[22px] font-extrabold text-gray-950 mb-2.5 leading-snug group-hover/card:text-[#EA3E28] transition-colors">
                    {card.role}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                    {card.desc}
                  </p>
                </div>

                <div className="pt-4 mt-5 border-t border-black/[0.07] flex items-center justify-between text-xs font-bold text-[#EA3E28]">
                  <span>{card.linkText}</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── 3. Red Editorial Feature Banner ──────────────────────────────────────────
export function BigOrangeBanner() {
  return (
    <section className="py-14 sm:py-20 bg-[#FCF9F2] px-4 sm:px-8">
      <div className="max-w-[1240px] mx-auto">
        <div className="rounded-3xl sm:rounded-[36px] bg-[#EA3E28] text-white p-8 sm:p-12 lg:p-14 overflow-hidden grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 flex flex-col items-start text-left">
            <h2 className="text-3xl sm:text-5xl lg:text-[54px] font-black tracking-[-0.02em] leading-[1.04] mb-4">
              Hungry? Place your order now.
            </h2>
            <p className="text-red-50/90 text-sm sm:text-base font-normal max-w-lg leading-relaxed mb-8">
              From golden whole tilapia and spiced fish rice bowls to full family platters—cooked in our kitchens and delivered hot to your door.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/menu"
                className="px-6 py-3 rounded-full bg-white text-gray-950 hover:bg-gray-100 text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors"
              >
                <span>Order on M-Fish</span>
                <ArrowRight className="w-4 h-4 text-[#EA3E28]" />
              </Link>

              <div className="flex items-center gap-2 pl-1">
                <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="w-9 h-9 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#EA3E28] flex items-center justify-center transition-colors">
                  <Instagram className="w-4 h-4" />
                </a>
                <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter" className="w-9 h-9 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#EA3E28] flex items-center justify-center transition-colors">
                  <Twitter className="w-4 h-4" />
                </a>
                <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="w-9 h-9 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#EA3E28] flex items-center justify-center transition-colors">
                  <Facebook className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="relative w-full aspect-[4/3] sm:aspect-square rounded-2xl overflow-hidden bg-black/10">
              <Image
                src="/mfish-box-3.jpg"
                alt="M-Fish golden crispy fish fillets box with fresh lemon"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 40vw"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── 4. "M-Fish has you covered" Editorial Showcase ────────────────────────────
export function ChowdeckCoveredSection() {
  const [activeFilter, setActiveFilter] = useState("All")

  const FILTERS = ["All", "Kitchen & Catch", "Fleet & Delivery", "Customer Tables"]

  const STORIES = [
    {
      title: "Whole Deep-Fried Tilapia, Served Crisp",
      desc: "Crisp skin, seasoned flesh, served beside warm ugali and fresh kachumbari.",
      location: "Kitchen Favorite",
      img: "/fish_ugali.jpg",
      tag: "Customer Tables",
      href: "/menu",
    },
    {
      title: "Partner Riders with Thermal Bags",
      desc: "Earn per trip with straightforward routing, insulated gear, and direct order hand-offs.",
      location: "Rider Network",
      img: "/hero.png",
      tag: "Fleet & Delivery",
      href: "/riders",
    },
    {
      title: "Coconut Fish Curry & Spiced Rice",
      desc: "Simmered fresh daily in small batches and packed hot for immediate delivery.",
      location: "Chef Special",
      img: "/coastal_rice.jpg",
      tag: "Kitchen & Catch",
      href: "/menu",
    },
    {
      title: "Weekend Samaki Feasts Around the Table",
      desc: "Whole crispy fish platters built to feed families and teams effortlessly.",
      location: "Family & Group Dining",
      img: "/fish_platter.jpg",
      tag: "Customer Tables",
      href: "/menu",
    },
    {
      title: "Boneless Perch Portions Sealed Fresh",
      desc: "Trimmed fresh catch flash-fried in clean sunflower oil for maximum crunch.",
      location: "Fresh Prep",
      img: "/mfish-box-1.jpg",
      tag: "Kitchen & Catch",
      href: "/menu",
    },
    {
      title: "Heat-Sealed Dispatch Packaging",
      desc: "Ventilated kraft bags and thermal boxes keep fillets crisp on the move.",
      location: "Thermal Seal",
      img: "/mfish-delivery-bag.jpg",
      tag: "Fleet & Delivery",
      href: "/order",
    },
    {
      title: "Shared Moments in the Sun",
      desc: "Crispy boneless perch boxes made for picnics, offices, and weekends.",
      location: "Outdoor Gatherings",
      img: "/mfish-family-picnic.jpg",
      tag: "Customer Tables",
      href: "/menu",
    },
    {
      title: "65°C Thermal Holding Containers",
      desc: "Temperature-controlled rider boxes built to hold crunch on every route.",
      location: "Delivery Standard",
      img: "/mfish-delivery-box.jpg",
      tag: "Fleet & Delivery",
      href: "/order",
    },
  ]

  const filtered =
    activeFilter === "All"
      ? STORIES
      : STORIES.filter((r) => r.tag === activeFilter)

  const gridColsClass =
    filtered.length <= 2
      ? "grid-cols-1 sm:grid-cols-2"
      : filtered.length === 3
        ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"

  return (
    <section className="py-16 sm:py-24 bg-white border-y border-stone-200/70">
      <div className="max-w-[1240px] mx-auto px-4 md:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 gap-5">
          <div>
            <h2 className="text-3xl sm:text-5xl font-black tracking-[-0.02em] text-gray-950 mb-2">
              M-Fish has you covered
            </h2>
            <p className="text-gray-600 text-sm sm:text-base max-w-xl font-normal leading-relaxed">
              Enter your delivery location and order—we handle fresh preparation, automatic kitchen routing, and doorstep delivery.
            </p>
          </div>

          <Link
            href="/menu"
            className="text-xs sm:text-sm font-bold text-[#EA3E28] hover:text-[#d3331f] inline-flex items-center gap-1.5 transition-colors shrink-0"
          >
            <span>Explore full menu</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar mb-8 border-b border-stone-200">
          {FILTERS.map((f) => {
            const isActive = activeFilter === f
            return (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors mb-2 ${
                  isActive
                    ? "bg-[#EA3E28] text-white"
                    : "bg-[#F6F2EA] text-gray-700 hover:bg-[#EDE6D8] hover:text-gray-950"
                }`}
              >
                {f}
              </button>
            )
          })}
        </div>

        {/* Responsive Balanced Story Cards */}
        <div className={`grid ${gridColsClass} gap-5`}>
          {filtered.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group bg-[#FCF9F2] rounded-3xl overflow-hidden border border-stone-200/80 hover:border-[#EA3E28]/40 transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
                <Image
                  src={item.img}
                  alt={item.title}
                  fill
                  className="object-cover object-center group-hover:scale-[1.03] transition-transform duration-700"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
              </div>

              <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between">
                <div>
                  <span className="text-[11px] font-bold text-gray-400 block mb-1.5">
                    {item.location}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-gray-950 leading-snug mb-2 group-hover:text-[#EA3E28] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-stone-200/80 flex items-center justify-between text-xs font-bold text-gray-700 group-hover:text-[#EA3E28] transition-colors">
                  <span>{item.tag}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#EA3E28]" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── 5. Split FAQ ("FAQs. | Ans.") ────────────────────────────────────────────
export function FAQSection() {
  const [selectedIdx, setSelectedIdx] = useState(0)

  const FAQS = [
    {
      q: "What makes M-Fish different?",
      a: "M-Fish controls the entire experience from sourcing and in-house preparation to doorstep delivery—simply enter your address and place your order for fresh, hot meals delivered fast.",
    },
    {
      q: "How do I place an order?",
      a: "Enter your delivery address, choose from Deep Fried Tilapia, Wet Fry Tilapia, spiced fish rice bowls, curries, or sharing platters, pick your sides, and check out in seconds.",
    },
    {
      q: "How fast is delivery?",
      a: "Meals are prepared fresh upon confirmation and dispatched directly in insulated 65°C thermal bags so every order arrives hot.",
    },
    {
      q: "How does delivery work?",
      a: "Simply enter your delivery address and place your order—our system coordinates fresh preparation and direct doorstep delivery for the fastest arrival.",
    },
    {
      q: "Can I customize my fish style and sides?",
      a: "Yes. Every fish meal lets you choose your preferred prep style—such as Crispy Deep Fried, Wet Fry, or Coconut Curry—paired with spiced rice, ugali, crisp chips, or fresh kachumbari.",
    },
    {
      q: "What payment options are supported?",
      a: "We support seamless mobile money (M-Pesa STK express) and digital checkout so your order is confirmed and sent straight to preparation.",
    },
  ]

  return (
    <section id="faqs" className="py-16 sm:py-24 bg-[#FCF9F2]">
      <div className="max-w-[1100px] mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5">
            <h2 className="text-4xl sm:text-5xl font-black text-gray-950 tracking-[-0.02em] mb-8">
              FAQs.
            </h2>

            <div className="space-y-1">
              {FAQS.map((faq, i) => {
                const isSelected = selectedIdx === i
                return (
                  <button
                    key={i}
                    onClick={() => setSelectedIdx(i)}
                    className={`w-full text-left py-3.5 px-3 text-xs sm:text-sm font-bold border-b transition-colors flex items-center justify-between gap-3 ${
                      isSelected
                        ? "text-[#EA3E28] border-[#EA3E28]"
                        : "text-gray-600 border-gray-200 hover:text-gray-950"
                    }`}
                  >
                    <span>{faq.q}</span>
                    <ArrowRight
                      className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                        isSelected ? "text-[#EA3E28] translate-x-0.5" : "text-gray-400"
                      }`}
                    />
                  </button>
                )
              })}
            </div>
          </div>

          <div className="md:col-span-7">
            <h3 className="text-4xl sm:text-5xl font-black text-gray-950 tracking-[-0.02em] mb-8">
              Ans.
            </h3>

            <div className="bg-[#FFC000] rounded-3xl p-8 sm:p-11 text-gray-950 min-h-[300px] flex flex-col justify-between">
              <p className="text-base sm:text-lg font-bold leading-relaxed">
                {FAQS[selectedIdx].a}
              </p>

              <div className="pt-6 mt-6 border-t border-black/10 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-black/75">
                <span>{FAQS[selectedIdx].q}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── 6. Web Order & Tracking Banner ───────────────────────────────────────────
export function AppDownload() {
  return (
    <section className="py-14 sm:py-20 bg-[#FCF9F2] border-t border-gray-200/70 px-4 sm:px-8">
      <div className="max-w-[1240px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          <div className="md:col-span-7 bg-[#EA3E28] text-white rounded-3xl p-8 sm:p-12 flex flex-col justify-between">
            <div>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black tracking-[-0.02em] leading-tight mb-4">
                Order and track in real time
              </h2>
              <p className="text-red-50/90 text-xs sm:text-sm font-normal max-w-md leading-relaxed mb-8">
                Customize your meal, approve M-Pesa checkout, and follow your rider from our kitchen to your doorstep.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/menu"
                  className="px-6 py-3 rounded-full bg-white text-gray-950 text-xs font-bold hover:bg-gray-100 transition-colors inline-flex items-center gap-1.5"
                >
                  <span>Browse Menu</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#EA3E28]" />
                </Link>
                <Link
                  href="/order"
                  className="px-6 py-3 rounded-full bg-[#171514] text-white text-xs font-bold hover:bg-black transition-colors inline-flex items-center gap-1.5"
                >
                  <span>Track Order</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          <div className="md:col-span-5 bg-[#EFE8DC] rounded-3xl overflow-hidden p-5 sm:p-6 flex items-center justify-center">
            <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-white">
              <Image
                src="/mfish-delivery-bag.jpg"
                alt="M-Fish branded thermal delivery packaging"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 40vw"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── 7. Partner With Us — Deliver with M-Fish ─────────────────────────────────
export function PartnerRidersSection() {
  return (
    <section id="partner" className="py-16 sm:py-24 bg-[#F5EFE6] border-t border-stone-200/70 px-4 sm:px-8">
      <div className="max-w-[1240px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center bg-white rounded-3xl border border-stone-200/80 p-7 sm:p-10 lg:p-12">
          <div className="md:col-span-6 relative h-[260px] sm:h-[340px] rounded-2xl overflow-hidden bg-stone-100">
            <Image
              src="/hero.png"
              alt="M-Fish delivery partner on route"
              fill
              className="object-cover object-center"
              sizes="(max-width: 768px) 100vw, 45vw"
            />
          </div>

          <div className="md:col-span-6 space-y-5">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#EA3E28] block mb-2">
                Partner with M-Fish
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-gray-950 tracking-[-0.02em] leading-tight">
                Deliver fresh food on your own schedule.
              </h2>
            </div>

            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              Join our growing rider network and earn dependable weekly income delivering freshly prepared fish dishes. Every approved rider receives an insulated thermal bag and steady orders from peak lunch and dinner rushes.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                href="/riders"
                className="px-6 py-3 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <span>Become a rider</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <span className="text-xs font-medium text-gray-500">
                Motorcycles, bicycles &amp; scooters welcome
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── Compatibility Exports ────────────────────────────────────────────────────
export function CategoryGrid() {
  return <WhatsOnDeckSection />
}

export function HowItWorks() {
  return <JoinNetworkSection />
}

export function BusinessCards() {
  return <BigOrangeBanner />
}

export function Testimonials() {
  return <ChowdeckCoveredSection />
}

export function PromoBanner() {
  return null
}

export function TrustStrip() {
  return null
}

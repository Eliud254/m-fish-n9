"use client"

import { useState } from "react"
import Link from "next/link"
import { Plus, Minus } from "lucide-react"

interface FaqItem {
  category: "Ordering & Menu" | "Delivery & Tracking" | "Payments" | "Riders"
  q: string
  a: string
}

const FAQ_ITEMS: FaqItem[] = [
  {
    category: "Ordering & Menu",
    q: "What makes M-Fish different?",
    a: "M-Fish controls the entire experience from sourcing and in-house preparation to doorstep delivery. Enter your address and place your order without worrying about which kitchen prepares it.",
  },
  {
    category: "Ordering & Menu",
    q: "Can I customize my fish style and sides?",
    a: "Yes. Every whole fish or fillet order lets you choose crispy deep-fried, herb wet-fry, or coconut curry, paired with warm ugali, spiced rice, chips, sukuma wiki, or kachumbari.",
  },
  {
    category: "Ordering & Menu",
    q: "Do you offer platters for families or teams?",
    a: "Yes. Our Family Samaki Platter and group bundles feed 4 to 6 people and arrive packed in separated thermal trays.",
  },
  {
    category: "Delivery & Tracking",
    q: "How does delivery routing work?",
    a: "When you check out, our system routes your order to the kitchen best positioned for your address and dispatches a rider directly to your drop-off point.",
  },
  {
    category: "Delivery & Tracking",
    q: "How long does preparation and delivery take?",
    a: "Meals cook fresh once your order confirms, typically taking 15 to 30 minutes depending on the dish, followed by direct dispatch in insulated 65°C bags.",
  },
  {
    category: "Delivery & Tracking",
    q: "How do I track an active order?",
    a: "Open Track Order from the navigation bar anytime or click your confirmation link to follow live preparation and delivery progress.",
  },
  {
    category: "Payments",
    q: "What payment options do you accept?",
    a: "You can pay securely at checkout with Mobile Money (M-Pesa STK Push) or cash on delivery where supported.",
  },
  {
    category: "Payments",
    q: "Do I need an account before ordering?",
    a: "You can browse and build your cart as a guest, then sign in or create an account at checkout so your addresses and past orders stay saved.",
  },
  {
    category: "Riders",
    q: "How do I sign up as an M-Fish rider?",
    a: "Go to Partner -> Riders in the navigation bar, review how riding works, and complete the 4-step application with your ID, vehicle, and payout details.",
  },
  {
    category: "Riders",
    q: "What vehicles are accepted for riders?",
    a: "Motorcycles, cars, electric scooters, bicycles, and on-foot couriers are welcome depending on your neighborhood.",
  },
]

const CATEGORIES = ["All", "Ordering & Menu", "Delivery & Tracking", "Payments", "Riders"] as const

export function FaqsClient() {
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>("All")
  const [openQuestion, setOpenQuestion] = useState<string | null>(FAQ_ITEMS[0].q)

  const filtered =
    selectedCategory === "All"
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === selectedCategory)

  return (
    <section className="bg-[#FCF9F2] py-12 sm:py-20 px-4 md:px-8">
      <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left Sticky Directory */}
        <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-black text-gray-950 tracking-[-0.02em]">
              Frequently asked questions
            </h1>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              Answers on ordering fresh fish, delivery tracking, checkout, and riding with M-Fish.
            </p>
          </div>

          <nav className="flex flex-wrap lg:flex-col gap-1.5 border-t border-stone-200/90 pt-4">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat)
                    const first =
                      cat === "All"
                        ? FAQ_ITEMS[0]
                        : FAQ_ITEMS.find((i) => i.category === cat)
                    setOpenQuestion(first ? first.q : null)
                  }}
                  className={`text-left px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    active
                      ? "bg-white text-[#EA3E28] border border-stone-200/90"
                      : "text-gray-700 hover:text-gray-950 hover:bg-white/60"
                  }`}
                >
                  {cat === "All" ? "All questions" : cat}
                </button>
              )
            })}
          </nav>

          <div className="border-t border-stone-200/90 pt-5 space-y-2 text-xs text-gray-600">
            <p>
              Curious how our kitchens work?{" "}
              <Link href="/why-mfish#story" className="font-semibold text-gray-950 underline hover:text-[#EA3E28]">
                Read our story
              </Link>
              .
            </p>
            <p>
              Already placed an order?{" "}
              <Link href="/order" className="font-semibold text-gray-950 underline hover:text-[#EA3E28]">
                Track it live
              </Link>
              .
            </p>
          </div>
        </div>

        {/* Right Clean Accordion List */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-stone-200/90 px-6 sm:px-8 divide-y divide-stone-200">
          {filtered.map((item) => {
            const isOpen = openQuestion === item.q
            return (
              <div key={item.q} className="py-5 sm:py-6">
                <button
                  type="button"
                  onClick={() => setOpenQuestion(isOpen ? null : item.q)}
                  className="w-full flex items-center justify-between gap-4 text-left"
                >
                  <span className="text-base font-bold text-gray-950">
                    {item.q}
                  </span>
                  <span className="text-gray-500 shrink-0">
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>

                {isOpen && (
                  <p className="mt-3 text-sm text-gray-600 leading-relaxed pr-8">
                    {item.a}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

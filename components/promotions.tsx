"use client"

import { Button } from "@/components/ui/button"
import { Clock, Gift, Users, Sparkles, Mail } from "lucide-react"
import { useScrollReveal } from "@/hooks/use-scroll-reveal"

const promotions = [
  {
    id: 1,
    title: "Welcome Bonus",
    description: "New to M-Fish? Get an amazing discount on your first order of KSh 2,000 or more.",
    discount: "25% OFF",
    code: "WELCOME25",
    validUntil: "Limited Time",
    icon: Gift,
    gradient: "from-red-600 to-red-700",
  },
  {
    id: 2,
    title: "Family Feast",
    description: "Perfect for gatherings! Order our family combos and get incredible value.",
    discount: "Buy 3 Get 1",
    code: "FAMILY4",
    validUntil: "This Week",
    icon: Users,
    gradient: "from-stone-800 to-stone-900",
  },
  {
    id: 3,
    title: "Happy Hour",
    description: "Beat the rush! Special prices on selected items during happy hours.",
    discount: "30% OFF",
    code: "HAPPY30",
    validUntil: "Daily 3–6 PM",
    icon: Clock,
    gradient: "from-red-700 to-stone-900",
  },
]

export function Promotions() {
  const revealRef = useScrollReveal()

  return (
    <section className="py-28 lg:py-36 bg-[var(--color-cream)] relative overflow-hidden">
      <div ref={revealRef} className="reveal max-w-7xl mx-auto px-5 md:px-8">
        {/* Header */}
        <div className="text-center mb-16 md:mb-20 max-w-2xl mx-auto">
          <span className="text-[11px] font-semibold tracking-[0.3em] text-red-600 uppercase">
            Exclusive Offers
          </span>
          <h2
            className="text-4xl sm:text-5xl lg:text-6xl text-stone-900 tracking-tight mt-4 mb-6"
            style={{ fontFamily: "var(--font-dm-serif), 'DM Serif Display', serif", lineHeight: 1 }}
          >
            Special <span className="text-red-600 italic">Deals</span>
          </h2>
          <p className="text-stone-500 text-base leading-relaxed">
            Don't miss these limited-time offers on your favorite tilapia dishes.
          </p>
        </div>

        {/* Promo Cards */}
        <div className="grid md:grid-cols-3 gap-5 lg:gap-6 mb-16 md:mb-20">
          {promotions.map((promo) => (
            <div
              key={promo.id}
              className="group rounded-3xl overflow-hidden transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_rgba(0,0,0,0.1)]"
            >
              <div className={`bg-gradient-to-br ${promo.gradient} text-white p-8 lg:p-9 relative overflow-hidden min-h-[320px] flex flex-col justify-between`}>
                {/* Decorative Circles */}
                <div className="absolute -top-8 -right-8 w-32 h-32 border border-white/10 rounded-full" />
                <div className="absolute -bottom-12 -left-12 w-40 h-40 border border-white/5 rounded-full" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-8">
                    <span className="text-[10px] font-semibold tracking-[0.2em] uppercase bg-white/15 px-3 py-1.5 rounded-full">
                      {promo.validUntil}
                    </span>
                    <promo.icon className="h-6 w-6 opacity-60" />
                  </div>

                  <h3
                    className="text-2xl tracking-tight mb-3"
                    style={{ fontFamily: "var(--font-dm-serif), 'DM Serif Display', serif" }}
                  >
                    {promo.title}
                  </h3>
                  <p className="text-white/70 text-sm leading-relaxed mb-6">
                    {promo.description}
                  </p>
                </div>

                <div className="relative z-10 space-y-3">
                  <div
                    className="text-3xl lg:text-4xl tracking-tight"
                    style={{ fontFamily: "var(--font-dm-serif), 'DM Serif Display', serif" }}
                  >
                    {promo.discount}
                  </div>
                  <span className="inline-block text-[11px] font-medium bg-white/15 rounded-full px-3 py-1.5 tracking-wider">
                    Code: {promo.code}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Newsletter Section */}
        <div className="bg-stone-900 rounded-3xl p-10 md:p-16 text-center relative overflow-hidden">
          {/* Decorative Elements */}
          <div className="absolute -top-16 -left-16 w-48 h-48 border border-white/5 rounded-full" />
          <div className="absolute -bottom-20 -right-20 w-56 h-56 border border-white/5 rounded-full" />

          <div className="relative z-10 max-w-lg mx-auto">
            <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-[11px] font-medium text-white/80 tracking-wider uppercase mb-8">
              <Mail className="h-3.5 w-3.5" />
              VIP Newsletter
            </div>

            <h3
              className="text-3xl md:text-4xl text-white tracking-tight mb-4"
              style={{ fontFamily: "var(--font-dm-serif), 'DM Serif Display', serif", lineHeight: 1.1 }}
            >
              Never Miss a <span className="text-red-400 italic">Deal</span>
            </h3>
            <p className="text-stone-400 text-sm leading-relaxed mb-8">
              Join our VIP list for exclusive offers, new menu drops, and early
              access to seasonal specials.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Your email address"
                className="flex-1 px-5 py-3.5 rounded-full bg-white/10 border border-white/10 text-white placeholder:text-stone-500 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-500/50 transition-all"
              />
              <Button className="bg-red-600 hover:bg-red-700 text-white px-7 py-3.5 rounded-full font-semibold text-sm transition-all duration-300">
                Subscribe
              </Button>
            </div>

            <p className="text-[11px] text-stone-500 mt-5">
              🎁 Get 15% off your next order when you subscribe
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Search, ShoppingCart, Truck, CheckCircle } from "lucide-react"
import { useScrollReveal } from "@/hooks/use-scroll-reveal"

const steps = [
  {
    icon: Search,
    number: "01",
    title: "Browse & Discover",
    description: "Explore our curated tilapia menu and find your perfect dish.",
  },
  {
    icon: ShoppingCart,
    number: "02",
    title: "Customize & Order",
    description: "Personalize your order and add to cart with a few taps.",
  },
  {
    icon: Truck,
    number: "03",
    title: "Fast Delivery",
    description: "Our riders deliver your fresh meal in under 60 minutes.",
  },
  {
    icon: CheckCircle,
    number: "04",
    title: "Savor & Enjoy",
    description: "Indulge in delicious tilapia crafted just for you.",
  },
]

export function HowItWorks() {
  const revealRef = useScrollReveal()

  return (
    <section className="py-28 lg:py-36 bg-white relative overflow-hidden">
      {/* Background Accents */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-stone-200 to-transparent" />

      <div ref={revealRef} className="reveal max-w-7xl mx-auto px-5 md:px-8">
        {/* Header */}
        <div className="text-center mb-16 md:mb-20 max-w-2xl mx-auto">
          <span className="text-[11px] font-semibold tracking-[0.3em] text-red-600 uppercase">
            Simple Process
          </span>
          <h2
            className="text-4xl sm:text-5xl lg:text-6xl text-stone-900 tracking-tight mt-4 mb-6"
            style={{ fontFamily: "var(--font-dm-serif), 'DM Serif Display', serif", lineHeight: 1 }}
          >
            How It <span className="text-red-600 italic">Works</span>
          </h2>
          <p className="text-stone-500 text-base leading-relaxed max-w-lg mx-auto">
            Getting your favorite tilapia has never been easier. Four simple
            steps to restaurant-quality food at home.
          </p>
        </div>

        {/* Steps with Connected Line */}
        <div className="relative">
          {/* Horizontal Connector Line (Desktop) */}
          <div className="hidden lg:block absolute top-[52px] left-[12%] right-[12%] h-px">
            <div className="w-full h-full border-t-2 border-dashed border-stone-200" />
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative group">
                <div className="bg-white rounded-3xl p-8 lg:p-7 border border-stone-100 text-center transition-all duration-500 hover:border-stone-200 hover:shadow-[0_20px_40px_rgba(0,0,0,0.04)] hover:-translate-y-1 h-full flex flex-col items-center">
                  {/* Step Number */}
                  <div className="relative mb-6">
                    <div className="w-[104px] h-[104px] rounded-full bg-stone-50 flex items-center justify-center mx-auto transition-all duration-500 group-hover:bg-red-50">
                      <span
                        className="text-3xl text-stone-300 group-hover:text-red-600 transition-colors duration-500"
                        style={{ fontFamily: "var(--font-dm-serif), 'DM Serif Display', serif" }}
                      >
                        {step.number}
                      </span>
                    </div>
                    {/* Icon Badge */}
                    <div className="absolute -bottom-1 -right-1 w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <step.icon className="h-4 w-4 text-white" />
                    </div>
                  </div>

                  <h3
                    className="text-xl text-stone-900 tracking-tight mb-3"
                    style={{ fontFamily: "var(--font-dm-serif), 'DM Serif Display', serif" }}
                  >
                    {step.title}
                  </h3>
                  <p className="text-sm text-stone-500 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

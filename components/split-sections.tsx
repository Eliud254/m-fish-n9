"use client"

import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import Image from "next/image"
import { useScrollReveal } from "@/hooks/use-scroll-reveal"

const sections = [
  {
    id: 1,
    title: "Delicious tilapia delivered to your doorstep",
    description:
      "Your favorite tilapia dishes, delivered fresh to your door across Nairobi. From crispy fish to grilled perfection, every craving covered.",
    features: ["Fresh daily preparation", "60-minute delivery", "Premium quality guaranteed"],
    cta: "Order Now",
    image: "/mfish-friends-picnic.jpg",
    imageAlt: "Friends enjoying M-fish tilapia",
    reverse: false,
  },
  {
    id: 2,
    title: "Save with M-Fish premium delivery",
    description:
      "Get unlimited free delivery and exclusive member prices on all your favorite tilapia dishes. Save money while enjoying premium quality.",
    features: ["KSh 0 delivery fees", "Exclusive member prices", "Priority support"],
    cta: "Try M-Fish",
    image: "/mfish-box-1.jpg",
    imageAlt: "M-fish premium combo meal",
    reverse: true,
    highlight: true,
  },
]

export function SplitSections() {
  return (
    <div>
      {sections.map((section, sectionIdx) => {
        return <SplitSection key={section.id} section={section} index={sectionIdx} />
      })}
    </div>
  )
}

function SplitSection({ section, index }: { section: typeof sections[0]; index: number }) {
  const revealRef = useScrollReveal()

  return (
    <section className={`py-24 lg:py-32 ${index % 2 === 0 ? "bg-white" : "bg-[var(--color-cream)]"}`}>
      <div ref={revealRef} className="reveal max-w-7xl mx-auto px-5 md:px-8">
        <div
          className={`grid lg:grid-cols-2 gap-12 lg:gap-20 items-center ${section.reverse ? "lg:grid-flow-col-dense" : ""
            }`}
        >
          {/* Content */}
          <div className={`space-y-8 ${section.reverse ? "lg:col-start-2" : ""}`}>
            <h2
              className="text-3xl md:text-4xl lg:text-5xl text-stone-900 tracking-tight"
              style={{ fontFamily: "var(--font-dm-serif), 'DM Serif Display', serif", lineHeight: 1.05 }}
            >
              {section.title}
            </h2>
            <p className="text-stone-500 text-base leading-relaxed max-w-md">
              {section.description}
            </p>
            <ul className="space-y-3">
              {section.features.map((feature, idx) => (
                <li key={idx} className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
                  <span className="text-[15px] text-stone-700 font-medium">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <Button className="h-13 px-8 bg-stone-900 hover:bg-red-600 text-white rounded-full font-semibold text-[15px] shadow-lg hover:shadow-red-500/15 transition-all duration-300 group">
                {section.cta}
                <ArrowRight className="h-4 w-4 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </div>
          </div>

          {/* Image */}
          <div
            className={`relative ${section.reverse ? "lg:col-start-1 lg:row-start-1" : ""}`}
          >
            <div className="relative overflow-hidden rounded-3xl group">
              <Image
                src={section.image}
                alt={section.imageAlt}
                width={700}
                height={500}
                className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              {/* Subtle gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />

              {section.highlight && (
                <div className="absolute top-5 right-5 bg-red-600 text-white rounded-full px-4 py-1.5 text-[11px] font-semibold tracking-wider uppercase shadow-lg">
                  Most Popular
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

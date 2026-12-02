"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"

const STANDARDS = [
  {
    title: "Cooked after you order",
    desc: "Whole fish and fillets go into fresh oil only once your ticket confirms. Nothing sits under warmers.",
  },
  {
    title: "Automatic kitchen routing",
    desc: "Enter your street or drop-off pin once and we route your order to the kitchen best placed to deliver it hot.",
  },
  {
    title: "Thermal sealed dispatch",
    desc: "Vented trays keep fried skin crisp while heated 65°C delivery bags hold warmth all the way to your door.",
  },
]

const CUSTOMER_STEPS = [
  {
    step: "Step 1",
    title: "Enter your delivery address",
    desc: "Type your street or drop-off area in the top bar or homepage so dispatch knows where to send your meal.",
  },
  {
    step: "Step 2",
    title: "Pick your fish style and sides",
    desc: "Choose crispy deep-fried tilapia, herb wet-fry, boneless perch fillets, or coconut curry with warm ugali, rice, or chips.",
  },
  {
    step: "Step 3",
    title: "Follow your rider to the door",
    desc: "Track live kitchen preparation and direct rider drop-off from your Track Order screen until hand-off.",
  },
]

export function WhyMFishClient() {
  const storyRef = useRef<HTMLElement>(null)
  const howItWorksRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (typeof window === "undefined") return
    const target =
      window.location.hash === "#how-it-works"
        ? howItWorksRef.current
        : window.location.hash === "#story"
        ? storyRef.current
        : null
    if (target) {
      const timer = setTimeout(() => {
        target.scrollIntoView({ behavior: "smooth", block: "start" })
      }, 80)
      return () => clearTimeout(timer)
    }
  }, [])

  const scrollToStory = () => {
    storyRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <div>
      {/* ─── Wide Magazine Opener ─────────────────────────────────────────── */}
      <section className="bg-[#FCF9F2] pt-10 pb-14 sm:pt-16 sm:pb-20 px-4 md:px-8">
        <div className="max-w-[1000px] mx-auto space-y-8">
          <div className="max-w-2xl space-y-4">
            <h1 className="text-4xl sm:text-5xl font-black text-gray-950 tracking-[-0.025em] leading-[1.06]">
              Fresh fish, cooked to order and delivered hot.
            </h1>
            <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
              Most takeaway fish loses its crunch before it leaves the block. We run dedicated fish kitchens and our own thermal dispatch so every plate reaches your table crisp and hot.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={scrollToStory}
                className="px-6 py-3 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white text-sm font-semibold transition-colors"
              >
                How it works
              </button>
              <Link
                href="/menu"
                className="px-6 py-3 rounded-xl bg-white border border-stone-300 hover:border-gray-900 text-gray-900 text-sm font-semibold transition-colors"
              >
                Browse menu
              </Link>
            </div>
          </div>

          <div className="relative w-full h-[260px] sm:h-[420px] rounded-2xl overflow-hidden bg-stone-200 border border-stone-200/80">
            <Image
              src="/fish_platter.jpg"
              alt="M-Fish whole crispy tilapia platter"
              fill
              priority
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 1000px"
            />
          </div>
        </div>
      </section>

      {/* ─── Our Story (#story) ───────────────────────────────────────────── */}
      <section
        id="story"
        ref={storyRef}
        className="bg-white border-y border-stone-200/80 py-14 sm:py-20 px-4 md:px-8 scroll-mt-24"
      >
        <div className="max-w-[1000px] mx-auto space-y-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="md:col-span-5">
              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-stone-100 border border-stone-200/80">
                <Image
                  src="/mfish-delivery-bag.jpg"
                  alt="M-Fish insulated thermal delivery bag"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 400px"
                />
              </div>
            </div>

            <div className="md:col-span-7 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight leading-snug">
                One kitchen standard from fresh catch to your table.
              </h2>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Good fried or wet-fry fish takes discipline: proper scoring, clean sunflower oil, balanced spices, and immediate packing. Rather than handing dishes to third-party couriers juggling multiple restaurants at once, M-Fish keeps cooking and delivery under one roof.
              </p>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                You enter your address once and choose what you want to eat. Our system routes your order behind the scenes, our cooks drop fresh fish on demand, and a rider brings it straight to you in a heated bag.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2">
            {STANDARDS.map((item) => (
              <div key={item.title} className="border-t border-stone-300 pt-4 space-y-2">
                <h3 className="text-base font-bold text-gray-950">{item.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How Ordering Works (#how-it-works) ───────────────────────────── */}
      <section
        id="how-it-works"
        ref={howItWorksRef}
        className="bg-[#FCF9F2] py-14 sm:py-20 px-4 md:px-8 scroll-mt-24"
      >
        <div className="max-w-[1000px] mx-auto space-y-10">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight">
              How ordering works
            </h2>
            <p className="text-sm sm:text-base text-gray-600">
              No branch hunting or cold hand-offs.
            </p>
          </div>

          <div className="border-t border-stone-300/80 divide-y divide-stone-300/80">
            {CUSTOMER_STEPS.map((item) => (
              <div
                key={item.step}
                className="py-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline"
              >
                <span className="md:col-span-3 text-xs font-bold text-[#EA3E28]">
                  {item.step}
                </span>
                <div className="md:col-span-9 space-y-1.5">
                  <h3 className="text-lg font-bold text-gray-950">{item.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed max-w-xl">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 flex flex-wrap items-center gap-4">
            <Link
              href="/menu"
              className="px-6 py-3 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white text-sm font-semibold transition-colors"
            >
              Order from the menu
            </Link>
            <Link
              href="/riders"
              className="px-6 py-3 rounded-xl bg-white border border-stone-300 hover:border-gray-900 text-gray-900 text-sm font-semibold transition-colors"
            >
              Deliver with M-Fish
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

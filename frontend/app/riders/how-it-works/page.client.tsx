"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

const ONBOARDING_STEPS = [
  {
    num: "Step 1",
    title: "Submit your application",
    desc: "Fill out the four-part registration form with your ID, vehicle details, preferred delivery area, and payout account.",
  },
  {
    num: "Step 2",
    title: "Document review and gear kit",
    desc: "Our operations team verifies your ID and license within 24 to 48 hours, activates your rider login, and gets your thermal bag ready.",
  },
  {
    num: "Step 3",
    title: "Go online and take orders",
    desc: "Open the rider portal whenever you want to work, switch online, collect sealed kitchen orders, and watch weekly earnings add up.",
  },
]

const SHIFT_BASICS = [
  {
    title: "No waiting in restaurant lines",
    desc: "Kitchens finish packing and sealing your order before dispatch calls you in. Walk up, match the ticket number, and ride.",
  },
  {
    title: "Pick shifts that suit your week",
    desc: "Ride lunch peaks, evening dinners, weekends, or full days. You log off whenever you want without asking a dispatcher.",
  },
  {
    title: "Weekly payouts straight to you",
    desc: "Trip earnings show up in your rider portal as soon as you drop an order and settle weekly via mobile money or bank.",
  },
]

export function RiderHowItWorksClient() {
  const storyRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash === "#story") {
      const timer = setTimeout(() => {
        storyRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
      }, 80)
      return () => clearTimeout(timer)
    }
  }, [])

  const scrollToStory = () => {
    storyRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <div>
      {/* ─── Editorial Opener (Centered, Magazine Style) ──────────────────── */}
      <section className="bg-[#FCF9F2] pt-10 pb-14 sm:pt-14 sm:pb-20 px-4 md:px-8">
        <div className="max-w-[960px] mx-auto space-y-8">
          <Link
            href="/riders"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-950 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Rider Partners</span>
          </Link>

          <div className="space-y-4 max-w-2xl">
            <h1 className="text-4xl sm:text-5xl font-black text-gray-950 tracking-[-0.025em] leading-[1.06]">
              How riding with M-Fish works.
            </h1>
            <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
              A closer look at how our kitchen dispatch operates, what happens during a shift, and what you need to start delivering.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/riders#apply"
                className="px-6 py-3 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white text-sm font-semibold transition-colors"
              >
                Apply to ride
              </Link>
              <button
                type="button"
                onClick={scrollToStory}
                className="px-6 py-3 rounded-xl bg-white border border-stone-300 hover:border-gray-900 text-gray-900 text-sm font-semibold transition-colors"
              >
                Jump to the rider story
              </button>
            </div>
          </div>

          <div className="relative w-full h-[260px] sm:h-[420px] rounded-2xl overflow-hidden bg-stone-200 border border-stone-200/80">
            <Image
              src="/hero.png"
              alt="M-Fish rider ready for dispatch"
              fill
              priority
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 960px"
            />
          </div>
        </div>
      </section>

      {/* ─── Rider Story (#story) ─────────────────────────────────────────── */}
      <section
        id="story"
        ref={storyRef}
        className="bg-white border-y border-stone-200/80 py-14 sm:py-20 px-4 md:px-8 scroll-mt-24"
      >
        <div className="max-w-[960px] mx-auto space-y-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="md:col-span-5">
              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-stone-100 border border-stone-200/80">
                <Image
                  src="/mfish-delivery-bag.jpg"
                  alt="M-Fish thermal delivery bag"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 400px"
                />
              </div>
            </div>

            <div className="md:col-span-7 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight leading-snug">
                Built so riders spend time moving, not waiting around.
              </h2>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Most delivery apps send riders into busy restaurant dining rooms fifteen minutes before the kitchen finishes cooking. That wasted counter time cuts directly into how many trips you complete in a rush hour.
              </p>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Because M-Fish cooks and packs every meal inside our own kitchens, our dispatch system only assigns your pickup when a sealed thermal box is minutes from leaving the pass. You collect the bag, take the shortest route to the customer, and move straight onto the next order.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
            {SHIFT_BASICS.map((item) => (
              <div key={item.title} className="border-t border-stone-300 pt-4 space-y-2">
                <h3 className="text-base font-bold text-gray-950">{item.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Onboarding Steps & Requirements ──────────────────────────────── */}
      <section className="bg-[#FCF9F2] py-14 sm:py-20 px-4 md:px-8">
        <div className="max-w-[960px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="md:col-span-7 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight">
              Three steps to start riding
            </h2>

            <div className="border-t border-stone-300/80 divide-y divide-stone-300/80">
              {ONBOARDING_STEPS.map((st) => (
                <div key={st.num} className="py-5 space-y-1.5">
                  <span className="text-xs font-bold text-[#EA3E28]">{st.num}</span>
                  <h3 className="text-base font-bold text-gray-950">{st.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{st.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-5 bg-white rounded-2xl border border-stone-200/90 p-6 sm:p-7 space-y-5">
            <h3 className="text-lg font-bold text-gray-950">
              What you need to apply
            </h3>

            <ul className="space-y-2.5 text-sm text-gray-700 leading-relaxed list-disc pl-4 marker:text-[#EA3E28]">
              <li>At least 18 years old with a valid government ID or passport.</li>
              <li>Valid license and plate registration for motorcycles or cars.</li>
              <li>Smartphone with mobile data for live route updates.</li>
              <li>Mobile money or bank account in your name for weekly payouts.</li>
            </ul>

            <p className="text-xs text-gray-500 pt-3 border-t border-stone-200 leading-relaxed">
              Accepted vehicles: Motorcycle, Car, Electric Scooter, Bicycle, or On Foot.
            </p>

            <div className="pt-1">
              <Link
                href="/riders#apply"
                className="w-full h-11 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white text-sm font-semibold inline-flex items-center justify-center transition-colors"
              >
                Open rider application
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

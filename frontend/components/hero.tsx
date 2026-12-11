"use client"

import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { MapPin, ArrowRight } from "lucide-react"

export function Hero() {
  const router = useRouter()
  const [address, setAddress] = useState("")

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const clean = address.trim()
    if (clean) {
      localStorage.setItem("mfish-delivery-address", clean)
      router.push(`/menu?address=${encodeURIComponent(clean)}`)
    } else {
      router.push("/menu")
    }
  }

  return (
    <section className="relative overflow-hidden bg-[#FCF9F2] pt-10 sm:pt-16 pb-12 sm:pb-20">
      {/* Centered Global Brand Typography & Address Bar */}
      <div className="max-w-[820px] mx-auto px-4 text-center relative mb-10 sm:mb-14">
        <h1 className="text-[2rem] min-[375px]:text-4xl sm:text-6xl lg:text-[66px] font-black text-gray-950 tracking-[-0.03em] leading-[1.04] mb-4">
          <span className="block">Signature fish dishes,</span>
          <span className="block">made to order.</span>
        </h1>
        <p className="text-gray-600 text-base sm:text-lg font-normal max-w-2xl mx-auto mb-8 leading-relaxed">
          From whole crispy tilapia and spiced fish rice bowls to curries, burgers, and sharing platters—cooked fresh in our central kitchens and delivered hot to your door.
        </p>

        <form onSubmit={handleSubmit} className="max-w-lg mx-auto">
          <div className="flex items-center bg-white rounded-2xl sm:rounded-full p-1.5 border border-gray-200 shadow-sm focus-within:border-gray-900 transition-colors">
            <div className="flex items-center px-2.5 sm:px-3.5 py-1.5 flex-1 min-w-0">
              <MapPin className="w-4 h-4 text-[#EA3E28] shrink-0 mr-2.5" />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter your delivery address"
                className="w-full bg-transparent text-sm sm:text-[15px] font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 min-[375px]:px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-full bg-[#EA3E28] hover:bg-[#d3331f] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors shrink-0"
            >
              <span className="hidden min-[375px]:inline">Find Food</span>
              <span className="sr-only">Find Food</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>

      {/* Clean Uncluttered Editorial Photography */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
          <div className="md:col-span-8 relative h-[280px] sm:h-[400px] lg:h-[440px] rounded-3xl overflow-hidden bg-stone-200">
            <Image
              src="/fish_platter.jpg"
              alt="M-Fish whole crispy tilapia platter shared at the table"
              fill
              priority
              className="object-cover object-center"
              sizes="(max-width: 768px) 100vw, 66vw"
            />
          </div>

          <div className="md:col-span-4 relative h-[260px] sm:h-[400px] lg:h-[440px] rounded-3xl overflow-hidden bg-stone-200">
            <Image
              src="/hero.png"
              alt="M-Fish delivery rider with thermal bag"
              fill
              priority
              className="object-cover object-center"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

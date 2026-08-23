"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { AddressAutocomplete } from "./address-autocomplete"
import { ArrowRight } from "lucide-react"

export function Hero() {
  const router = useRouter()

  const handleAddressSelect = (addr: string) => {
    router.push(`/order?address=${encodeURIComponent(addr)}`)
  }

  return (
    <section className="border-b border-gray-100 relative overflow-hidden" style={{ background: "#F8F6F3" }}>
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-1/3 h-full bg-[#FFF2F0] rounded-bl-[100px] -z-10" />

      <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-12 md:py-20">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-10">
          
          {/* Left: Content */}
          <div className="flex-1 max-w-xl z-10">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 tracking-tight leading-[1.1] mb-6" style={{ fontFamily: "var(--font-sans)" }}>
              Fresh Fish Dishes,<br />
              Delivered to your<br />
              <span className="text-[#EA3E28]">Doorstep.</span>
            </h1>
            <p className="text-base md:text-lg text-gray-600 mb-8 font-medium max-w-md">
              The freshest catch, straight to your plate. Enter your delivery address to find restaurants near you.
            </p>

            <div className="relative max-w-md shadow-2xl rounded-full">
              <AddressAutocomplete 
                variant="hero" 
                placeholder="Enter delivery address" 
                onSelect={handleAddressSelect}
                countryCode="ke"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                <div className="w-9 h-9 bg-[#EA3E28] rounded-full flex items-center justify-center text-white shadow-md">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Bike Hero Image */}
          <div className="flex-1 relative z-10 hidden md:block">
            <div className="relative w-full aspect-square max-w-[500px] ml-auto">
              {/* Note: using standard img tags as fallback for Image if needed, assuming /hero.png exists */}
              <Image 
                src="/hero.png" 
                alt="Delivery Rider with Bike" 
                fill 
                className="object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-500" 
                priority
              />
            </div>
          </div>
          
        </div>
      </div>
    </section>
  )
}

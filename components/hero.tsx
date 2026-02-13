"use client"

import Link from "next/link"

export function Hero() {
  return (
    <section className="bg-white border-b border-gray-100">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-10 md:py-14">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Left: Order prompt */}
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-gray-900 uppercase tracking-tight leading-tight">
              How Would You Like To<br />Order Today?
            </h1>
            <p className="text-sm text-gray-500 mt-2 font-medium">
              Delivery &amp; Pick up now available
            </p>
          </div>

          {/* Right: Info */}
          <div className="text-sm text-gray-500">
            <span>Order fresh tilapia for delivery. </span>
            <Link href="/locations" className="text-red-600 font-semibold hover:underline">
              Find a hub near you
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

"use client"

import { Button } from "@/components/ui/button"
import Image from "next/image"
import Link from "next/link"

export function Hero() {
  return (
    <section className="relative bg-gradient-to-r from-red-700 to-red-600 text-white overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-full">
        <div className="grid lg:grid-cols-2 gap-8 items-center py-10 lg:py-16 min-h-[70vh]">
          {/* Left Content - Text and CTA */}
          <div className="order-2 lg:order-1 text-center lg:text-left z-10">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black leading-tight tracking-tight mb-4">
              CLICK & FISH
            </h1>
            <p className="text-lg sm:text-xl mb-6 max-w-xl mx-auto lg:mx-0 opacity-95">
              Fresh tilapia delivered to your doorstep in Nairobi
            </p>
            <Link href="/menu" className="inline-block">
              <Button className="bg-white text-red-600 hover:bg-gray-100 text-base font-bold px-7 py-5 h-auto rounded-full border-2 border-white transition-all duration-300 hover:scale-105 hover:shadow-lg transform-gpu">
                ORDER NOW
                <svg className="ml-2 w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </Button>
            </Link>
          </div>

          {/* Right Content - Hero Image */}
          <div className="relative order-1 lg:order-2 h-[400px] sm:h-[500px] lg:h-[600px] w-full -mt-6 lg:mt-0">
            <div className="absolute inset-0">
              <Image
                src="/hero-image.png"
                alt="Delicious M-Fish Tilapia Dish"
                fill
                className="object-contain object-center scale-105 lg:scale-110"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
                quality={100}
              />
            </div>
            {/* Delivery Badge */}
            <div className="absolute bottom-6 right-0 bg-white/90 backdrop-blur-sm p-3 rounded-l-lg shadow-lg">
              <div className="text-red-600 font-bold text-sm flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                  <path d="M3 4a1 1 0 00-1 1v1a1 1 0 001 1h1.5l.5.955V17a1 1 0 001 1h10a1 1 0 001-1v-9.045l.5-.955H18a1 1 0 001-1V5a1 1 0 00-1-1H3z" />
                </svg>
                FAST DELIVERY
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden -z-0">
        <div className="absolute -right-32 -top-32 w-[600px] h-[600px] bg-red-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
        <div className="absolute -left-32 -bottom-32 w-[600px] h-[600px] bg-yellow-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
      </div>
    </section>
  )
}

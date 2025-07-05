import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MapPin, Search, Star } from "lucide-react"
import Image from "next/image"

export function Hero() {
  return (
    <section className="relative min-h-[30vh] bg-gradient-to-br from-red-500 via-red-600 to-red-700 text-white overflow-hidden">
      {/* Enhanced Background Pattern */}
      <div className="absolute inset-0">
        <div className="absolute top-10 left-10 w-64 h-64 bg-white/5 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-white/5 rounded-full blur-3xl animate-float"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/10"></div>
      </div>

      <div className="container relative z-10 px-4 py-6">
        <div className="grid lg:grid-cols-2 gap-8 items-center min-h-[25vh]">
          {/* Left Content */}
          <div className="space-y-4 lg:pr-6">
            {/* Enhanced Badge */}
            <div className="flex justify-center lg:justify-start">
              <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-full px-4 py-2 text-xs font-bold border border-white/20 shadow-xl">
                <Star className="h-3 w-3 text-yellow-300 fill-current" />
                <span>Kenya's #1 Tilapia Restaurant</span>
              </div>
            </div>

            {/* Enhanced Main Headline */}
            <div className="space-y-2 text-center lg:text-left">
              <h1 className="text-3xl lg:text-5xl font-black leading-tight tracking-tight">
                <span className="block">FREE DELIVERY</span>
                <span className="block text-2xl lg:text-4xl text-red-200 font-light">ON FIRST ORDER</span>
              </h1>
              <p className="text-base lg:text-lg text-red-100 leading-relaxed max-w-md font-light mx-auto lg:mx-0">
                Fresh, crispy tilapia dishes delivered in 30 minutes across Kenya.
              </p>
            </div>

            {/* Enhanced Search Bar */}
            <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-1.5 shadow-xl max-w-lg border border-white/20">
              <div className="flex items-center gap-2">
                <div className="flex-1 relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Enter delivery address"
                    className="pl-10 h-8 border-0 text-gray-900 text-sm font-medium bg-transparent focus:ring-0 placeholder:text-gray-500"
                  />
                </div>
                <Button className="bg-red-600 hover:bg-red-700 h-7 px-4 rounded-xl font-bold text-sm shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                  <Search className="h-3 w-3 mr-1" />
                  Find
                </Button>
              </div>
            </div>

            {/* Enhanced CTA Buttons */}
            <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
              <Button className="bg-white text-red-600 hover:bg-red-50 h-8 px-5 rounded-xl font-black text-sm shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                Order Now
              </Button>
              <Button
                variant="outline"
                className="border-2 border-white text-white hover:bg-white hover:text-red-600 bg-transparent h-8 px-5 rounded-xl font-black text-sm transition-all duration-300 hover:scale-105"
              >
                Learn More
              </Button>
            </div>
          </div>

          {/* Enhanced Right Content - New M-fish Images */}
          <div className="relative">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-3">
                <div className="relative overflow-hidden rounded-xl shadow-lg transform rotate-2 hover:rotate-0 transition-all duration-500 hover:scale-105">
                  <Image
                    src="/mfish-delivery-box.jpg"
                    alt="M-fish Delivery Box"
                    width={150}
                    height={180}
                    className="w-full h-auto object-cover"
                  />
                </div>
                <div className="relative overflow-hidden rounded-xl shadow-lg transform -rotate-1 hover:rotate-0 transition-all duration-500 hover:scale-105">
                  <Image
                    src="/mfish-friends-indoor.jpg"
                    alt="Friends enjoying M-fish together"
                    width={150}
                    height={150}
                    className="w-full h-auto object-cover"
                  />
                </div>
              </div>
              <div className="space-y-3 mt-6">
                <div className="relative overflow-hidden rounded-xl shadow-lg transform -rotate-2 hover:rotate-0 transition-all duration-500 hover:scale-105">
                  <Image
                    src="/mfish-family-picnic.jpg"
                    alt="Family enjoying M-fish picnic"
                    width={150}
                    height={170}
                    className="w-full h-auto object-cover"
                  />
                </div>
                <div className="relative overflow-hidden rounded-xl shadow-lg transform rotate-1 hover:rotate-0 transition-all duration-500 hover:scale-105">
                  <Image
                    src="/mfish-delivery-bag.jpg"
                    alt="M-fish Delivery Bag"
                    width={150}
                    height={130}
                    className="w-full h-auto object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Enhanced Floating Stats */}
            <div className="absolute -top-2 -left-2 bg-white text-red-600 rounded-xl p-2 shadow-lg animate-float">
              <div className="text-center">
                <div className="text-sm font-black">30min</div>
                <div className="text-xs font-bold text-gray-600">Fast</div>
              </div>
            </div>
            <div className="absolute -bottom-2 -right-2 bg-yellow-400 text-black rounded-xl p-2 shadow-lg animate-pulse-slow">
              <div className="text-center">
                <div className="text-sm font-black">4.9★</div>
                <div className="text-xs font-bold">Top</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

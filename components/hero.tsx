import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MapPin, Search, Star } from "lucide-react"
import Image from "next/image"

export function Hero() {
  return (
    <section className="relative min-h-[80vh] bg-gradient-to-br from-red-500 via-red-600 to-red-700 text-white overflow-hidden">
      {/* Enhanced Background Pattern */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-20 right-20 w-[500px] h-[500px] bg-white/5 rounded-full blur-3xl animate-float"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white/3 rounded-full blur-3xl"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/10"></div>
      </div>

      <div className="container relative z-10 px-4 py-16">
        <div className="grid lg:grid-cols-2 gap-16 items-center min-h-[70vh]">
          {/* Left Content */}
          <div className="space-y-8 lg:pr-8">
            {/* Enhanced Badge */}
            <div className="inline-flex items-center gap-3 bg-white/15 backdrop-blur-sm rounded-full px-6 py-3 text-sm font-bold border border-white/20 shadow-xl">
              <Star className="h-4 w-4 text-yellow-300 fill-current" />
              <span>Kenya's #1 Tilapia Restaurant</span>
            </div>

            {/* Enhanced Main Headline */}
            <div className="space-y-4">
              <h1 className="text-5xl lg:text-7xl font-black leading-tight tracking-tight">
                <span className="block">FREE DELIVERY</span>
                <span className="block text-4xl lg:text-6xl text-red-200 font-light">ON FIRST ORDER</span>
              </h1>
              <p className="text-xl lg:text-2xl text-red-100 leading-relaxed max-w-lg font-light">
                Fresh, crispy tilapia dishes delivered to your door in 30 minutes. Experience the taste of premium
                quality across Kenya.
              </p>
            </div>

            {/* Enhanced Search Bar */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-2 shadow-2xl max-w-xl border border-white/20">
              <div className="flex items-center gap-3">
                <div className="flex-1 relative">
                  <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    placeholder="Enter delivery address in Kenya"
                    className="pl-12 h-12 border-0 text-gray-900 text-lg font-medium bg-transparent focus:ring-0 placeholder:text-gray-500"
                  />
                </div>
                <Button className="bg-red-600 hover:bg-red-700 h-10 px-6 rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                  <Search className="h-5 w-5 mr-2" />
                  Find Food
                </Button>
              </div>
            </div>

            {/* Enhanced CTA Buttons */}
            <div className="flex flex-wrap gap-4">
              <Button
                size="lg"
                className="bg-white text-red-600 hover:bg-red-50 h-12 px-8 rounded-2xl font-black text-lg shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
              >
                Order Now
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-white text-white hover:bg-white hover:text-red-600 bg-transparent h-12 px-8 rounded-2xl font-black text-lg transition-all duration-300 hover:scale-105"
              >
                Learn More
              </Button>
            </div>
          </div>

          {/* Enhanced Right Content - Real M-fish Images */}
          <div className="relative">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-6">
                <div className="relative overflow-hidden rounded-3xl shadow-2xl transform rotate-3 hover:rotate-0 transition-all duration-700 hover:scale-105">
                  <Image
                    src="/mfish-box-1.jpg"
                    alt="M-fish Crispy Tilapia Box"
                    width={280}
                    height={350}
                    className="w-full h-auto object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                </div>
                <div className="relative overflow-hidden rounded-3xl shadow-2xl transform -rotate-2 hover:rotate-0 transition-all duration-700 hover:scale-105">
                  <Image
                    src="/mfish-box-2.jpg"
                    alt="M-fish Combo with Drinks"
                    width={280}
                    height={280}
                    className="w-full h-auto object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                </div>
              </div>
              <div className="space-y-6 mt-12">
                <div className="relative overflow-hidden rounded-3xl shadow-2xl transform -rotate-3 hover:rotate-0 transition-all duration-700 hover:scale-105">
                  <Image
                    src="/mfish-box-3.jpg"
                    alt="M-fish Fresh Combo"
                    width={280}
                    height={320}
                    className="w-full h-auto object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                </div>
                <div className="relative overflow-hidden rounded-3xl shadow-2xl transform rotate-2 hover:rotate-0 transition-all duration-700 hover:scale-105">
                  <Image
                    src="/mfish-box-4.jpg"
                    alt="M-fish Premium Meal"
                    width={280}
                    height={250}
                    className="w-full h-auto object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                </div>
              </div>
            </div>

            {/* Enhanced Floating Stats */}
            <div className="absolute -top-4 -left-4 bg-white text-red-600 rounded-3xl p-4 shadow-2xl animate-float">
              <div className="text-center">
                <div className="text-2xl font-black">30min</div>
                <div className="text-xs font-bold text-gray-600">Delivery</div>
              </div>
            </div>
            <div className="absolute -bottom-4 -right-4 bg-yellow-400 text-black rounded-3xl p-4 shadow-2xl animate-pulse-slow">
              <div className="text-center">
                <div className="text-2xl font-black">4.9★</div>
                <div className="text-xs font-bold">Rating</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

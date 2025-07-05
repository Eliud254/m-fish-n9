import { Button } from "@/components/ui/button"
import { ArrowRight, TrendingUp, Users } from "lucide-react"
import Image from "next/image"

export function BusinessOpportunities() {
  return (
    <div>
      {/* Partnership CTA */}
      <section className="py-28 bg-gray-50">
        <div className="container px-4">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-3 bg-red-100 text-red-600 rounded-full px-8 py-4 text-sm font-bold mb-10">
              <Users className="h-5 w-5" />
              Join Our Network
            </div>
            <h2 className="text-5xl lg:text-6xl font-black text-gray-900 mb-8">
              Unlocking opportunity for Dashers and businesses across Kenya
            </h2>
            <div className="bg-white rounded-3xl p-16 shadow-2xl">
              <h3 className="text-3xl font-black text-gray-900 mb-6">Sign up to dash and get paid</h3>
              <p className="text-gray-600 mb-10 leading-relaxed text-xl">
                Deliver fresh tilapia dishes across Kenya and earn money on your schedule. Join thousands of drivers
                making great income with M-fish delivery.
              </p>
              <Button className="bg-red-600 hover:bg-red-700 h-16 px-12 rounded-2xl font-black text-xl group shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                Start earning today
                <ArrowRight className="h-6 w-6 ml-3 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Business Growth */}
      <section className="py-28 bg-white">
        <div className="container px-4">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="relative">
              <div className="relative overflow-hidden rounded-3xl shadow-2xl hover:shadow-3xl transition-all duration-500 hover:scale-105">
                <Image
                  src="/mfish-box-4.jpg"
                  alt="M-fish business partnership"
                  width={700}
                  height={600}
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
              </div>
              <div className="absolute -top-6 -right-6 bg-green-500 text-white rounded-3xl p-6 shadow-2xl animate-float">
                <div className="flex items-center gap-3">
                  <TrendingUp className="h-8 w-8" />
                  <div>
                    <div className="font-black text-2xl">+150%</div>
                    <div className="text-sm opacity-90 font-semibold">Revenue</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-10">
              <div className="inline-flex items-center gap-3 bg-red-100 text-red-600 rounded-full px-6 py-3 text-sm font-bold">
                <TrendingUp className="h-5 w-5" />
                Business Growth
              </div>
              <h2 className="text-5xl lg:text-6xl font-black text-gray-900 leading-tight">
                Grow your business with M-fish
              </h2>
              <p className="text-2xl text-gray-600 leading-relaxed">
                Partner with M-fish to reach more customers and grow your tilapia restaurant across Kenya. Our platform
                helps local businesses thrive with powerful tools and dedicated support.
              </p>
              <ul className="space-y-6">
                <li className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                    <div className="w-3 h-3 bg-red-600 rounded-full"></div>
                  </div>
                  <span className="text-gray-700 font-semibold text-lg">Reach new customers across Kenya</span>
                </li>
                <li className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                    <div className="w-3 h-3 bg-red-600 rounded-full"></div>
                  </div>
                  <span className="text-gray-700 font-semibold text-lg">Increase revenue with delivery orders</span>
                </li>
                <li className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                    <div className="w-3 h-3 bg-red-600 rounded-full"></div>
                  </div>
                  <span className="text-gray-700 font-semibold text-lg">Get marketing and operational support</span>
                </li>
              </ul>
              <Button className="bg-red-600 hover:bg-red-700 h-14 px-10 rounded-2xl font-black text-xl group shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                Get started
                <ArrowRight className="h-6 w-6 ml-3 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

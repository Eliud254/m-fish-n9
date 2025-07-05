import { Button } from "@/components/ui/button"
import { ArrowRight, Users } from "lucide-react"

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
    </div>
  )
}

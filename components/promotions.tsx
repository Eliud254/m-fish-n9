import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, Gift, Users, Sparkles, Mail } from "lucide-react"

const promotions = [
  {
    id: 1,
    title: "Welcome Bonus",
    description: "New to M-fish? Get an amazing discount on your first order when you spend $20 or more",
    discount: "25% OFF",
    code: "WELCOME25",
    validUntil: "Limited Time",
    icon: Gift,
    bgGradient: "from-red-500 via-red-600 to-red-700",
    savings: "Save up to $12",
  },
  {
    id: 2,
    title: "Family Feast Special",
    description: "Perfect for family gatherings! Order our family combos and get incredible value",
    discount: "Buy 3 Get 1 FREE",
    code: "FAMILY4",
    validUntil: "This Week Only",
    icon: Users,
    bgGradient: "from-black via-gray-800 to-gray-900",
    savings: "Save $15+",
  },
  {
    id: 3,
    title: "Happy Hour Deals",
    description: "Beat the rush and save big! Special prices on selected items during our happy hours",
    discount: "30% OFF",
    code: "HAPPY30",
    validUntil: "Daily 3-6 PM",
    icon: Clock,
    bgGradient: "from-red-600 via-red-700 to-black",
    savings: "Save $8-20",
  },
]

export function Promotions() {
  return (
    <section className="py-24 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-20 left-10 w-64 h-64 bg-red-200 rounded-full blur-3xl opacity-30 animate-pulse-slow"></div>
      <div className="absolute bottom-20 right-10 w-80 h-80 bg-red-100 rounded-full blur-3xl opacity-40 animate-float"></div>

      <div className="container px-4 relative z-10">
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 bg-red-100 text-red-600 rounded-full px-6 py-2 text-sm font-semibold mb-6">
            <Sparkles className="h-4 w-4" />
            Exclusive Offers
          </div>
          <h2 className="text-4xl md:text-6xl font-black text-gray-900 mb-6 leading-tight">
            Special <span className="text-gradient">Deals</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Don't miss out on these incredible offers! Save big on your favorite tilapia dishes and discover new
            flavors.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-20">
          {promotions.map((promo, index) => (
            <Card
              key={promo.id}
              className="overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-500 hover-lift rounded-3xl group"
            >
              <CardContent className="p-0">
                <div className={`bg-gradient-to-br ${promo.bgGradient} text-white p-8 relative overflow-hidden`}>
                  {/* Background Pattern */}
                  <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-4 right-4 w-32 h-32 border border-white/20 rounded-full"></div>
                    <div className="absolute bottom-4 left-4 w-24 h-24 border border-white/20 rounded-full"></div>
                  </div>

                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-6">
                      <Badge className="bg-white/20 text-white border-0 px-4 py-2 rounded-full font-semibold">
                        {promo.validUntil}
                      </Badge>
                      <promo.icon className="h-8 w-8 opacity-80" />
                    </div>

                    <h3 className="text-2xl font-bold mb-3">{promo.title}</h3>
                    <p className="text-white/90 mb-6 leading-relaxed">{promo.description}</p>

                    <div className="space-y-3">
                      <div className="text-4xl font-black">{promo.discount}</div>
                      <div className="text-sm font-semibold bg-white/20 rounded-full px-4 py-2 inline-block">
                        Code: {promo.code}
                      </div>
                      <div className="text-sm opacity-90">{promo.savings}</div>
                    </div>
                  </div>
                </div>

                <div className="p-8 bg-white">
                  <Button className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 rounded-full py-4 font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                    Claim This Offer
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Enhanced Newsletter Signup */}
        <Card className="bg-gradient-to-r from-red-600 via-red-700 to-black text-white rounded-3xl shadow-2xl overflow-hidden">
          <CardContent className="p-12 md:p-16 text-center relative">
            {/* Background Elements */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-8 left-8 w-40 h-40 border border-white/20 rounded-full"></div>
              <div className="absolute bottom-8 right-8 w-32 h-32 border border-white/20 rounded-full"></div>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 border border-white/10 rounded-full"></div>
            </div>

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-6 py-2 text-sm font-semibold mb-8">
                <Mail className="h-4 w-4" />
                VIP Newsletter
              </div>

              <h3 className="text-3xl md:text-5xl font-black mb-6 leading-tight">
                Never Miss a <span className="text-red-300">Deal</span>
              </h3>
              <p className="text-xl mb-10 text-red-100 max-w-2xl mx-auto leading-relaxed">
                Join our VIP newsletter and be the first to know about exclusive offers, new menu items, and special
                events. Plus, get a welcome bonus!
              </p>

              <div className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
                <input
                  type="email"
                  placeholder="Enter your email address"
                  className="flex-1 px-6 py-4 rounded-full text-black font-medium text-lg border-0 shadow-lg focus:ring-4 focus:ring-white/20 outline-none"
                />
                <Button className="bg-white text-red-600 hover:bg-red-50 px-10 py-4 rounded-full font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                  Subscribe Now
                </Button>
              </div>

              <p className="text-sm text-red-200 mt-6">🎁 Get 15% off your next order when you subscribe!</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

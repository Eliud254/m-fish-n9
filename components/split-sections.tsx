import { Button } from "@/components/ui/button"
import { ArrowRight, Shield, Clock, Star } from "lucide-react"
import Image from "next/image"

const sections = [
  {
    id: 1,
    title: "Everything you crave, delivered.",
    description:
      "Your favorite local restaurants and tilapia dishes, delivered fresh to your door across Kenya. From crispy fish to grilled perfection, we've got every craving covered.",
    features: ["Fresh daily preparation", "30-minute delivery", "Premium quality guaranteed"],
    cta: "Order now",
    image: "/mfish-friends-picnic.jpg",
    imageAlt: "Friends enjoying M-fish tilapia outdoors",
    reverse: false,
    bgColor: "bg-gray-50",
  },
  {
    id: 2,
    title: "M-Pass is delivery for less",
    description:
      "Get unlimited free delivery and exclusive member prices on all your favorite tilapia dishes across Kenya. Save money while enjoying premium quality.",
    features: ["KSh 0 delivery fees", "Exclusive member prices", "Priority support"],
    cta: "Try M-Pass",
    image: "/mfish-box-1.jpg",
    imageAlt: "M-fish premium combo meal",
    reverse: true,
    bgColor: "bg-white",
    highlight: true,
  },
  {
    id: 3,
    title: "Get grocery and convenience store essentials",
    description:
      "Need ingredients to cook your own tilapia? We deliver fresh fish, spices, and cooking essentials from local Kenyan stores in minutes.",
    features: ["Fresh ingredients", "Local store partnerships", "Same-day delivery"],
    cta: "Shop groceries",
    image: "/mfish-box-2.jpg",
    imageAlt: "M-fish meal with beverages",
    reverse: false,
    bgColor: "bg-gray-50",
  },
  {
    id: 4,
    title: "Convenience stores at your fingertips",
    description:
      "From snacks to household items, get everything delivered from your neighborhood convenience stores across Kenya alongside your tilapia order.",
    features: ["24/7 availability", "Instant delivery", "Wide selection"],
    cta: "Browse stores",
    image: "/mfish-box-3.jpg",
    imageAlt: "M-fish signature crispy tilapia box",
    reverse: true,
    bgColor: "bg-white",
  },
]

export function SplitSections() {
  return (
    <div>
      {sections.map((section) => (
        <section key={section.id} className={`py-28 ${section.bgColor}`}>
          <div className="container px-4">
            <div
              className={`grid lg:grid-cols-2 gap-20 items-center ${section.reverse ? "lg:grid-flow-col-dense" : ""}`}
            >
              {/* Content */}
              <div className={`space-y-10 ${section.reverse ? "lg:col-start-2" : ""}`}>
                {section.highlight && (
                  <div className="inline-flex items-center gap-3 bg-red-100 text-red-600 rounded-full px-6 py-3 text-sm font-bold">
                    <Shield className="h-5 w-5" />
                    Premium Membership
                  </div>
                )}
                <h2 className="text-5xl lg:text-6xl font-black text-gray-900 leading-tight">{section.title}</h2>
                <p className="text-2xl text-gray-600 leading-relaxed">{section.description}</p>
                <ul className="space-y-4">
                  {section.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-4">
                      <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                        <div className="w-3 h-3 bg-red-600 rounded-full"></div>
                      </div>
                      <span className="text-gray-700 font-semibold text-lg">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button className="bg-red-600 hover:bg-red-700 h-14 px-10 rounded-2xl font-black text-xl group shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                  {section.cta}
                  <ArrowRight className="h-6 w-6 ml-3 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>

              {/* Image */}
              <div className={`relative ${section.reverse ? "lg:col-start-1" : ""}`}>
                <div className="relative overflow-hidden rounded-3xl shadow-2xl hover:shadow-3xl transition-all duration-500 hover:scale-105">
                  <Image
                    src={section.image || "/placeholder.svg"}
                    alt={section.imageAlt}
                    width={700}
                    height={600}
                    className="w-full h-auto object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
                </div>

                {/* Enhanced floating elements */}
                {section.id === 1 && (
                  <div className="absolute -top-6 -right-6 bg-white rounded-3xl p-6 shadow-2xl animate-float">
                    <div className="flex items-center gap-3">
                      <Star className="h-6 w-6 text-yellow-400 fill-current" />
                      <div>
                        <div className="font-black text-gray-900 text-xl">4.9</div>
                        <div className="text-sm text-gray-600 font-semibold">Rating</div>
                      </div>
                    </div>
                  </div>
                )}

                {section.id === 2 && (
                  <div className="absolute -bottom-6 -left-6 bg-red-600 text-white rounded-3xl p-6 shadow-2xl animate-pulse-slow">
                    <div className="flex items-center gap-3">
                      <Clock className="h-6 w-6" />
                      <div>
                        <div className="font-black text-xl">Free</div>
                        <div className="text-sm opacity-90 font-semibold">Delivery</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  )
}

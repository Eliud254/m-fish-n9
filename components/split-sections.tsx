import { Button } from "@/components/ui/button"
import { ArrowRight, Shield, Clock, Star } from "lucide-react"
import Image from "next/image"

const sections = [
  {
    id: 1,
    title: "Delicious tilapia delivered to your doorstep",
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
    title: "Save with M-Fish premium delivery",
    description:
      "Get unlimited free delivery and exclusive member prices on all your favorite tilapia dishes across Kenya. Save money while enjoying premium quality.",
    features: ["KSh 0 delivery fees", "Exclusive member prices", "Priority support"],
    cta: "Try M-Fish",
    image: "/mfish-box-1.jpg",
    imageAlt: "M-fish premium combo meal",
    reverse: true,
    bgColor: "bg-white",
    highlight: true,
  },
  {
    id: 3,
    title: "Fresh tilapia ingredients at your fingertips",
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
    title: "Quick access to local convenience stores",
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
        <section key={section.id} className={`py-24 ${section.bgColor}`}>
          <div className="container px-4">
            <div
              className={`grid lg:grid-cols-2 gap-16 items-center ${section.reverse ? "lg:grid-flow-col-dense" : ""}`}
            >
              {/* Content */}
              <div className={`space-y-8 ${section.reverse ? "lg:col-start-2" : ""}`}>
                <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight tracking-tight">
                  {section.title}
                </h2>
                <p className="text-xl text-gray-600 leading-relaxed tracking-wide">
                  {section.description}
                </p>
                <ul className="space-y-4">
                  {section.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                      </div>
                      <span className="text-lg text-gray-700 font-medium">{feature}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-4">
                  <Button className="bg-red-600 hover:bg-red-700 h-14 px-8 rounded-xl font-bold text-lg group shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                    {section.cta}
                    <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </div>

              {/* Image */}
              <div
                className={`relative ${section.reverse ? "lg:col-start-1 lg:row-start-1" : ""}`}
              >
                <div className="relative overflow-hidden rounded-3xl shadow-2xl transform hover:scale-[1.02] transition-all duration-500">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-black/10 to-transparent z-10"></div>
                  <Image
                    src={section.image}
                    alt={section.imageAlt}
                    width={700}
                    height={500}
                    className="w-full h-auto object-cover"
                  />
                  {section.highlight && (
                    <div className="absolute top-6 right-6 bg-red-600 text-white rounded-full px-4 py-2 font-bold text-sm shadow-lg z-20">
                      MOST POPULAR
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  )
}

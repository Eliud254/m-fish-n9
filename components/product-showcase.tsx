import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowRight } from "lucide-react"
import Image from "next/image"

const products = [
  {
    title: "Premium tilapia essentials from top suppliers",
    description: "Get the freshest tilapia and cooking ingredients from our trusted partner suppliers.",
    image: "/mfish-delivery-bag.jpg",
    cta: "Shop ingredients",
  },
  {
    title: "Fresh catch for any occasion",
    description: "From family dinners to special celebrations, we have the perfect tilapia dishes for every moment.",
    image: "/mfish-friends-indoor.jpg",
    cta: "Browse menu",
  },
]

const additionalServices = [
  {
    title: "Restock the kitchen",
    description:
      "Keep your kitchen stocked with fresh tilapia and cooking essentials. Set up recurring deliveries for convenience.",
    image: "/mfish-delivery-box.jpg",
    cta: "Set up delivery",
  },
  {
    title: "What your family needs, and wants",
    description: "Perfect combo meals for the whole family! We deliver complete meals with drinks and sides.",
    image: "/mfish-family-picnic.jpg",
    cta: "Order family combo",
  },
]

export function ProductShowcase() {
  return (
    <section className="py-28 bg-white">
      <div className="container px-4">
        {/* Header */}
        <div className="text-center mb-20">
          <h2 className="text-5xl lg:text-6xl font-black text-gray-900 mb-6">Helping you with to-dos and gifting</h2>
        </div>

        {/* Main Products Grid */}
        <div className="grid md:grid-cols-2 gap-12 mb-20">
          {products.map((product, index) => (
            <Card
              key={index}
              className="shadow-2xl hover:shadow-3xl rounded-3xl overflow-hidden transition-all duration-500 hover:-translate-y-4 group"
            >
              <CardContent className="p-0">
                <div className="relative overflow-hidden">
                  <Image
                    src={product.image || "/placeholder.svg"}
                    alt={product.title}
                    width={500}
                    height={400}
                    className="w-full h-80 object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <div className="p-10">
                  <h3 className="text-3xl font-black text-gray-900 mb-6">{product.title}</h3>
                  <p className="text-gray-600 mb-8 leading-relaxed text-lg">{product.description}</p>
                  <Button className="bg-red-600 hover:bg-red-700 rounded-2xl font-bold text-lg h-12 px-8 group shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                    {product.cta}
                    <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional Services Grid */}
        <div className="grid md:grid-cols-2 gap-12">
          {additionalServices.map((service, index) => (
            <Card
              key={index}
              className="shadow-xl hover:shadow-2xl rounded-3xl overflow-hidden transition-all duration-500 hover:-translate-y-3 group"
            >
              <CardContent className="p-0">
                <div className="relative overflow-hidden">
                  <Image
                    src={service.image || "/placeholder.svg"}
                    alt={service.title}
                    width={400}
                    height={300}
                    className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <div className="p-8">
                  <h3 className="text-2xl font-black text-gray-900 mb-4">{service.title}</h3>
                  <p className="text-gray-600 mb-6 leading-relaxed">{service.description}</p>
                  <Button
                    variant="ghost"
                    className="text-red-600 hover:text-red-700 font-bold p-0 h-auto group hover:bg-red-50 rounded-xl px-4 py-2"
                  >
                    {service.cta}
                    <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowRight } from "lucide-react"
import Image from "next/image"

const products = [
  {
    title: "Quality tilapia from trusted Kenyan suppliers",
    description: "Get the freshest tilapia and cooking ingredients from our trusted partner suppliers.",
    image: "/mfish-delivery-bag.jpg",
    cta: "Shop ingredients",
  },
  {
    title: "Perfect tilapia for every moment",
    description: "From family dinners to special celebrations, we have the perfect tilapia dishes for every moment.",
    image: "/mfish-friends-indoor.jpg",
    cta: "Browse menu",
  },
]

const additionalServices = [
  {
    title: "Regular tilapia delivery service",
    description:
      "Keep your kitchen stocked with fresh tilapia and cooking essentials. Set up recurring deliveries for convenience.",
    image: "/mfish-delivery-box.jpg",
    cta: "Set up delivery",
  },
  {
    title: "Family-sized meals everyone will love",
    description: "Perfect combo meals for the whole family! We deliver complete meals with drinks and sides.",
    image: "/mfish-family-picnic.jpg",
    cta: "Order family combo",
  },
]

export function ProductShowcase() {
  return (
    <section className="py-20 bg-white">
      <div className="container px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6 tracking-tight">Our Premium Offerings</h2>
        </div>

        {/* Main Products Grid */}
        <div className="grid md:grid-cols-2 gap-10 mb-16">
          {products.map((product, index) => (
            <Card
              key={index}
              className="shadow-xl hover:shadow-2xl rounded-2xl overflow-hidden transition-all duration-500 hover:-translate-y-2 group"
            >
              <CardContent className="p-0">
                <div className="relative overflow-hidden">
                  <Image
                    src={product.image || "/placeholder.svg"}
                    alt={product.title}
                    width={500}
                    height={400}
                    className="w-full h-72 object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <div className="p-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 tracking-tight">{product.title}</h3>
                  <p className="text-gray-600 mb-6 leading-relaxed tracking-wide">{product.description}</p>
                  <Button className="bg-red-600 hover:bg-red-700 rounded-xl font-bold text-base h-12 px-6 group shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                    {product.cta}
                    <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional Services Grid */}
        <div className="grid md:grid-cols-2 gap-10">
          {additionalServices.map((service, index) => (
            <Card
              key={index}
              className="shadow-lg hover:shadow-xl rounded-2xl overflow-hidden transition-all duration-500 hover:-translate-y-2 group"
            >
              <CardContent className="p-0">
                <div className="relative overflow-hidden">
                  <Image
                    src={service.image || "/placeholder.svg"}
                    alt={service.title}
                    width={400}
                    height={300}
                    className="w-full h-60 object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-3 tracking-tight">{service.title}</h3>
                  <p className="text-gray-600 mb-5 leading-relaxed tracking-wide">{service.description}</p>
                  <Button
                    variant="ghost"
                    className="text-red-600 hover:text-red-700 font-bold p-0 h-auto group hover:bg-red-50 rounded-xl px-4 py-2"
                  >
                    {service.cta}
                    <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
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

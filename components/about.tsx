import { Card, CardContent } from "@/components/ui/card"
import { Award, Heart, Leaf, Clock } from "lucide-react"
import Image from "next/image"

const features = [
  {
    icon: Heart,
    title: "Fresh Daily",
    description: "Our tilapia is sourced fresh daily from trusted suppliers",
  },
  {
    icon: Award,
    title: "Quality First",
    description: "We maintain the highest standards in food preparation and service",
  },
  {
    icon: Leaf,
    title: "Sustainable",
    description: "Committed to sustainable fishing practices and environmental responsibility",
  },
  {
    icon: Clock,
    title: "Fast Delivery",
    description: "Hot, fresh food delivered to your door in 30 minutes or less",
  },
]

export function About() {
  return (
    <section id="about" className="py-16 bg-white">
      <div className="container px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">Why Choose M-fish?</h2>
            <p className="text-lg text-gray-600 mb-8">
              At M-fish, we're passionate about serving the freshest, most delicious tilapia dishes. Our commitment to
              quality, sustainability, and customer satisfaction sets us apart.
            </p>

            <div className="grid sm:grid-cols-2 gap-6">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <feature.icon className="h-6 w-6 text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-2">{feature.title}</h3>
                    <p className="text-gray-600 text-sm">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <Image
              src="/placeholder.svg?height=500&width=500"
              alt="Fresh Tilapia Preparation"
              width={500}
              height={500}
              className="rounded-2xl shadow-xl"
            />
            <Card className="absolute -bottom-6 -left-6 bg-white shadow-xl">
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-red-600 mb-1">10K+</div>
                <div className="text-sm text-gray-600">Happy Customers</div>
              </CardContent>
            </Card>
            <Card className="absolute -top-6 -right-6 bg-red-600 text-white shadow-xl">
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold mb-1">4.9★</div>
                <div className="text-sm opacity-90">Average Rating</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}

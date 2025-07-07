import { Card, CardContent } from "@/components/ui/card"
import { Award, Heart, Leaf, Clock, Fish, Shield, Users, Globe } from "lucide-react"
import Image from "next/image"

const features = [
  {
    icon: Heart,
    title: "Fresh Daily",
    description: "Our tilapia is sourced fresh daily from trusted Kenyan suppliers",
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
    description: "Hot, fresh tilapia dishes delivered to your door in 30 minutes or less",
  },
]

const values = [
  {
    icon: Fish,
    title: "Flavor Variety",
    description: "We offer a wide range of tilapia flavors inspired by Kenyan culinary traditions"
  },
  {
    icon: Shield,
    title: "Food Safety",
    description: "Rigorous quality control ensures safe, healthy meals for your family"
  },
  {
    icon: Users,
    title: "Community Focus",
    description: "Supporting local fishermen and creating jobs in Kenyan communities"
  },
  {
    icon: Globe,
    title: "Eco-Friendly",
    description: "Sustainable packaging and responsible waste management practices"
  }
]

export function About() {
  return (
    <section className="section-padding bg-gradient-to-b from-white to-gray-50">
      <div className="container container-padding">
        {/* Section Header */}
        <div className="text-center mb-16 md:mb-20 animate-fadeIn">
          <div className="inline-flex items-center gap-2 bg-red-100 text-red-600 rounded-full px-6 py-2 text-sm font-semibold mb-6">
            <Award className="h-4 w-4 fill-current" />
            Our Story
          </div>
          <h2 className="text-shadow mb-6">About <span className="text-gradient">M-Fish</span></h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Kenya's premier tilapia destination, bringing you the freshest fish prepared in a variety of delicious ways.
          </p>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-12 md:gap-16 items-center mb-20 md:mb-28">
          <div className="animate-fadeIn">
            <h3 className="text-shadow mb-6">Our Tilapia Story</h3>
            <p className="text-lg text-gray-600 mb-8">
              At M-Fish, we're passionate about serving the freshest, most delicious tilapia dishes. Our journey began with a simple mission: to bring premium quality tilapia in various flavors to Kenyan homes and businesses.
            </p>
            <p className="text-lg text-gray-600 mb-10">
              We source our tilapia from sustainable local fisheries and prepare them using traditional recipes with modern twists. Each dish is crafted to highlight the natural flavors of this versatile fish while offering exciting taste experiences.
            </p>

            <div className="grid sm:grid-cols-2 gap-6 stagger-children">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start gap-4 animate-fadeIn card-hover p-4 rounded-xl">
                  <div className="w-14 h-14 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md">
                    <feature.icon className="h-7 w-7 text-red-600" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-gray-900 mb-2">{feature.title}</h4>
                    <p className="text-gray-600">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative animate-fadeIn">
            <div className="relative rounded-2xl shadow-2xl overflow-hidden transform hover:scale-[1.02] transition-all duration-500">
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-black/10 to-transparent z-10"></div>
              <Image
                src="/mfish-box-4.jpg"
                alt="M-Fish Premium Tilapia"
                width={600}
                height={600}
                className="w-full h-[500px] object-cover"
              />
            </div>
            <Card className="absolute -bottom-6 -left-6 bg-white shadow-xl card-hover">
              <CardContent className="p-6 text-center">
                <div className="text-4xl font-black text-red-600 mb-1">10K+</div>
                <div className="text-sm font-medium text-gray-600">Happy Customers</div>
              </CardContent>
            </Card>
            <Card className="absolute -top-6 -right-6 bg-red-600 text-white shadow-xl card-hover">
              <CardContent className="p-6 text-center">
                <div className="text-4xl font-black mb-1">4.9★</div>
                <div className="text-sm font-medium opacity-90">Average Rating</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Our Values */}
        <div className="mt-20 md:mt-28 animate-fadeIn">
          <h3 className="text-shadow mb-12 text-center">Our Values</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 stagger-children">
            {values.map((value, index) => (
              <Card key={index} className="border-0 shadow-lg card-hover bg-white/80 backdrop-blur-sm animate-fadeIn">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-md">
                    <value.icon className="h-8 w-8 text-red-600" />
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 mb-3">{value.title}</h4>
                  <p className="text-gray-600">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Mission Statement */}
        <div className="mt-24 md:mt-32 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-3xl p-12 md:p-16 text-center shadow-2xl animate-fadeIn">
          <h3 className="text-3xl font-bold mb-6 text-shadow-lg">Our Mission</h3>
          <p className="text-xl max-w-3xl mx-auto leading-relaxed font-medium">
            To bring the joy of delicious tilapia dishes to every Kenyan table, while supporting sustainable fishing practices and local communities.
          </p>
        </div>
      </div>
    </section>
  )
}

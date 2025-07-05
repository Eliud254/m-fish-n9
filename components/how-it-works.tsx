import { Card, CardContent } from "@/components/ui/card"
import { Search, ShoppingCart, Truck, CheckCircle } from "lucide-react"

const steps = [
  {
    icon: Search,
    title: "Browse & Discover",
    description: "Explore our mouth-watering tilapia dishes and find your perfect meal",
    color: "from-red-500 to-red-600",
  },
  {
    icon: ShoppingCart,
    title: "Customize & Order",
    description: "Personalize your order and add it to cart with just a few taps",
    color: "from-red-600 to-red-700",
  },
  {
    icon: Truck,
    title: "Lightning Fast Delivery",
    description: "Our expert delivery team brings your fresh food in 30 minutes or less",
    color: "from-red-700 to-red-800",
  },
  {
    icon: CheckCircle,
    title: "Savor & Enjoy",
    description: "Indulge in the crispy, delicious tilapia dishes crafted just for you",
    color: "from-red-800 to-black",
  },
]

export function HowItWorks() {
  return (
    <section className="py-24 bg-white relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-red-100 rounded-full blur-3xl opacity-50"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-red-50 rounded-full blur-3xl opacity-50"></div>

      <div className="container px-4 relative z-10">
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 bg-red-100 text-red-600 rounded-full px-6 py-2 text-sm font-semibold mb-6">
            Simple Process
          </div>
          <h2 className="text-4xl md:text-6xl font-black text-gray-900 mb-6 leading-tight">
            How It <span className="text-gradient">Works</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Getting your favorite tilapia dishes has never been easier. Follow these simple steps and enjoy
            restaurant-quality food at home.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              <Card className="text-center border-0 shadow-xl hover:shadow-2xl transition-all duration-500 hover-lift bg-white rounded-3xl overflow-hidden group">
                <CardContent className="p-10">
                  <div className="relative mb-8">
                    <div
                      className={`w-20 h-20 bg-gradient-to-r ${step.color} rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}
                    >
                      <step.icon className="h-10 w-10 text-white" />
                    </div>
                    <div className="absolute -top-3 -right-3 w-10 h-10 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-full flex items-center justify-center text-lg font-black shadow-lg">
                      {index + 1}
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-red-600 transition-colors">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">{step.description}</p>
                </CardContent>
              </Card>

              {/* Connection Line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-0.5 bg-gradient-to-r from-red-300 to-red-500 transform -translate-y-1/2 z-10"></div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Truck, Store, Smartphone, ArrowRight } from "lucide-react"

const services = [
  {
    icon: Truck,
    title: "Become a Delivery Partner",
    description:
      "Earn money on your schedule. Deliver fresh tilapia dishes across Kenya and make great income as a M-fish driver.",
    cta: "Start earning",
    bgColor: "bg-red-50",
    iconColor: "text-red-600",
  },
  {
    icon: Store,
    title: "Partner Restaurant",
    description:
      "Grow your tilapia business with M-fish. Reach more customers across Kenya and increase your restaurant revenue.",
    cta: "Get started",
    bgColor: "bg-gray-50",
    iconColor: "text-gray-600",
  },
  {
    icon: Smartphone,
    title: "Get the best M-fish experience",
    description:
      "Download our mobile app for faster ordering, exclusive deals, and seamless tilapia delivery across Kenya.",
    cta: "Download app",
    bgColor: "bg-black",
    iconColor: "text-white",
    textColor: "text-white",
  },
]

export function ServicesGrid() {
  return (
    <section className="py-24 bg-white">
      <div className="container px-4">
        <div className="grid md:grid-cols-3 gap-10">
          {services.map((service, index) => (
            <Card
              key={index}
              className={`${service.bgColor} ${service.textColor || "text-gray-900"} shadow-xl hover:shadow-2xl rounded-3xl overflow-hidden transition-all duration-500 hover:-translate-y-3 group`}
            >
              <CardContent className="p-10">
                <div
                  className={`w-20 h-20 ${service.bgColor === "bg-black" ? "bg-white/10" : "bg-white"} rounded-3xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-300`}
                >
                  <service.icon className={`h-10 w-10 ${service.iconColor}`} />
                </div>
                <h3 className="text-2xl font-black mb-6">{service.title}</h3>
                <p className={`mb-8 leading-relaxed text-lg ${service.textColor || "text-gray-600"}`}>
                  {service.description}
                </p>
                <Button
                  variant={service.bgColor === "bg-black" ? "secondary" : "ghost"}
                  className={`group font-bold text-lg h-12 px-6 rounded-xl ${service.bgColor === "bg-black" ? "bg-white text-black hover:bg-gray-100" : "text-red-600 hover:text-red-700 hover:bg-red-50"}`}
                >
                  {service.cta}
                  <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Star, Plus, Heart, Clock } from "lucide-react"
import Image from "next/image"

const menuItems = [
  {
    id: 1,
    name: "Signature Crispy Tilapia Bucket",
    description: "8 pieces of our signature crispy tilapia with a special blend of Kenyan spices and herbs",
    price: 24.99,
    originalPrice: 29.99,
    image: "/placeholder.svg?height=400&width=400",
    rating: 4.8,
    reviews: 1247,
    isPopular: true,
    isNew: false,
    cookTime: "15-20 min",
    calories: "580 cal",
  },
  {
    id: 2,
    name: "Grilled Tilapia Supreme",
    description: "Premium grilled tilapia fillet with East African herbs, lemon butter sauce, and seasonal vegetables",
    price: 18.99,
    originalPrice: null,
    image: "/placeholder.svg?height=400&width=400",
    rating: 4.9,
    reviews: 892,
    isPopular: false,
    isNew: true,
    cookTime: "12-15 min",
    calories: "420 cal",
  },
  {
    id: 3,
    name: "Classic Fish & Chips Deluxe",
    description: "Golden-fried tilapia fillet with crispy potato wedges, fresh lemon slices, and our signature M-fish tartar sauce",
    price: 16.99,
    originalPrice: 19.99,
    image: "/fried-tilapia.jpg",
    rating: 4.7,
    reviews: 2156,
    isPopular: true,
    isNew: false,
    cookTime: "18-22 min",
    calories: "720 cal",
  },
  {
    id: 4,
    name: "Spicy Masala Tilapia Bites",
    description: "Tender tilapia pieces with our signature Kenyan masala spice blend and cooling mint yogurt dip",
    price: 14.99,
    originalPrice: null,
    image: "/placeholder.svg?height=400&width=400",
    rating: 4.6,
    reviews: 743,
    isPopular: false,
    isNew: false,
    cookTime: "10-12 min",
    calories: "380 cal",
  },
  {
    id: 5,
    name: "Gourmet Tilapia Burger",
    description: "Artisan brioche bun with crispy tilapia, avocado, arugula, tomato, and spicy M-fish sauce",
    price: 12.99,
    originalPrice: 15.99,
    image: "/placeholder.svg?height=400&width=400",
    rating: 4.8,
    reviews: 1089,
    isPopular: true,
    isNew: false,
    cookTime: "8-12 min",
    calories: "520 cal",
  },
  {
    id: 6,
    name: "Family Feast Extravaganza",
    description: "12 pieces of mixed tilapia flavors, large fries, coleslaw, dinner rolls, and 4 drinks - perfect for sharing",
    price: 39.99,
    originalPrice: 49.99,
    image: "/placeholder.svg?height=400&width=400",
    rating: 4.9,
    reviews: 567,
    isPopular: true,
    isNew: false,
    cookTime: "20-25 min",
    calories: "2400 cal",
  },
]

export function FeaturedMenu() {
  return (
    <section id="menu" className="py-24 bg-gradient-to-b from-gray-50 to-white">
      <div className="container px-4">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-red-100 text-red-600 rounded-full px-6 py-2 text-sm font-semibold mb-6">
            <Star className="h-4 w-4 fill-current" />
            Signature Tilapia Flavors
          </div>
          <h2 className="text-4xl md:text-6xl font-black text-gray-900 mb-6 leading-tight">
            Our <span className="text-gradient">Featured</span> Menu
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Discover our most beloved tilapia creations in various flavors and styles, crafted with passion and served with pride. Each dish celebrates Kenya's rich culinary heritage.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {menuItems.map((item, index) => (
            <Card
              key={item.id}
              className="group hover-lift border-0 shadow-lg hover:shadow-2xl bg-white rounded-3xl overflow-hidden transition-all duration-500"
            >
              <CardContent className="p-0">
                <div className="relative overflow-hidden">
                  <Image
                    src={item.image || "/placeholder.svg"}
                    alt={item.name}
                    width={400}
                    height={400}
                    className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Badges */}
                  <div className="absolute top-4 left-4 flex gap-2">
                    {item.isPopular && (
                      <Badge className="bg-red-600 hover:bg-red-700 text-white font-semibold px-3 py-1 rounded-full shadow-lg">
                        🔥 Popular
                      </Badge>
                    )}
                    {item.isNew && (
                      <Badge className="bg-green-600 hover:bg-green-700 text-white font-semibold px-3 py-1 rounded-full shadow-lg">
                        ✨ New Flavor
                      </Badge>
                    )}
                  </div>

                  {/* Rating */}
                  <div className="absolute top-4 right-4 glass-effect rounded-full p-3 shadow-lg">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-bold text-white">{item.rating}</span>
                    </div>
                  </div>

                  {/* Favorite Button */}
                  <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="glass-effect text-white hover:text-red-400 rounded-full p-3"
                    >
                      <Heart className="h-5 w-5" />
                    </Button>
                  </div>
                </div>

                <div className="p-8">
                  <div className="flex items-center gap-4 mb-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {item.cookTime}
                    </div>
                    <div>{item.calories}</div>
                    <div>{item.reviews} reviews</div>
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-red-600 transition-colors">
                    {item.name}
                  </h3>
                  <p className="text-gray-600 mb-6 line-clamp-2 leading-relaxed">{item.description}</p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl font-black text-red-600">${item.price}</span>
                      {item.originalPrice && (
                        <span className="text-lg text-gray-400 line-through font-medium">${item.originalPrice}</span>
                      )}
                    </div>
                    <Button className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 rounded-full px-6 py-3 font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                      <Plus className="h-4 w-4 mr-2" />
                      Order Now
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-16">
          <Button
            size="lg"
            className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-12 py-4 rounded-full font-semibold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
          >
            Explore All Flavors
          </Button>
        </div>
      </div>
    </section>
  )
}

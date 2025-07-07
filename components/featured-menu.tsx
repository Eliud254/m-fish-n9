"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Star, Plus, Heart, Clock, ShoppingCart, ShoppingBag, X, ChevronUp, ChevronDown } from "lucide-react"
import Image from "next/image"
import { useCart, CartItem } from "./cart-context"
import { formatPrice } from "@/lib/utils"
import { useRouter } from "next/navigation"

const menuItems = [
  {
    id: "item-1",
    name: "Signature Crispy Tilapia Bucket",
    description: "8 pieces of our signature crispy tilapia with a special blend of Kenyan spices and herbs",
    price: 2499,
    originalPrice: 2999,
    image: "/fried-tilapia.jpg",
    rating: 4.8,
    reviews: 1247,
    isPopular: true,
    isNew: false,
    cookTime: "15-20 min",
    calories: "580 cal",
  },
  {
    id: "item-2",
    name: "Grilled Tilapia Supreme",
    description: "Premium grilled tilapia fillet with East African herbs, lemon butter sauce, and seasonal vegetables",
    price: 1899,
    originalPrice: null,
    image: "/mfish-box-1.jpg",
    rating: 4.9,
    reviews: 892,
    isPopular: false,
    isNew: true,
    cookTime: "12-15 min",
    calories: "420 cal",
  },
  {
    id: "item-3",
    name: "Classic Fish & Chips Deluxe",
    description: "Golden-fried tilapia fillet with crispy potato wedges, fresh lemon slices, and our signature M-fish tartar sauce",
    price: 1699,
    originalPrice: 1999,
    image: "/fried-tilapia.jpg",
    rating: 4.7,
    reviews: 2156,
    isPopular: true,
    isNew: false,
    cookTime: "18-22 min",
    calories: "720 cal",
  },
  {
    id: "item-4",
    name: "Spicy Masala Tilapia Bites",
    description: "Tender tilapia pieces with our signature Kenyan masala spice blend and cooling mint yogurt dip",
    price: 1499,
    originalPrice: null,
    image: "/mfish-box-2.jpg",
    rating: 4.6,
    reviews: 743,
    isPopular: false,
    isNew: false,
    cookTime: "10-12 min",
    calories: "380 cal",
  },
  {
    id: "item-5",
    name: "Gourmet Tilapia Burger",
    description: "Artisan brioche bun with crispy tilapia, avocado, arugula, tomato, and spicy M-fish sauce",
    price: 1299,
    originalPrice: 1599,
    image: "/mfish-box-3.jpg",
    rating: 4.8,
    reviews: 1089,
    isPopular: true,
    isNew: false,
    cookTime: "8-12 min",
    calories: "520 cal",
  },
  {
    id: "item-6",
    name: "Family Feast Extravaganza",
    description: "12 pieces of mixed tilapia flavors, large fries, coleslaw, dinner rolls, and 4 drinks - perfect for sharing",
    price: 3999,
    originalPrice: 4999,
    image: "/mfish-box-4.jpg",
    rating: 4.9,
    reviews: 567,
    isPopular: true,
    isNew: false,
    cookTime: "20-25 min",
    calories: "2400 cal",
  },
]

export function FeaturedMenu() {
  const { addToCart, cart, removeFromCart, updateQuantity } = useCart()
  const router = useRouter()
  
  const handleAddToCart = (item: typeof menuItems[0]) => {
    // Extract only the properties needed for CartItem
    const cartItem: Omit<CartItem, 'quantity'> = {
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image
    }
    
    // Just add to cart without opening drawer or redirecting
    addToCart(cartItem)
  }
  
  // Handle checkout
  const handleCheckout = () => {
    router.push('/checkout')
  }
  
  return (
    <section id="menu" className="py-24 bg-gradient-to-b from-red-50 to-white">
      <div className="container px-4">
        {/* Cart Summary */}
        {cart.itemCount > 0 && (
          <div className="bg-white shadow-lg rounded-xl overflow-hidden mb-10 max-w-sm mx-auto border border-gray-100">
            {/* Cart Header */}
            <div className="px-4 py-3 flex items-center justify-between bg-gradient-to-r from-red-50 to-white">
              <div className="flex items-center">
                <div className="bg-red-600 rounded-full p-2 mr-3">
                  <ShoppingBag className="h-4 w-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">Your Cart</p>
                  <p className="text-xs font-medium text-gray-500">{cart.itemCount} item{cart.itemCount !== 1 ? 's' : ''} · KSh {formatPrice(cart.total)}</p>
                </div>
              </div>
            </div>
            
            {/* Cart Items - Always visible */}
            <div className="px-4 py-2 max-h-64 overflow-y-auto divide-y divide-gray-100">
              {cart.items.map((item) => (
                <div key={item.id} className="flex items-center py-3 group">
                  <div className="relative h-12 w-12 overflow-hidden rounded-lg flex-shrink-0 border border-gray-100">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                  <div className="ml-3 flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{item.name}</p>
                    <div className="flex items-center justify-between mt-1">
                      <div className="flex items-center">
                        <div className="flex items-center border border-gray-200 rounded-full overflow-hidden">
                          <button 
                            className="h-5 w-5 flex items-center justify-center bg-gray-100 hover:bg-gray-200 transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateQuantity(item.id, item.quantity - 1);
                            }}
                            aria-label="Decrease quantity"
                          >
                            <span className="text-xs font-bold text-gray-600">-</span>
                          </button>
                          <span className="w-5 h-5 flex items-center justify-center text-xs font-medium text-gray-700">{item.quantity}</span>
                          <button 
                            className="h-5 w-5 flex items-center justify-center bg-gray-100 hover:bg-gray-200 transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateQuantity(item.id, item.quantity + 1);
                            }}
                            aria-label="Increase quantity"
                          >
                            <span className="text-xs font-bold text-gray-600">+</span>
                          </button>
                        </div>
                        <p className="text-xs text-gray-600 ml-2">× KSh {formatPrice(item.price)}</p>
                      </div>
                      <button 
                        className="text-red-500 hover:text-white bg-gray-100 hover:bg-red-500 transition-all p-2 rounded-full flex items-center justify-center"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromCart(item.id);
                        }}
                        aria-label={`Remove ${item.name} from cart`}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Cart Footer - Always visible */}
            <div className="p-4 bg-gray-50">
              <Button 
                className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-2.5 rounded-lg font-medium shadow-sm"
                onClick={handleCheckout}
              >
                Proceed to Checkout
              </Button>
            </div>
          </div>
        )}
        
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
          {menuItems.map((item) => (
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
                      <span className="text-3xl font-black text-red-600">KSh {formatPrice(item.price)}</span>
                      {item.originalPrice && (
                        <span className="text-lg text-gray-400 line-through font-medium">KSh {formatPrice(item.originalPrice)}</span>
                      )}
                    </div>
                    <Button 
                      onClick={() => handleAddToCart(item)} 
                      className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 rounded-full px-6 py-3 font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                      aria-label={`Add ${item.name} to cart`}
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Add to Cart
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
            className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-12 py-4 rounded-full font-semibold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
          >
            Explore All Flavors
          </Button>
        </div>
      </div>
      
      <style jsx global>{`
        .text-gradient {
          background: linear-gradient(to right, #f87171, #ef4444, #dc2626);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        
        .glass-effect {
          background: rgba(0, 0, 0, 0.3);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
        }
        
        .hover-lift {
          transition: transform 0.3s ease;
        }
        
        .hover-lift:hover {
          transform: translateY(-8px);
        }
      `}</style>
    </section>
  )
}

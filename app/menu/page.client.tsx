"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ShoppingCart, Filter, Search, ChevronDown, ArrowLeft, ShoppingBag, X, ChevronUp, ChevronDown as ChevronDownIcon } from "lucide-react"
import { useCart, CartItem } from "@/components/cart-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatPrice } from "@/lib/utils"
import { useRouter } from "next/navigation"

// Menu categories
const categories = [
  { id: "all", name: "All Items" },
  { id: "fried", name: "Fried Tilapia" },
  { id: "grilled", name: "Grilled Tilapia" },
  { id: "fillets", name: "Tilapia Fillets" },
  { id: "specials", name: "Chef's Specials" },
  { id: "combos", name: "Combo Meals" },
]

// Menu items
const menuItems = [
  {
    id: "fried-tilapia-1",
    name: "Classic Fried Tilapia",
    description: "Whole tilapia fried to perfection with our signature spice blend",
    price: 850,
    image: "/fried-tilapia.jpg",
    category: "fried",
    popular: true,
  },
  {
    id: "fried-tilapia-2",
    name: "Spicy Fried Tilapia",
    description: "Whole tilapia with extra hot spices for those who love heat",
    price: 900,
    image: "/fried-tilapia.jpg",
    category: "fried",
    popular: false,
  },
  {
    id: "grilled-tilapia-1",
    name: "Lemon Herb Grilled Tilapia",
    description: "Whole tilapia marinated with lemon and herbs, then perfectly grilled",
    price: 950,
    image: "/mfish-box-1.jpg",
    category: "grilled",
    popular: true,
  },
  {
    id: "grilled-tilapia-2",
    name: "Masala Grilled Tilapia",
    description: "Whole tilapia marinated with our special masala blend and grilled",
    price: 1000,
    image: "/mfish-box-2.jpg",
    category: "grilled",
    popular: false,
  },
  {
    id: "fillet-1",
    name: "Tilapia Fillet Strips",
    description: "Tender tilapia fillets cut into strips and lightly seasoned",
    price: 750,
    image: "/mfish-box-3.jpg",
    category: "fillets",
    popular: false,
  },
  {
    id: "fillet-2",
    name: "Garlic Butter Fillets",
    description: "Tilapia fillets pan-seared in rich garlic butter sauce",
    price: 800,
    image: "/mfish-box-4.jpg",
    category: "fillets",
    popular: true,
  },
  {
    id: "special-1",
    name: "M-Fish Supreme",
    description: "Our chef's special creation with whole tilapia and secret sauce",
    price: 1200,
    image: "/fried-tilapia.jpg",
    category: "specials",
    popular: true,
  },
  {
    id: "special-2",
    name: "Coconut Curry Tilapia",
    description: "Tilapia simmered in a rich coconut curry sauce with coastal spices",
    price: 1100,
    image: "/mfish-box-1.jpg",
    category: "specials",
    popular: false,
  },
  {
    id: "combo-1",
    name: "Family Feast",
    description: "2 whole tilapia, large ugali, and kachumbari - perfect for sharing",
    price: 2500,
    image: "/mfish-box-2.jpg",
    category: "combos",
    popular: true,
  },
  {
    id: "combo-2",
    name: "Date Night Special",
    description: "1 whole tilapia, 2 tilapia fillets, 2 sides, and 2 drinks",
    price: 1800,
    image: "/mfish-box-3.jpg",
    category: "combos",
    popular: false,
  },
]

export function MenuClient() {
  const { addToCart, cart, removeFromCart, updateQuantity } = useCart()
  const router = useRouter()
  const [activeCategory, setActiveCategory] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  
  // Filter menu items based on active category and search query
  const filteredItems = menuItems.filter(item => {
    const matchesCategory = activeCategory === "all" || item.category === activeCategory
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         item.description.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })
  
  // Handle adding item to cart
  const handleAddToCart = (item: typeof menuItems[0]) => {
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
    <div className="bg-gradient-to-b from-red-50 via-white to-white min-h-screen">
      <div className="container mx-auto px-4 py-12">
        {/* Back button and cart summary */}
        <div className="flex flex-col mb-6">
          <div className="flex justify-between items-center mb-4">
            <Link 
              href="/" 
              className="inline-flex items-center px-4 py-2 bg-white shadow-md rounded-full text-red-600 hover:bg-red-50 transition-colors group border border-red-100"
            >
              <span className="flex items-center justify-center w-7 h-7 mr-2 rounded-full bg-red-50">
                <ArrowLeft className="h-5 w-5 text-red-600" />
              </span>
              <span className="font-medium">Back to Home</span>
            </Link>
          </div>
          
          {/* Cart Summary */}
          {cart.itemCount > 0 && (
            <div className="bg-white shadow-lg rounded-xl overflow-hidden mb-6 max-w-md border border-gray-100">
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
          
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Our Menu</h1>
            <p className="text-gray-600 max-w-2xl">
              Discover our delicious tilapia dishes, prepared with fresh ingredients
              and traditional recipes for an authentic Kenyan taste experience.
            </p>
          </div>
        </div>
        
        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input 
              placeholder="Search menu..." 
              className="pl-10 border-red-100 focus:border-red-300 focus:ring-red-200"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="md:w-48">
            <Button variant="outline" className="w-full justify-between border-red-100 text-gray-700 hover:bg-red-50 hover:text-red-600">
              <div className="flex items-center">
                <Filter className="mr-2 h-4 w-4" />
                Filter
              </div>
              <ChevronDown className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        {/* Categories */}
        <Tabs 
          defaultValue="all" 
          value={activeCategory} 
          onValueChange={setActiveCategory}
          className="mb-8"
        >
          <TabsList className="w-full overflow-x-auto flex-wrap justify-start bg-red-50 p-1">
            {categories.map((category) => (
              <TabsTrigger 
                key={category.id} 
                value={category.id}
                className="px-4 py-2 data-[state=active]:bg-white data-[state=active]:text-red-600 data-[state=active]:shadow-sm"
              >
                {category.name}
              </TabsTrigger>
            ))}
          </TabsList>
          
          <TabsContent value={activeCategory} className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item) => (
                <div 
                  key={item.id}
                  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow border border-gray-100 hover:border-red-100"
                >
                  <div className="relative h-48 w-full">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                    {item.popular && (
                      <span className="absolute top-2 right-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
                        Popular
                      </span>
                    )}
                  </div>
                  
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-lg text-gray-900">{item.name}</h3>
                      <span className="font-bold text-red-600">
                        KSh {formatPrice(item.price)}
                      </span>
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {item.description}
                    </p>
                    
                    <Button 
                      onClick={() => handleAddToCart(item)} 
                      className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-sm"
                      aria-label={`Add ${item.name} to cart`}
                    >
                      <ShoppingCart className="mr-2 h-4 w-4" /> Add to Cart
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            
            {filteredItems.length === 0 && (
              <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-red-100">
                <p className="text-gray-500 mb-4">No menu items found matching your criteria.</p>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setActiveCategory("all")
                    setSearchQuery("")
                  }}
                  className="border-red-200 text-red-600 hover:bg-red-50"
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
} 
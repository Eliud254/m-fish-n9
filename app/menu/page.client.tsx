"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, ShoppingBag } from "lucide-react"
import { useCart } from "@/components/cart-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ProductCard } from "@/components/product-card"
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
  const { cart, addToCart } = useCart()
  const router = useRouter()
  const [activeCategory, setActiveCategory] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [isMounted, setIsMounted] = useState(false)

  // Set isMounted to true after component mounts
  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Filter menu items based on active category and search query
  const filteredItems = menuItems.filter(item => {
    const matchesCategory = activeCategory === "all" || item.category === activeCategory
    const matchesSearch = searchQuery === "" || 
                         item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         item.description.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  // Only render on client-side to avoid hydration mismatch
  if (!isMounted) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-gray-500">Loading menu...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-gradient-to-b from-red-50 to-white pb-12">
        <div className="container mx-auto px-4 py-6">
          {/* Back button and cart summary */}
          <div className="container mx-auto px-4 py-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
              <Link 
                href="/" 
                className="inline-flex items-center px-4 py-2 bg-white shadow-md rounded-full text-red-600 hover:bg-red-50 transition-colors group border border-red-100"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Back to Home
              </Link>
              
              {/* Cart Button */}
              <button 
                onClick={() => router.push('/checkout')}
                className="relative p-2 text-gray-700 hover:text-red-600 transition-colors"
                aria-label="View cart"
              >
                <ShoppingBag className="h-6 w-6" />
                {cart.itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {cart.itemCount}
                  </span>
                )}
              </button>
            </div>
            
            {/* Page Title */}
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Our Delicious Menu</h1>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Freshly prepared tilapia dishes made with the finest ingredients
              </p>
            </div>
            
            {/* Search */}
            <div className="max-w-2xl mx-auto mb-8">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search menu items..."
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <svg 
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            
            {/* Category Tabs */}
            <div className="mb-8 overflow-x-auto">
              <Tabs 
                defaultValue="all" 
                value={activeCategory}
                onValueChange={setActiveCategory}
                className="w-full"
              >
                <TabsList className="bg-white p-1 rounded-xl border border-gray-200 shadow-sm w-full justify-start overflow-x-auto">
                  {categories.map((category) => (
                    <TabsTrigger 
                      key={category.id}
                      value={category.id}
                      className="data-[state=active]:bg-red-600 data-[state=active]:text-white rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap"
                    >
                      {category.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>
            
            {/* Menu Items */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredItems.map((item) => (
                <ProductCard
                  key={item.id}
                  id={item.id}
                  name={item.name}
                  description={item.description}
                  price={item.price}
                  image={item.image}
                  onAddToCart={() => {
                    const cartItem = {
                      id: item.id,
                      name: item.name,
                      price: item.price,
                      image: item.image,
                      description: item.description
                    }
                    addToCart(cartItem)
                  }}
                />
              ))}
            </div>
            
            {filteredItems.length === 0 && (
              <div className="text-center py-16">
                <div className="bg-gray-50 p-8 rounded-2xl inline-block">
                  <svg 
                    className="h-12 w-12 text-gray-400 mx-auto mb-4" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No items found</h3>
                  <p className="text-gray-500 max-w-md mx-auto mb-4">
                    We couldn't find any menu items matching your search. Try adjusting your filters.
                  </p>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setSearchQuery('')
                      setActiveCategory('all')
                    }}
                    className="border-red-200 text-red-600 hover:bg-red-50"
                  >
                    Clear filters
                  </Button>
                </div>
              </div>
            )}
          </div>
          
          {/* Floating Cart Button */}
          {cart.itemCount > 0 && (
            <div className="fixed bottom-6 right-6 z-50">
              <Button 
                className="rounded-full h-14 px-6 shadow-lg flex items-center space-x-2 animate-bounce"
                onClick={() => router.push('/checkout')}
              >
                <ShoppingBag className="h-5 w-5" />
                <span>View Cart ({cart.itemCount})</span>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
} 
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
import { productsApi } from "@/lib/api"

// Menu categories
const categories = [
  { id: "all", name: "All Items" },
  { id: "fried-fish", name: "Fried Fish" },
  { id: "fried-omena", name: "Fried Omena" },
  { id: "fresh-omena", name: "Fresh Omena" },
  { id: "fried-fillet", name: "Fried Fillet" },
]

export function MenuClient() {
  const { cart, addToCart } = useCart()
  const router = useRouter()
  const [activeCategory, setActiveCategory] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [isMounted, setIsMounted] = useState(false)
  const [menuItems, setMenuItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const products = await productsApi.getAll({
          category: activeCategory === "all" ? undefined : activeCategory,
          search: searchQuery || undefined,
        })
        setMenuItems(products)
        setError(null)
      } catch (err) {
        console.error('Error fetching products:', err)
        setError('Failed to load products. Please try again later.')
        // Fallback to empty array
        setMenuItems([])
      } finally {
        setLoading(false)
        setIsMounted(true)
      }
    }

    fetchProducts()
  }, [activeCategory, searchQuery])

  // Filter menu items based on search query (client-side filtering as backup)
  const filteredItems = menuItems.filter(item => {
    if (searchQuery === "") return true
    return item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           item.description.toLowerCase().includes(searchQuery.toLowerCase())
  })

  // Show loading state
  if (!isMounted || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-gray-500">Loading menu...</div>
      </div>
    )
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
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
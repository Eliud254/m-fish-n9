"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, ShoppingBag } from "lucide-react"
import { useCart } from "@/components/cart-context"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ProductCard } from "@/components/product-card"
import { useRouter } from "next/navigation"
import { productsApi } from "@/lib/api"
import { ItemModal } from "@/components/item-modal"
import { CartDrawer } from "@/components/cart-drawer"

// Menu categories
const categories = [
  { id: "all", name: "All Items" },
  { id: "fried-fish", name: "Fried Fish" },
  { id: "fried-omena", name: "Fried Omena" },
  { id: "fresh-omena", name: "Fresh Omena" },
  { id: "fried-fillet", name: "Fried Fillet" },
]

export function MenuClient() {
  const { cart, addToCart, setIsOpen: setCartOpen } = useCart()
  const router = useRouter()
  const [activeCategory, setActiveCategory] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [isMounted, setIsMounted] = useState(false)
  const [menuItems, setMenuItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedItem, setSelectedItem] = useState<any>(null)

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
        setMenuItems([])
      } finally {
        setLoading(false)
        setIsMounted(true)
      }
    }

    fetchProducts()
  }, [activeCategory, searchQuery])

  // Filter menu items based on search query
  const filteredItems = menuItems.filter(item => {
    if (searchQuery === "") return true
    return item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           item.description.toLowerCase().includes(searchQuery.toLowerCase())
  })

  // Show loading state
  if (!isMounted || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-pulse font-medium text-gray-500">Loading delicious menu...</div>
      </div>
    )
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <CartDrawer />

      {selectedItem && (
        <ItemModal
          item={{
            id: selectedItem.id,
            label: selectedItem.name,
            price: `KSh ${Number(selectedItem.price).toLocaleString()}`,
            priceValue: Number(selectedItem.price),
            image: selectedItem.image || "/fish_ugali.jpg",
            desc: selectedItem.description || "",
            tag: selectedItem.popular ? "Popular" : null,
          }}
          onClose={() => setSelectedItem(null)}
          onAdd={(qty, drinks, prepStyle) => {
            // Add base item with prep style in description if selected
            const desc = prepStyle ? `Style: ${prepStyle}. ${selectedItem.description || ''}` : selectedItem.description
            for (let i = 0; i < qty; i++) {
              addToCart({
                id: selectedItem.id,
                name: selectedItem.name,
                price: Number(selectedItem.price),
                image: selectedItem.image || "/fish_ugali.jpg",
                description: desc,
              })
            }
            // Add optional drinks selected in modal
            drinks.forEach(d => {
              for (let i = 0; i < d.qty; i++) {
                addToCart({
                  id: d.id,
                  name: d.name,
                  price: d.price,
                  image: d.image || "/coastal_rice.jpg",
                  description: "Selected drink",
                })
              }
            })
            setSelectedItem(null)
          }}
        />
      )}

      <div className="bg-gradient-to-b from-red-50 to-white pb-12">
        <div className="container mx-auto px-4 py-6">
          <div className="container mx-auto px-4 py-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
              <Link 
                href="/" 
                className="inline-flex items-center px-4 py-2 bg-white shadow-md rounded-full text-red-600 hover:bg-red-50 transition-colors group border border-red-100 font-medium text-sm"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Back to Home
              </Link>
              
              {/* Cart Button */}
              <button 
                onClick={() => setCartOpen(true)}
                className="relative p-2 text-gray-700 hover:text-red-600 transition-colors"
                aria-label="View cart"
              >
                <ShoppingBag className="h-6 w-6" />
                {cart.itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center shadow">
                    {cart.itemCount}
                  </span>
                )}
              </button>
            </div>
            
            {/* Page Title */}
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-2">Our Delicious Menu</h1>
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
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent font-medium text-sm text-gray-900"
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
            
            {/* Menu Items Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredItems.map((item) => (
                <div key={item.id} onClick={() => setSelectedItem(item)} className="cursor-pointer">
                  <ProductCard
                    id={item.id}
                    name={item.name}
                    description={item.description}
                    price={item.price}
                    image={item.image}
                    onAddToCart={() => setSelectedItem(item)}
                  />
                </div>
              ))}
            </div>
            
            {filteredItems.length === 0 && (
              <div className="text-center py-16">
                <div className="bg-gray-50 p-8 rounded-2xl inline-block border border-gray-100">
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
                className="rounded-full h-14 px-6 shadow-xl flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white font-bold"
                onClick={() => setCartOpen(true)}
              >
                <ShoppingBag className="h-5 w-5" />
                <span>View Cart ({cart.itemCount}) · KSh {cart.total.toLocaleString()}</span>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
} 
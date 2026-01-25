"use client"

import { useState, useEffect } from "react"
import { ProductCard } from "@/components/product-card"
import { useCart } from "@/components/cart-context"
import Link from "next/link"
import { productsApi } from "@/lib/api"

export function MenuExplore() {
  const { addToCart } = useCart()
  const [menuItems, setMenuItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const products = await productsApi.getAll()
        // Show popular products first, then all products, limit to 4 items
        const popularProducts = products.filter((p: any) => p.popular)
        const allProducts = products.filter((p: any) => !p.popular)
        const displayProducts = [...popularProducts, ...allProducts].slice(0, 4)
        setMenuItems(displayProducts)
      } catch (error) {
        console.error('Error fetching products:', error)
        setMenuItems([])
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
    
    // Refresh every 10 seconds to show new products
    const interval = setInterval(fetchProducts, 10000)
    return () => clearInterval(interval)
  }, [])

  const handleAddToCart = (item: any) => {
    const cartItem = {
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      description: item.description
    }
    addToCart(cartItem)
  }

  return (
    <section className="py-16 bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <span className="inline-block text-red-600 text-sm font-semibold tracking-widest uppercase mb-3">
            Delicious Selection
          </span>
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4 relative">
            EXPLORE OUR MENU
            <span className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-16 h-1 bg-red-600 rounded-full"></span>
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto mt-6 text-lg">
            Discover our signature dishes made with the freshest ingredients and authentic flavors
          </p>
        </div>
        
        {/* Products Grid - matching menu page style */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-pulse text-gray-500">Loading products...</div>
          </div>
        ) : menuItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto mb-8">
            {menuItems.map((item) => (
              <ProductCard
                key={item.id}
                id={item.id}
                name={item.name}
                description={item.description}
                price={Number(item.price)}
                image={item.image}
                onAddToCart={() => handleAddToCart(item)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500">No products available yet. Check back soon!</p>
          </div>
        )}
        
        {/* View All Menu Button */}
        <div className="text-center mt-8">
          <Link href="/menu">
            <button className="bg-red-600 hover:bg-red-700 text-white font-semibold px-8 py-3 rounded-full transition-all duration-300 hover:scale-105 shadow-lg">
              View All Menu Items
            </button>
          </Link>
        </div>
      </div>
    </section>
  )
}

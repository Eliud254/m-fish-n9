"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Star, Heart, Clock, ShoppingCart, Loader2 } from "lucide-react"
import Image from "next/image"
import { useCart, CartItem } from "./cart-context"
import { productsApi } from "@/lib/api"
import { formatPrice, getImageUrl } from "@/lib/utils"
import { useRouter } from "next/navigation"

interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  category: string
  popular: boolean
  stock: number
}

export function FeaturedMenu() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { addToCart, setIsOpen } = useCart()
  const router = useRouter()

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true)
      setError(null)
      try {
        const data = await productsApi.getAll()
        setProducts(data)
      } catch (err: any) {
        setError(err.message || "Failed to load menu")
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [])

  const handleAddToCart = (product: Product) => {
    const cartItem: Omit<CartItem, "quantity"> = {
      id: product.id,
      name: product.name,
      price: product.price,
      image: getImageUrl(product.image),
    }
    addToCart(cartItem)
    setIsOpen(true)
  }

  return (
    <section id="menu" className="bg-white py-10 md:py-14">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6">
        {/* Header */}
        <h2 className="text-xl md:text-2xl font-black text-gray-900 uppercase tracking-tight mb-2">
          Our Menu
        </h2>
        <div className="h-px bg-gray-200 mb-8" />

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-red-600" />
            <p className="text-sm text-gray-500 font-medium">Loading menu…</p>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="text-center py-16 px-4">
            <div className="bg-red-50 border border-red-100 rounded-2xl px-6 py-8 max-w-md mx-auto">
              <p className="text-red-600 font-semibold text-sm mb-2">Could not load the menu</p>
              <p className="text-gray-500 text-xs leading-relaxed">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 text-xs font-bold text-red-600 hover:underline uppercase tracking-wider"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && products.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-400 text-sm font-medium">No menu items available yet.</p>
          </div>
        )}

        {/* Product Grid */}
        {!loading && !error && products.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
            {products.map((product) => (
              <div
                key={product.id}
                className="group bg-white rounded-2xl overflow-hidden border border-gray-100 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-gray-200"
              >
                {/* Image */}
                <div className="relative overflow-hidden aspect-[4/3] bg-gray-50">
                  <Image
                    src={getImageUrl(product.image)}
                    alt={product.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.style.display = "none"
                    }}
                  />

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex gap-2">
                    {product.popular && (
                      <span className="bg-red-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                        🔥 Popular
                      </span>
                    )}
                    {product.stock <= 5 && product.stock > 0 && (
                      <span className="bg-amber-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                        Low Stock
                      </span>
                    )}
                  </div>

                  {/* Category badge */}
                  <span className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-[10px] font-bold text-gray-700 rounded-full px-2.5 py-1 uppercase tracking-wider">
                    {product.category}
                  </span>
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="text-base font-bold text-gray-900 tracking-tight mb-1 group-hover:text-red-600 transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-[13px] text-gray-400 line-clamp-2 leading-relaxed mb-4">
                    {product.description}
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="text-xl font-black text-red-600">
                      KSh {formatPrice(product.price)}
                    </span>
                    <Button
                      onClick={() => handleAddToCart(product)}
                      disabled={product.stock === 0}
                      className="bg-gray-900 hover:bg-red-600 text-white rounded-full px-5 py-2.5 font-bold text-[12px] transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ShoppingCart className="h-3.5 w-3.5 mr-1.5" />
                      {product.stock === 0 ? "Sold Out" : "Add"}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

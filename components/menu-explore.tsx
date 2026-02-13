"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { useCart, CartItem } from "@/components/cart-context"
import { productsApi } from "@/lib/api"
import { getImageUrl, formatPrice } from "@/lib/utils"
import { ArrowRight, Loader2 } from "lucide-react"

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

// Group products by category
function groupByCategory(products: Product[]): Record<string, Product[]> {
  return products.reduce((groups, product) => {
    const cat = product.category || "Uncategorized"
    if (!groups[cat]) groups[cat] = []
    groups[cat].push(product)
    return groups
  }, {} as Record<string, Product[]>)
}

export function MenuExplore() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { addToCart, setIsOpen } = useCart()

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

  const categories = groupByCategory(products)
  const categoryList = Object.entries(categories)

  return (
    <section className="bg-white py-10 md:py-14">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6">
        {/* Section Title */}
        <h2 className="text-xl md:text-2xl font-black text-gray-900 uppercase tracking-tight mb-2">
          Explore Our Menu
        </h2>
        <div className="h-px bg-gray-200 mb-8" />

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-red-600" />
            <p className="text-sm text-gray-500 font-medium">Loading menu…</p>
          </div>
        )}

        {/* Error State */}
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

        {/* Empty State */}
        {!loading && !error && products.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-400 text-sm font-medium">No menu items available yet.</p>
          </div>
        )}

        {/* Category Grid (when we have products) */}
        {!loading && !error && categoryList.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {categoryList.map(([categoryName, categoryProducts]) => {
              // Use the first product's image as the category thumbnail
              const thumbnail = categoryProducts[0]?.image
              const count = categoryProducts.length

              return (
                <Link
                  key={categoryName}
                  href={`/menu?category=${encodeURIComponent(categoryName)}`}
                  className="group flex flex-col items-center text-center"
                >
                  {/* Card */}
                  <div className="w-full aspect-square rounded-2xl border-2 border-gray-100 bg-gray-50 overflow-hidden flex items-center justify-center p-4 transition-all duration-300 group-hover:border-red-200 group-hover:shadow-lg group-hover:-translate-y-1 relative">
                    {thumbnail ? (
                      <div className="relative w-full h-full">
                        <Image
                          src={getImageUrl(thumbnail)}
                          alt={categoryName}
                          fill
                          className="object-contain scale-90 group-hover:scale-100 transition-transform duration-500"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement
                            target.style.display = "none"
                          }}
                        />
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center">
                          <ArrowRight className="h-8 w-8 text-white" />
                        </div>
                      </div>
                    )}

                    {/* Item count badge */}
                    <span className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-bold rounded-full w-6 h-6 flex items-center justify-center">
                      {count}
                    </span>
                  </div>

                  {/* Label */}
                  <span className="mt-3 text-xs md:text-sm font-extrabold text-gray-900 uppercase tracking-wide group-hover:text-red-600 transition-colors">
                    {categoryName}
                  </span>
                </Link>
              )
            })}

            {/* Browse All card */}
            <Link
              href="/menu"
              className="group flex flex-col items-center text-center"
            >
              <div className="w-full aspect-square rounded-2xl border-2 border-gray-100 bg-gray-50 overflow-hidden flex items-center justify-center p-4 transition-all duration-300 group-hover:border-red-200 group-hover:shadow-lg group-hover:-translate-y-1">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-red-600 flex items-center justify-center">
                    <ArrowRight className="h-8 w-8 text-white" />
                  </div>
                </div>
              </div>
              <span className="mt-3 text-xs md:text-sm font-extrabold text-gray-900 uppercase tracking-wide group-hover:text-red-600 transition-colors">
                Browse All
              </span>
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}

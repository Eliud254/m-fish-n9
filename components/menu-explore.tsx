"use client"

import { ProductCard } from "@/components/product-card"
import { useCart } from "@/components/cart-context"
import Link from "next/link"

// Menu items - matching the menu page
const menuItems = [
  {
    id: "fried-fish-1",
    name: "Fried Fish",
    description: "Whole fish fried to perfection with our signature spice blend",
    price: 500,
    image: "/fried-tilapia.jpg",
    category: "fried-fish",
    popular: true,
  },
  {
    id: "fried-omena-1",
    name: "Fried Omena",
    description: "Fresh omena (silver cyprinid) fried to crispy perfection",
    price: 200,
    image: "/mfish-box-1.jpg",
    category: "fried-omena",
    popular: true,
  },
  {
    id: "fresh-omena-1",
    name: "Fresh Omena",
    description: "Freshly caught omena, cleaned and ready to cook",
    price: 150,
    image: "/mfish-box-2.jpg",
    category: "fresh-omena",
    popular: true,
  },
  {
    id: "fried-fillet-1",
    name: "Fried Fillet",
    description: "Tender fish fillets fried to golden perfection",
    price: 500,
    image: "/mfish-box-3.jpg",
    category: "fried-fillet",
    popular: true,
  },
]

export function MenuExplore() {
  const { addToCart } = useCart()

  const handleAddToCart = (item: typeof menuItems[0]) => {
    const cartItem = {
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image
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
        ) : (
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

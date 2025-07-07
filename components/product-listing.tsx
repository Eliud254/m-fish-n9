"use client"

import Image from "next/image"
import { Button } from "@/components/ui/button"
import { ArrowRight, Menu } from "lucide-react"
import Link from "next/link"

const products = [
  {
    id: 1,
    name: "Tilapia Poke Bowl",
    image: "/mfish-box-1.jpg",
    tag: "Bestseller"
  },
  {
    id: 2,
    name: "Crispy Tilapia",
    image: "/fried-tilapia.jpg",
    tag: "Popular"
  },
  {
    id: 3,
    name: "Tilapia Family Pack",
    image: "/mfish-box-2.jpg",
    tag: "Family"
  },
  {
    id: 4,
    name: "Grilled Tilapia",
    image: "/mfish-box-3.jpg",
    tag: "Healthy"
  },
  {
    id: 5,
    name: "Tilapia Wrap",
    image: "/mfish-delivery-bag.jpg",
    tag: "Quick"
  },
  {
    id: 6,
    name: "Tilapia Platter",
    image: "/mfish-box-4.jpg",
    tag: "Party"
  },
  {
    id: 7,
    name: "Tilapia Salad",
    image: "/mfish-friends-picnic.jpg",
    tag: "Light"
  },
  {
    id: 8,
    name: "Tilapia Special",
    image: "/mfish-friends-indoor.jpg",
    tag: "Premium"
  }
]

const categories = [
  { name: "Bestsellers", colorClass: "text-red-600" },
  { name: "Family Packs", colorClass: "text-blue-600" },
  { name: "Quick Meals", colorClass: "text-green-600" },
  { name: "Healthy Options", colorClass: "text-orange-600" },
  { name: "Party Platters", colorClass: "text-purple-600" },
  { name: "Grilled", colorClass: "text-amber-600" },
  { name: "Fried", colorClass: "text-teal-600" },
  { name: "Specials", colorClass: "text-pink-600" },
  { name: "Combos", colorClass: "text-indigo-600" },
  { name: "Sides", colorClass: "text-cyan-600" }
]

export function ProductListing() {
  return (
    <section className="py-12 bg-gradient-to-b from-white to-gray-50">
      <div className="container px-4 mx-auto">
        {/* Heading */}
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-gray-900 mb-3">Our Menu Categories</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto font-normal leading-relaxed">
            Explore our delicious range of tilapia dishes, prepared fresh with authentic Kenyan flavors
          </p>
        </div>
        
        {/* Top row of category buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6 mb-10">
          {categories.slice(0, 5).map((category, index) => (
            <div 
              key={index}
              className="bg-white p-3 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center transform hover:-translate-y-1 cursor-pointer"
            >
              <div className={`text-sm font-medium tracking-wide ${category.colorClass} px-3`}>{category.name}</div>
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
          {products.map((product) => (
            <div 
              key={product.id} 
              className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="relative h-44 overflow-hidden">
                {product.tag && (
                  <div className="absolute top-2 left-2 z-10 bg-red-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full tracking-wide">
                    {product.tag}
                  </div>
                )}
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 50vw, 20vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <button className="absolute bottom-3 left-0 right-0 mx-auto w-3/4 bg-white/90 backdrop-blur-sm text-gray-900 text-sm font-semibold py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 tracking-wide">
                  View Details
                </button>
              </div>
              <div className="p-3">
                <h3 className="font-medium text-gray-900 text-base leading-tight group-hover:text-red-600 transition-colors duration-300">{product.name}</h3>
              </div>
            </div>
          ))}
        </div>
        
        {/* Bottom row of category buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6 mt-10">
          {categories.slice(5, 10).map((category, index) => (
            <div 
              key={index}
              className="bg-white p-3 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center transform hover:-translate-y-1 cursor-pointer"
            >
              <div className={`text-sm font-medium tracking-wide ${category.colorClass} px-3`}>{category.name}</div>
            </div>
          ))}
        </div>
        
        {/* Enhanced View All Button */}
        <div className="mt-14 text-center">
          <div className="inline-block relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-red-500 via-red-600 to-red-700 rounded-full blur opacity-70 group-hover:opacity-100 transition duration-1000 animate-pulse-slow"></div>
            <Link href="/menu">
              <Button 
                className="relative bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-full font-bold px-10 py-7 h-auto shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 tracking-wide text-lg flex items-center gap-3"
              >
                <Menu className="h-5 w-5" />
                <span>View Full Menu</span>
                <ArrowRight className="h-5 w-5 ml-1 animate-bounce-x" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
      
      <style jsx global>{`
        @keyframes bounce-x {
          0%, 100% {
            transform: translateX(0);
          }
          50% {
            transform: translateX(4px);
          }
        }
        .animate-bounce-x {
          animation: bounce-x 1.5s infinite;
        }
        .animate-pulse-slow {
          animation: pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </section>
  )
} 
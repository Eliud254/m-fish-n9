"use client"

import Image from "next/image"
import Link from "next/link"

const menuCategories = [
  {
    name: "PROMO",
    image: "/mfish-box-1.jpg",
    alt: "M-Fish promotional meals"
  },
  {
    name: "BOX MEALS",
    image: "/mfish-box-2.jpg",
    alt: "M-Fish box meals"
  },
  {
    name: "TILAPIA PIECES",
    image: "/fried-tilapia.jpg",
    alt: "Tilapia pieces"
  },
  {
    name: "SHARING",
    image: "/mfish-family-picnic.jpg",
    alt: "Sharing meals"
  },
  {
    name: "BURGERS",
    image: "/mfish-box-3.jpg",
    alt: "Tilapia burgers"
  },
  {
    name: "BROWSE CATEGORIES",
    image: "/mfish-box-4.jpg",
    alt: "Browse all categories"
  }
]

export function MenuExplore() {
  return (
    <section className="py-16 bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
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
        
        {/* Menu Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto">
          {menuCategories.map((category, index) => (
            <Link
              key={index}
              href="/menu"
              className="group relative bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
            >
              <div className="relative h-56 w-full">
                <Image
                  src={category.image}
                  alt={category.alt}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                  sizes="(max-width: 768px) 50vw, 33vw"
                  priority={index < 3} // Load first 3 images with priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-black/80 to-transparent">
                <p className="text-white text-lg font-bold tracking-wide">
                  {category.name}
                  <span className="block w-8 h-0.5 bg-red-500 mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                </p>
              </div>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <span className="bg-red-600 text-white px-4 py-2 rounded-full text-sm font-medium">
                  View Menu
                </span>
              </div>
            </Link>
          ))}
        </div>
        
        {/* View All Button */}
        <div className="text-center mt-12">
          <Link 
            href="/menu" 
            className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-full text-white bg-red-600 hover:bg-red-700 md:py-4 md:text-lg md:px-10 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-red-200"
          >
            View Full Menu
            <svg className="ml-2 -mr-1 w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  )
}


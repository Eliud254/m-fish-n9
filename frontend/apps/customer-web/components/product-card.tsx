"use client"

import Image from "next/image"
import { Plus } from "lucide-react"
import { formatPrice, getImageUrl } from "@/lib/utils"

type ProductCardProps = {
  id: string
  name: string
  description: string
  price: number
  image: string
  onAddToCart: () => void
  tag?: string
}

export function ProductCard({ id, name, description, price, image, onAddToCart, tag }: ProductCardProps) {
  return (
    <div
      onClick={onAddToCart}
      className="group relative flex flex-col h-full bg-white rounded-3xl p-4 border border-stone-100 transition-all duration-300 hover:shadow-[0_20px_40px_rgba(0,0,0,0.06)] hover:-translate-y-1 hover:border-stone-200 cursor-pointer overflow-hidden"
    >
      {/* Product Image Container */}
      <div className="relative w-full aspect-[4/3] mb-4 rounded-2xl bg-stone-50 overflow-hidden">
        <Image
          src={getImageUrl(image)}
          alt={name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          sizes="(max-width: 768px) 50vw, 25vw"
          onError={(e) => {
            const target = e.target as HTMLImageElement
            target.style.display = 'none'
          }}
        />

        {tag && (
          <span
            className="absolute top-2.5 left-2.5 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider shadow-xs"
            style={{ background: "#EA3E28" }}
          >
            {tag}
          </span>
        )}

        {/* DoorDash-Style Floating Circle (+) Button at Bottom-Right */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onAddToCart()
          }}
          className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-white text-gray-900 border border-gray-200 shadow-md flex items-center justify-center hover:bg-[#EA3E28] hover:text-white hover:border-[#EA3E28] transition-all duration-200 active:scale-95 group/plus"
          aria-label="Add item to order"
        >
          <Plus className="h-4 w-4 text-gray-700 group-hover/plus:text-white transition-colors" />
        </button>
      </div>

      {/* Info Section */}
      <div className="flex-1 flex flex-col justify-between space-y-1.5 px-0.5">
        <div>
          <h3 className="text-sm font-extrabold text-gray-900 leading-snug tracking-tight group-hover:text-[#EA3E28] transition-colors">
            {name}
          </h3>
          <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed mt-1">
            {description}
          </p>
        </div>

        <div className="pt-2 mt-2 border-t border-gray-100 flex items-center justify-between">
          <span className="text-xs font-black text-gray-900">
            KSh {formatPrice(price)}
          </span>
          <span className="text-[11px] font-bold text-[#EA3E28] hover:underline flex items-center gap-0.5">
            Customize & Add →
          </span>
        </div>
      </div>
    </div>
  )
}

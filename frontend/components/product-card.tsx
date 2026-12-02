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
  tag?: string | null
}

export function ProductCard({
  name,
  description,
  price,
  image,
  onAddToCart,
}: ProductCardProps) {
  return (
    <div
      onClick={onAddToCart}
      className="group flex flex-col h-full bg-white rounded-2xl border border-stone-200/90 hover:border-stone-400 transition-colors cursor-pointer overflow-hidden"
    >
      {/* Dish Image */}
      <div className="relative w-full aspect-[4/3] bg-stone-100 overflow-hidden">
        <Image
          src={getImageUrl(image)}
          alt={name}
          fill
          className="object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
          sizes="(max-width: 768px) 100vw, 33vw"
          onError={(e) => {
            const target = e.target as HTMLImageElement
            target.style.display = "none"
          }}
        />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onAddToCart()
          }}
          className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-white text-gray-900 border border-stone-200 shadow-sm flex items-center justify-center hover:bg-[#EA3E28] hover:text-white hover:border-[#EA3E28] transition-colors"
          aria-label={`Select ${name}`}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Info */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-gray-950 leading-snug group-hover:text-[#EA3E28] transition-colors">
            {name}
          </h3>
          <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed mt-1">
            {description}
          </p>
        </div>

        <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
          <span className="text-sm font-bold text-gray-950 tabular-nums">
            KSh {formatPrice(price)}
          </span>
          <span className="text-xs font-semibold text-[#EA3E28]">
            Choose options
          </span>
        </div>
      </div>
    </div>
  )
}

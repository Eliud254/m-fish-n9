"use client"

import { Button } from "./ui/button"
import Image from "next/image"
import { Plus, Minus } from "lucide-react"
import { useCart } from "./cart-context"
import { formatPrice, getImageUrl } from "@/lib/utils"

type ProductCardProps = {
  id: string
  name: string
  description: string
  price: number
  image: string
  onAddToCart: () => void
  priceRange?: { min: number; max: number }
}

export function ProductCard({ id, name, description, price, image, onAddToCart, priceRange }: ProductCardProps) {
  const { getItemQuantity, updateQuantity } = useCart()
  const quantity = getItemQuantity(id)

  const handleDecrease = () => {
    if (quantity > 1) {
      updateQuantity(id, quantity - 1)
    } else {
      updateQuantity(id, 0)
    }
  }

  return (
    <div className="group relative flex flex-col h-full bg-white rounded-3xl p-5 border border-stone-100 transition-all duration-500 hover:shadow-[0_30px_60px_rgba(0,0,0,0.06)] hover:-translate-y-1 hover:border-stone-200">
      {/* Product Image */}
      <div className="relative aspect-square mb-5 overflow-visible">
        <div className="absolute inset-[10%] rounded-full bg-stone-50 scale-90 group-hover:scale-100 transition-transform duration-700" />
        <Image
          src={getImageUrl(image)}
          alt={name}
          fill
          className="object-contain drop-shadow-[0_15px_15px_rgba(0,0,0,0.1)] group-hover:scale-105 group-hover:rotate-3 transition-all duration-700 ease-out"
          sizes="(max-width: 768px) 50vw, 25vw"
          onError={(e) => {
            const target = e.target as HTMLImageElement
            target.style.display = 'none'
          }}
        />
      </div>

      {/* Info */}
      <div className="flex-grow space-y-2 px-1">
        <div className="flex justify-between items-start gap-3">
          <h3
            className="text-base text-stone-900 leading-snug tracking-tight"
            style={{ fontFamily: "var(--font-dm-serif), 'DM Serif Display', serif" }}
          >
            {name}
          </h3>
          <span className="shrink-0 text-sm font-semibold text-red-600">
            KSH {formatPrice(price)}
          </span>
        </div>
        <p className="text-[12px] text-stone-400 line-clamp-2 leading-relaxed">
          {description}
        </p>
      </div>

      {/* Actions */}
      <div className="mt-6 px-1">
        {quantity > 0 ? (
          <div className="flex items-center gap-1 bg-red-600 text-white rounded-full p-1 w-fit">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDecrease}
              className="h-8 w-8 rounded-full hover:bg-white/15 text-white hover:text-white"
            >
              <Minus className="h-3 w-3" />
            </Button>
            <span className="w-8 text-center font-semibold text-xs">{quantity}</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onAddToCart()}
              className="h-8 w-8 rounded-full hover:bg-white/15 text-white hover:text-white"
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
        ) : (
          <Button
            onClick={() => onAddToCart()}
            className="w-full h-11 bg-stone-900 hover:bg-red-600 text-white font-semibold text-[12px] tracking-wider rounded-full shadow-sm transition-all duration-300 active:scale-[0.97] flex items-center justify-center gap-2 group/btn"
          >
            Quick Add
            <Plus className="h-3.5 w-3.5 transition-transform group-hover/btn:rotate-90 duration-300" />
          </Button>
        )}
      </div>
    </div>
  )
}

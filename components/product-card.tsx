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
      updateQuantity(id, 0) // This will remove the item
    }
  }

  const handleIncrease = () => {
    onAddToCart()
  }

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-gray-100">
      <div className="relative h-48 w-full">
        <Image
          src={getImageUrl(image)}
          alt={name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          onError={(e) => {
            // Hide image if it fails to load
            const target = e.target as HTMLImageElement
            target.style.display = 'none'
          }}
        />
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-lg text-gray-900 mb-1">{name}</h3>
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{description}</p>
        <div className="flex items-center justify-between">
          {priceRange ? (
            <div className="flex flex-col">
              <span className="text-lg font-bold text-red-600">
                KSh {formatPrice(priceRange.min)} - {formatPrice(priceRange.max)}
              </span>
              <span className="text-xs text-gray-500">Price varies by size</span>
            </div>
          ) : (
            <span className="text-lg font-bold text-red-600">KSh {formatPrice(price)}</span>
          )}
          
          {quantity > 0 ? (
            <div className="flex items-center space-x-2">
              <Button 
                variant="outline" 
                size="sm" 
                className="h-8 w-8 p-0 rounded-full"
                onClick={handleDecrease}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-6 text-center text-sm font-medium">{quantity}</span>
              <Button 
                variant="outline" 
                size="sm" 
                className="h-8 w-8 p-0 rounded-full"
                onClick={handleIncrease}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Button 
              size="sm" 
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={onAddToCart}
            >
              Add to Cart
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

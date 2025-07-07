"use client"

import React from "react"
import { ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/components/cart-context"

interface CartButtonProps {
  openCart: () => void
  className?: string
}

export function CartButton({ openCart, className = "" }: CartButtonProps) {
  const { cart } = useCart()
  
  return (
    <Button
      onClick={openCart}
      variant="ghost"
      size="icon"
      className={`relative ${className}`}
      aria-label="Open cart"
    >
      <ShoppingCart className="h-6 w-6" />
      {cart.itemCount > 0 && (
        <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white">
          {cart.itemCount > 99 ? "99+" : cart.itemCount}
        </span>
      )}
    </Button>
  )
} 
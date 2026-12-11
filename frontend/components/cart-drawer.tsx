"use client"

import { useCart } from "./cart-context"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@mfish/ui"
import { ShoppingBag, Plus, Minus, Trash2 } from "lucide-react"
import Image from "next/image"
import { formatPrice } from "@/lib/utils"
import { useRouter } from "next/navigation"

export function CartDrawer() {
  const { cart, isOpen, setIsOpen, updateQuantity, removeFromCart } = useCart()
  const router = useRouter()

  const handleCheckout = () => {
    setIsOpen(false)
    router.push("/checkout")
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent className="w-full sm:max-w-md flex flex-col p-0 bg-white">
        <SheetHeader className="px-4 sm:px-6 py-5 border-b border-stone-200 bg-[#FCF9F2]">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-lg font-bold flex items-center gap-2.5 text-gray-950">
              <ShoppingBag className="h-5 w-5 text-[#EA3E28]" />
              <span>Your order ({cart.itemCount})</span>
            </SheetTitle>
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4">
          {cart.items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
              <div className="w-14 h-14 rounded-full bg-[#FCF9F2] border border-stone-200 flex items-center justify-center">
                <ShoppingBag className="h-6 w-6 text-gray-400" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-gray-950">Your cart is empty</h3>
                <p className="text-sm text-gray-500 max-w-xs">
                  Pick a dish from the menu to start your order.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-6 py-2.5 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white text-sm font-semibold transition-colors"
              >
                Browse menu
              </button>
            </div>
          ) : (
            <div className="divide-y divide-stone-200">
              {cart.items.map((item) => {
                const optionList = [
                  item.options?.side,
                  item.options?.drink,
                  ...(item.options?.condiments || []),
                ].filter(Boolean)

                return (
                  <div key={item.id} className="py-4 flex gap-3.5">
                    <div className="relative h-16 w-16 rounded-xl overflow-hidden border border-stone-200 bg-stone-100 shrink-0">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="text-sm font-bold text-gray-950 leading-snug">
                          {item.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-gray-400 hover:text-[#EA3E28] transition-colors shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {optionList.length > 0 && (
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                          {optionList.join(" · ")}
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border border-stone-300 rounded-lg h-8 bg-[#FCF9F2]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="px-2.5 h-full hover:bg-stone-200/70 transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3 text-gray-800" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold text-gray-950 tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="px-2.5 h-full hover:bg-stone-200/70 transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3 text-gray-800" />
                          </button>
                        </div>

                        <span className="text-sm font-bold text-gray-950 tabular-nums">
                          KSh {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {cart.items.length > 0 && (
          <SheetFooter className="p-4 sm:p-6 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-stone-200 bg-[#FCF9F2] sm:flex-col sm:space-x-0 space-y-3">
            <div className="flex items-baseline justify-between w-full">
              <span className="text-sm font-medium text-gray-600">Subtotal</span>
              <span className="text-lg font-bold text-gray-950 tabular-nums">
                KSh {formatPrice(cart.total)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full h-11 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white font-semibold text-sm transition-colors"
            >
              Continue to checkout
            </button>
            <p className="text-center text-xs text-gray-500">
              Delivery fee calculated at checkout
            </p>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}

"use client"

import { useCart } from "./cart-context"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { ShoppingBag, X, Plus, Minus, Trash2 } from "lucide-react"
import Image from "next/image"
import { formatPrice } from "@/lib/utils"
import { useRouter } from "next/navigation"

export function CartDrawer() {
    const { cart, isOpen, setIsOpen, updateQuantity, removeFromCart } = useCart()
    const router = useRouter()

    const handleCheckout = () => {
        setIsOpen(false)
        router.push('/checkout')
    }

    return (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetContent className="w-full sm:max-w-md flex flex-col p-0">
                <SheetHeader className="p-6 border-b bg-gray-50/50">
                    <div className="flex items-center justify-between">
                        <SheetTitle className="text-2xl font-black flex items-center gap-3 text-gray-900" style={{ fontFamily: "var(--font-sans)" }}>
                            <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center border border-red-100 shadow-sm">
                                <ShoppingBag className="h-5 w-5 text-[#EA3E28]" />
                            </div>
                            Your Cart
                        </SheetTitle>
                    </div>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto p-6">
                    {cart.items.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                            <div className="bg-gray-100 p-6 rounded-full">
                                <ShoppingBag className="h-12 w-12 text-gray-400" />
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-gray-900">Your cart is empty</h3>
                                <p className="text-gray-500 mt-1">Add some delicious tilapia to get started!</p>
                            </div>
                            <Button
                                onClick={() => setIsOpen(false)}
                                className="bg-red-600 hover:bg-red-700 text-white rounded-full px-8"
                            >
                                Browse Menu
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {cart.items.map((item) => (
                                <div key={item.id} className="flex gap-4">
                                    <div className="relative h-20 w-20 rounded-xl overflow-hidden border border-gray-100 flex-shrink-0">
                                        <Image
                                            src={item.image}
                                            alt={item.name}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start">
                                            <h4 className="font-bold text-gray-900 truncate pr-2">{item.name}</h4>
                                            <button
                                                onClick={() => removeFromCart(item.id)}
                                                className="text-gray-400 hover:text-red-500 transition-colors"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                        <p className="text-sm font-bold text-red-600 mt-1">KSh {formatPrice(item.price)}</p>

                                        <div className="flex items-center gap-3 mt-3">
                                            <div className="flex items-center border rounded-full h-8 overflow-hidden bg-gray-50">
                                                <button
                                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                    className="px-2 hover:bg-gray-200 transition-colors"
                                                    aria-label="Decrease quantity"
                                                >
                                                    <Minus className="h-3 w-3" />
                                                </button>
                                                <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                                                <button
                                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                    className="px-2 hover:bg-gray-200 transition-colors"
                                                    aria-label="Increase quantity"
                                                >
                                                    <Plus className="h-3 w-3" />
                                                </button>
                                            </div>
                                            <span className="text-xs font-medium text-gray-500">
                                                Total: KSh {formatPrice(item.price * item.quantity)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {cart.items.length > 0 && (
                    <SheetFooter className="p-6 border-t bg-gray-50 sm:flex-col sm:space-x-0 space-y-4">
                        <div className="space-y-2 w-full">
                            <div className="flex justify-between text-base font-medium text-gray-600">
                                <span>Subtotal</span>
                                <span>KSh {formatPrice(cart.total)}</span>
                            </div>
                            <div className="flex justify-between text-2xl font-black text-gray-900">
                                <span>Order Total</span>
                                <span className="text-red-600">KSh {formatPrice(cart.total)}</span>
                            </div>
                        </div>
                        <Button
                            className="w-full bg-red-600 hover:bg-red-700 text-white h-14 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all"
                            onClick={handleCheckout}
                        >
                            Secure Checkout
                        </Button>
                        <p className="text-center text-xs text-gray-500">
                            Tax and delivery calculated at checkout
                        </p>
                    </SheetFooter>
                )}
            </SheetContent>
        </Sheet>
    )
}

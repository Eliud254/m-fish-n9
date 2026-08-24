"use client"

import React, { createContext, useContext, useState, useEffect } from 'react'

// Define types
export interface CartItem {
  id: string
  name: string
  price: number
  image: string
  quantity: number
  description?: string
  prepStyle?: string
  options?: {
    size?: string
    side?: string
    drink?: string
    condiments?: string[]
    specialInstructions?: string
  }
}

interface CartContextType {
  cart: {
    items: CartItem[]
    total: number
    itemCount: number
  }
  addToCart: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void
  removeFromCart: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  getItemQuantity: (id: string) => number
  clearCart: () => void
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  toastMessage: string | null
  showToast: (msg: string) => void
}

// Create context
const CartContext = createContext<CartContextType | undefined>(undefined)

// Provider component
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => {
      setToastMessage(prev => (prev === msg ? null : prev))
    }, 3000)
  }
  
  // Load cart from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedCart = localStorage.getItem('mfish-cart')
      if (savedCart) {
        try {
          setItems(JSON.parse(savedCart))
        } catch (e) {
          console.error('Failed to parse saved cart', e)
        }
      }
    }
  }, [])
  
  // Save cart to localStorage when it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (items.length > 0) {
        localStorage.setItem('mfish-cart', JSON.stringify(items))
      } else {
        localStorage.removeItem('mfish-cart')
      }
    }
  }, [items])
  
  // Calculate total price
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  
  // Calculate total items
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  
  // Add item to cart
  const addToCart = (newItem: Omit<CartItem, 'quantity'> & { quantity?: number }) => {
    const addQty = newItem.quantity && newItem.quantity > 0 ? newItem.quantity : 1
    const cartItemId = newItem.options ? `${newItem.id}-${Date.now()}` : newItem.id

    setItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === cartItemId)
      
      if (existingItem) {
        return prevItems.map(item => 
          item.id === cartItemId 
            ? { ...item, quantity: item.quantity + addQty } 
            : item
        )
      } else {
        return [...prevItems, { ...newItem, id: cartItemId, quantity: addQty }]
      }
    })

    showToast("Added to your order")
  }
  
  // Remove item from cart
  const removeFromCart = (id: string) => {
    setItems(prevItems => {
      const newItems = prevItems.filter(item => item.id !== id)
      // If cart becomes empty after removing item, also remove from localStorage
      if (newItems.length === 0 && typeof window !== 'undefined') {
        localStorage.removeItem('mfish-cart')
      }
      return newItems
    })
  }
  
  // Get quantity of a specific item in cart
  const getItemQuantity = (id: string) => {
    return items.find(item => item.id === id)?.quantity || 0
  }
  
  // Update item quantity
  const updateQuantity = (id: string, quantity: number) => {
    if (quantity < 1) {
      removeFromCart(id)
      return
    }
    
    setItems(prevItems => 
      prevItems.map(item => 
        item.id === id ? { ...item, quantity } : item
      )
    )
  }
  
  // Clear cart
  const clearCart = () => {
    setItems([])
    localStorage.removeItem('mfish-cart')
  }
  
  const value = {
    cart: {
      items,
      total,
      itemCount
    },
    addToCart,
    removeFromCart,
    updateQuantity,
    getItemQuantity,
    clearCart,
    isOpen,
    setIsOpen,
    toastMessage,
    showToast
  }
  
  return (
    <CartContext.Provider value={value}>
      {children}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[200] bg-stone-900 text-white text-xs font-black px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 border border-stone-800 animate-bounce">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>✓ {toastMessage}</span>
        </div>
      )}
    </CartContext.Provider>
  )
}

// Custom hook to use the cart context
export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
} 
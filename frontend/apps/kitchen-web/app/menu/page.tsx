"use client"

import { useEffect } from "react"

export default function KitchenMenuPage() {
  useEffect(() => {
    window.location.href = "http://localhost:3001/menu"
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-700">
      <p className="text-sm font-semibold">Redirecting to Customer Storefront Menu...</p>
    </div>
  )
}

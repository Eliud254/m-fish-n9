import { Suspense } from "react"
import { Metadata } from "next"
import { MenuClient } from "./page.client"

export const metadata: Metadata = {
  title: "Menu | M-Fish",
  description: "Explore our delicious tilapia dishes at M-Fish",
}

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center text-sm font-bold text-gray-500">Loading Menu...</div>}>
      <MenuClient />
    </Suspense>
  )
} 
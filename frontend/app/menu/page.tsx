import { Suspense } from "react"
import { Metadata } from "next"
import { MenuClient } from "./page.client"

export const metadata: Metadata = {
  title: "Menu | M-Fish",
  description: "Explore our delicious tilapia dishes at M-Fish",
}

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading menu...</div>}>
      <MenuClient />
    </Suspense>
  )
}

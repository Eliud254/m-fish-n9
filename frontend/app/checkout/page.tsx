import { Suspense } from "react"
import { Metadata } from "next"
import { CheckoutClient } from "./page.client"

export const metadata: Metadata = {
  title: "Checkout | M-Fish",
  description: "Complete your order of delicious tilapia from M-Fish",
}

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-red-50 via-white to-white py-10">
      <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading checkout...</div>}>
        <CheckoutClient />
      </Suspense>
    </div>
  )
}

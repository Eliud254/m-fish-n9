import { Suspense } from "react"
import { LoginClient } from "./page.client"
import { Header } from "@/components/header"

export const metadata = {
  title: "Sign In | M-Fish",
  description: "Sign in to your M-Fish account to order delicious tilapia dishes and access exclusive offers."
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <Suspense fallback={<div className="container mx-auto px-4 py-8 text-center text-sm font-bold text-gray-500">Loading...</div>}>
        <LoginClient />
      </Suspense>
    </div>
  )
} 
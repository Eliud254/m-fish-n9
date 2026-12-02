import { Suspense } from "react"
import { Header } from "@/components/header"
import { RegisterClient } from "./page.client"

export const metadata = {
  title: "Create Account | M-Fish",
  description: "Create your M-Fish account to order signature fish meals, spiced rice bowls, curries, and sharing platters.",
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-[#FCF9F2] flex flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center py-10 sm:py-16 px-4">
        <Suspense fallback={<div className="p-8 text-center text-sm text-gray-500">Loading registration...</div>}>
          <RegisterClient />
        </Suspense>
      </main>
    </div>
  )
}

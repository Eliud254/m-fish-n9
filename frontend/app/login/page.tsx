import { Suspense } from "react"
import { LoginClient } from "./page.client"
import { Header } from "@/components/header"

export const metadata = {
  title: "Sign In | M-Fish",
  description: "Sign in to your M-Fish account to order signature fish meals, spiced rice bowls, and sharing platters.",
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#FCF9F2] flex flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center py-10 sm:py-16 px-4">
        <Suspense fallback={<div className="p-8 text-center text-sm text-gray-500">Loading sign in...</div>}>
          <LoginClient />
        </Suspense>
      </main>
    </div>
  )
}

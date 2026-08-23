import { Header } from "@/components/header"
import { RegisterClient } from "./page.client"

export const metadata = {
  title: "Sign Up | M-Fish",
  description: "Create your M-Fish account to order delicious tilapia dishes and access exclusive offers."
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <RegisterClient />
    </div>
  )
} 
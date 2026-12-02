import { Header } from "@/components/header"
import { FaqsClient } from "./page.client"

export const metadata = {
  title: "FAQs | M-Fish",
  description:
    "Answers to common questions about ordering fresh fish dishes, delivery tracking, payments, and partnering as an M-Fish rider.",
}

export default function FaqsPage() {
  return (
    <div className="min-h-screen bg-[#FCF9F2] flex flex-col">
      <Header />
      <main className="flex-1">
        <FaqsClient />
      </main>
    </div>
  )
}

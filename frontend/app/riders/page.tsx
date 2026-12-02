import { Header } from "@/components/header"
import { RidersClient } from "./page.client"

export const metadata = {
  title: "Deliver with M-Fish | Rider Partners",
  description: "Join M-Fish as a delivery rider. Flexible hours, insulated thermal gear, and dependable weekly payouts.",
}

export default function RidersPage() {
  return (
    <div className="min-h-screen bg-[#FCF9F2] flex flex-col">
      <Header />
      <main className="flex-1">
        <RidersClient />
      </main>
    </div>
  )
}

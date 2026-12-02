import { Header } from "@/components/header"
import { WhyMFishClient } from "./page.client"

export const metadata = {
  title: "Why M-Fish | Our Story & How It Works",
  description:
    "How M-Fish sources fresh catch, cooks every dish to order in central kitchens, and delivers hot meals straight to your door.",
}

export default function WhyMFishPage() {
  return (
    <div className="min-h-screen bg-[#FCF9F2] flex flex-col">
      <Header />
      <main className="flex-1">
        <WhyMFishClient />
      </main>
    </div>
  )
}

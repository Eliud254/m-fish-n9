import { Header } from "@/components/header"
import { RiderHowItWorksClient } from "./page.client"

export const metadata = {
  title: "How Riding Works | M-Fish Partner Story",
  description:
    "See how M-Fish rider onboarding, daily kitchen dispatches, thermal delivery gear, and weekly payouts work.",
}

export default function RiderHowItWorksPage() {
  return (
    <div className="min-h-screen bg-[#FCF9F2] flex flex-col">
      <Header />
      <main className="flex-1">
        <RiderHowItWorksClient />
      </main>
    </div>
  )
}

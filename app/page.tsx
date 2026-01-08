import { Header } from "@/components/header"
import { Hero } from "@/components/hero"
import { MenuExplore } from "@/components/menu-explore"

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <Hero />
      <MenuExplore />
    </div>
  )
}

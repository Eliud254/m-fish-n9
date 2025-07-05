import { Header } from "@/components/header"
import { Hero } from "@/components/hero"
import { SplitSections } from "@/components/split-sections"
import { ProductShowcase } from "@/components/product-showcase"
import { Footer } from "@/components/footer"

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <Hero />
      <SplitSections />
      <ProductShowcase />
      <Footer />
    </div>
  )
}

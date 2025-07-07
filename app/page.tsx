import { Header } from "@/components/header"
import { Hero } from "@/components/hero"
import { SplitSections } from "@/components/split-sections"
import { ProductShowcase } from "@/components/product-showcase"
import { ProductListing } from "@/components/product-listing"

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <Hero />
      <ProductListing />
      <SplitSections />
      <ProductShowcase />
    </div>
  )
}

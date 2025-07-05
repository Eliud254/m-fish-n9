import { Header } from "@/components/header"
import { Hero } from "@/components/hero"
import { ServicesGrid } from "@/components/services-grid"
import { SplitSections } from "@/components/split-sections"
import { ProductShowcase } from "@/components/product-showcase"
import { BusinessOpportunities } from "@/components/business-opportunities"
import { Footer } from "@/components/footer"

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <Hero />
      <ServicesGrid />
      <SplitSections />
      <ProductShowcase />
      <BusinessOpportunities />
      <Footer />
    </div>
  )
}

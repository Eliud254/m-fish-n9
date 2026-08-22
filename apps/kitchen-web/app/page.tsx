import { Header } from "@/components/header"
import { Hero } from "@/components/hero"
import {
  CategoryGrid,
  HowItWorks,
  AppDownload,
  PromoBanner,
  Testimonials,
  BusinessCards,
  TrustStrip,
} from "@/components/home-sections"

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <Hero />
      <TrustStrip />
      <CategoryGrid />
      <HowItWorks />
      <PromoBanner />
      <Testimonials />
      <AppDownload />
      <BusinessCards />
    </div>
  )
}

import { Header } from "@/components/header"
import { Hero } from "@/components/hero"
import {
  WhatsOnDeckSection,
  JoinNetworkSection,
  BigOrangeBanner,
  ChowdeckCoveredSection,
  PartnerRidersSection,
  FAQSection,
  AppDownload,
} from "@/components/home-sections"

export default function Home() {
  return (
    <div className="min-h-screen bg-[#FCF9F2]">
      <Header />
      <Hero />
      <WhatsOnDeckSection />
      <JoinNetworkSection />
      <BigOrangeBanner />
      <ChowdeckCoveredSection />
      <PartnerRidersSection />
      <FAQSection />
      <AppDownload />
    </div>
  )
}

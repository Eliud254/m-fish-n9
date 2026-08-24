import Link from "next/link"
import Image from "next/image"
import { Instagram, Facebook, Twitter, Youtube } from "lucide-react"

export function Footer() {
  const CUSTOMER_URL = process.env.NEXT_PUBLIC_CUSTOMER_WEB_URL || "http://localhost:3001"

  return (
    <footer className="bg-[#1a1a1a] text-white mt-10">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6">
        {/* Main footer content */}
        <div className="py-10 md:py-14">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 lg:gap-12">
            {/* Logo column */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="relative w-10 h-10">
                  <Image
                    src="/logo.png"
                    alt="m-FISH"
                    fill
                    className="object-contain"
                  />
                </div>
              </div>
            </div>

            {/* m-FISH column */}
            <div>
              <h4 className="text-sm font-extrabold text-white uppercase tracking-wide mb-4">
                m-FISH
              </h4>
              <ul className="space-y-2.5">
                <li>
                  <a href={`${CUSTOMER_URL}/menu`} className="text-sm text-gray-400 hover:text-white transition-colors">
                    Our Menu
                  </a>
                </li>
                <li>
                  <a href={`${CUSTOMER_URL}/order`} className="text-sm text-gray-400 hover:text-white transition-colors">
                    Track Order
                  </a>
                </li>
                <li>
                  <a href={`${CUSTOMER_URL}/menu`} className="text-sm text-gray-400 hover:text-white transition-colors">
                    Promotions &amp; Offers
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact column */}
            <div>
              <h4 className="text-sm font-extrabold text-white uppercase tracking-wide mb-4">
                Contact m-FISH
              </h4>
              <ul className="space-y-2.5">
                <li>
                  <a href="tel:+254768622525" className="text-sm text-gray-400 hover:text-white transition-colors">
                    +254 768 622 525
                  </a>
                </li>
                <li>
                  <a href={`${CUSTOMER_URL}/contact`} className="text-sm text-gray-400 hover:text-white transition-colors">
                    Contact Us
                  </a>
                </li>
              </ul>
            </div>

            {/* Legal column */}
            <div>
              <h4 className="text-sm font-extrabold text-white uppercase tracking-wide mb-4">
                Legal
              </h4>
              <ul className="space-y-2.5">
                <li>
                  <a href={`${CUSTOMER_URL}/terms`} className="text-sm text-gray-400 hover:text-white transition-colors">
                    Terms &amp; Conditions
                  </a>
                </li>
                <li>
                  <a href={`${CUSTOMER_URL}/privacy`} className="text-sm text-gray-400 hover:text-white transition-colors">
                    Privacy Policy
                  </a>
                </li>
              </ul>
            </div>

            {/* Store Locations column */}
            <div>
              <h4 className="text-sm font-extrabold text-white uppercase tracking-wide mb-4">
                Hub Locations
              </h4>
              <ul className="space-y-2.5">
                <li>
                  <a href={`${CUSTOMER_URL}/locations`} className="text-sm text-gray-400 hover:text-white transition-colors">
                    Find a Hub
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500 font-medium">
            &copy; {new Date().getFullYear()} m-FISH. All rights reserved.
          </p>

          <div className="flex items-center gap-3">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-gray-400 hover:bg-white/20 hover:text-white transition-all">
              <Instagram className="h-4 w-4" />
            </a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-gray-400 hover:bg-white/20 hover:text-white transition-all">
              <Facebook className="h-4 w-4" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-gray-400 hover:bg-white/20 hover:text-white transition-all">
              <Twitter className="h-4 w-4" />
            </a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-gray-400 hover:bg-white/20 hover:text-white transition-all">
              <Youtube className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

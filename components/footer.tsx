import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Facebook, Twitter, Instagram, Youtube, MapPin, Phone, Mail } from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-black text-white">
      <div className="container px-4 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-5">
            <Image src="/logo.png" alt="M-fish" width={120} height={40} className="h-10 w-auto brightness-0 invert" priority />
            <p className="text-gray-400 leading-relaxed tracking-wide text-sm">
              Fresh tilapia dishes delivered fast across Kenya. Quality you can taste, service you can trust.
            </p>
            <div className="flex space-x-3">
              <Button size="sm" variant="ghost" className="text-gray-400 hover:text-white p-2 rounded-full">
                <Facebook className="h-5 w-5" />
              </Button>
              <Button size="sm" variant="ghost" className="text-gray-400 hover:text-white p-2 rounded-full">
                <Twitter className="h-5 w-5" />
              </Button>
              <Button size="sm" variant="ghost" className="text-gray-400 hover:text-white p-2 rounded-full">
                <Instagram className="h-5 w-5" />
              </Button>
              <Button size="sm" variant="ghost" className="text-gray-400 hover:text-white p-2 rounded-full">
                <Youtube className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-5">
            <h3 className="font-bold text-lg tracking-wide">Quick Links</h3>
            <ul className="space-y-3">
              <li>
                <Link href="#menu" className="text-gray-400 hover:text-white transition-colors tracking-wide text-sm">
                  Our Menu
                </Link>
              </li>
              <li>
                <Link href="#about" className="text-gray-400 hover:text-white transition-colors tracking-wide text-sm">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="#locations" className="text-gray-400 hover:text-white transition-colors tracking-wide text-sm">
                  Locations
                </Link>
              </li>
              <li>
                <Link href="#careers" className="text-gray-400 hover:text-white transition-colors tracking-wide text-sm">
                  Careers
                </Link>
              </li>
              <li>
                <Link href="#faq" className="text-gray-400 hover:text-white transition-colors tracking-wide text-sm">
                  FAQs
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-5">
            <h3 className="font-bold text-lg tracking-wide">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-gray-400">
                <MapPin className="h-5 w-5 flex-shrink-0 mt-0.5" />
                <span className="text-sm tracking-wide">123 Tilapia Street, Nairobi, Kenya</span>
              </li>
              <li className="flex items-center gap-3 text-gray-400">
                <Phone className="h-5 w-5 flex-shrink-0" />
                <span className="text-sm tracking-wide">+254 123 456 789</span>
              </li>
              <li className="flex items-center gap-3 text-gray-400">
                <Mail className="h-5 w-5 flex-shrink-0" />
                <span className="text-sm tracking-wide">info@mfish.co.ke</span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-5">
            <h3 className="font-bold text-lg tracking-wide">Newsletter</h3>
            <p className="text-gray-400 text-sm tracking-wide">
              Subscribe to our newsletter for exclusive offers and updates.
            </p>
            <div className="flex flex-col space-y-3">
              <input
                type="email"
                placeholder="Your email address"
                className="bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
              />
              <Button className="bg-red-600 hover:bg-red-700 rounded-lg text-sm font-medium tracking-wide">
                Subscribe
              </Button>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 text-center">
          <p className="text-gray-500 text-sm tracking-wide">
            © {new Date().getFullYear()} M-fish. All rights reserved. 
          </p>
        </div>
      </div>
    </footer>
  )
}

import Link from "next/link"
import Image from "next/image"
import { ArrowUpRight, Instagram, Twitter, Facebook, Youtube, Clock, ShieldCheck } from "lucide-react"

const SIGNATURE_MENU = [
  "Deep Fried Tilapia",
  "Wet Fry Tilapia & Ugali",
  "Spiced Fish & Rice Bowls",
  "Coconut Fish Curry",
  "Crispy Perch & Chips",
]

export function Footer() {
  return (
    <footer className="bg-[#F4EDE1] text-gray-900 pt-16 pb-10 border-t border-stone-200/90">
      <div className="max-w-[1240px] mx-auto px-4 md:px-8">
        {/* Main Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-stone-300/70">
          {/* Brand Column */}
          <div className="lg:col-span-5 space-y-5">
            <Link href="/" className="inline-block">
              <div className="relative w-[190px] h-[60px] sm:w-[225px] sm:h-[70px]">
                <Image
                  src="/logo2.png"
                  alt="M-Fish"
                  fill
                  className="object-contain object-left"
                />
              </div>
            </Link>

            <p className="text-sm text-gray-600 max-w-sm leading-relaxed">
              Signature fish dishes, spiced rice bowls, curries, and sharing platters cooked fresh to order and delivered hot straight to your door.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-gray-600">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#EA3E28]" />
                <span>Daily, 9:00 AM – 11:00 PM</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#EA3E28]" />
                <span>Insulated Thermal Delivery</span>
              </span>
            </div>

            <div className="pt-2">
              <Link
                href="/menu"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#EA3E28] hover:bg-[#d3331f] text-white text-xs font-bold transition-colors"
              >
                <span>Order Now</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Menu Column */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 mb-4">
              Popular Dishes
            </h4>
            <ul className="space-y-2.5 text-sm font-semibold text-gray-800">
              {SIGNATURE_MENU.map((item) => (
                <li key={item}>
                  <Link href="/menu" className="hover:text-[#EA3E28] transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Ordering Column */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 mb-4">
              Ordering
            </h4>
            <ul className="space-y-2.5 text-sm font-semibold text-gray-800">
              <li>
                <Link href="/menu" className="hover:text-[#EA3E28] transition-colors">
                  Browse Menu
                </Link>
              </li>
              <li>
                <Link href="/order" className="hover:text-[#EA3E28] transition-colors">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-[#EA3E28] transition-colors">
                  Checkout
                </Link>
              </li>
              <li>
                <Link href="/why-mfish" className="hover:text-[#EA3E28] transition-colors">
                  Why M-Fish
                </Link>
              </li>
              <li>
                <Link href="/faqs" className="hover:text-[#EA3E28] transition-colors">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/riders" className="hover:text-[#EA3E28] transition-colors">
                  Become a Rider
                </Link>
              </li>
            </ul>
          </div>

          {/* Account Column */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 mb-4">
              Account
            </h4>
            <ul className="space-y-2.5 text-sm font-semibold text-gray-800">
              <li>
                <Link href="/account" className="hover:text-[#EA3E28] transition-colors">
                  My Account
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#EA3E28] transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[#EA3E28] transition-colors">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500 font-medium">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-2">
            <p>&copy; {new Date().getFullYear()} M-Fish Kitchens. All rights reserved.</p>
            <span className="hidden sm:inline text-stone-300">|</span>
            <span>Express Checkout &amp; Live Order Tracking</span>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="w-9 h-9 rounded-full bg-white border border-stone-200/80 flex items-center justify-center text-gray-600 hover:bg-[#EA3E28] hover:text-white hover:border-[#EA3E28] transition-colors"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Twitter"
              className="w-9 h-9 rounded-full bg-white border border-stone-200/80 flex items-center justify-center text-gray-600 hover:bg-[#EA3E28] hover:text-white hover:border-[#EA3E28] transition-colors"
            >
              <Twitter className="w-4 h-4" />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="w-9 h-9 rounded-full bg-white border border-stone-200/80 flex items-center justify-center text-gray-600 hover:bg-[#EA3E28] hover:text-white hover:border-[#EA3E28] transition-colors"
            >
              <Facebook className="w-4 h-4" />
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="w-9 h-9 rounded-full bg-white border border-stone-200/80 flex items-center justify-center text-gray-600 hover:bg-[#EA3E28] hover:text-white hover:border-[#EA3E28] transition-colors"
            >
              <Youtube className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

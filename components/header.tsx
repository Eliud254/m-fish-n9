"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Menu, ShoppingCart, User, MapPin } from "lucide-react"

export function Header() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md supports-[backdrop-filter]:bg-white/80 shadow-lg">
      <div className="container flex h-18 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2">
          <Image src="/logo.png" alt="M-fish" width={130} height={40} className="h-10 w-auto" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-8">
          <Link href="#menu" className="text-base font-semibold hover:text-red-600 transition-colors">
            Menu
          </Link>
          <Link href="#about" className="text-base font-semibold hover:text-red-600 transition-colors">
            About
          </Link>
          <Link href="#locations" className="text-base font-semibold hover:text-red-600 transition-colors">
            Locations
          </Link>
          <Link href="#contact" className="text-base font-semibold hover:text-red-600 transition-colors">
            Contact
          </Link>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center space-x-3">
          <Button
            variant="ghost"
            className="text-base font-semibold hover:bg-red-50 hover:text-red-600 rounded-xl px-4 py-2"
          >
            <MapPin className="h-4 w-4 mr-2" />
            Delivery
          </Button>
          <Button
            variant="ghost"
            className="text-base font-semibold hover:bg-red-50 hover:text-red-600 rounded-xl px-4 py-2"
          >
            <User className="h-4 w-4 mr-2" />
            Sign In
          </Button>
          <Button className="bg-red-600 hover:bg-red-700 rounded-xl px-5 py-2 font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <ShoppingCart className="h-4 w-4 mr-2" />
            Cart (0)
          </Button>
        </div>

        {/* Mobile Menu */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="sm" className="md:hidden">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px] sm:w-[400px]">
            <nav className="flex flex-col space-y-6 mt-8">
              <Link
                href="#menu"
                className="text-xl font-semibold hover:text-red-600 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Menu
              </Link>
              <Link
                href="#about"
                className="text-xl font-semibold hover:text-red-600 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                About
              </Link>
              <Link
                href="#locations"
                className="text-xl font-semibold hover:text-red-600 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Locations
              </Link>
              <Link
                href="#contact"
                className="text-xl font-semibold hover:text-red-600 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Contact
              </Link>
              <div className="pt-6 space-y-4">
                <Button variant="outline" className="w-full justify-start bg-transparent rounded-xl py-3">
                  <MapPin className="h-5 w-5 mr-2" />
                  Delivery
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent rounded-xl py-3">
                  <User className="h-5 w-5 mr-2" />
                  Sign In
                </Button>
                <Button className="w-full bg-red-600 hover:bg-red-700 rounded-xl py-3 font-bold">
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  Cart (0)
                </Button>
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}

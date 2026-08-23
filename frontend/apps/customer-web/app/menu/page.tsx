import { Metadata } from "next"
import { MenuClient } from "./page.client"

export const metadata: Metadata = {
  title: "Menu | M-Fish",
  description: "Explore our delicious tilapia dishes at M-Fish",
}

export default function MenuPage() {
  return <MenuClient />
} 
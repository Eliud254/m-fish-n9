import type { Metadata } from "next"
import { Outfit, DM_Serif_Display } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { CartProvider } from "@/components/cart-context"
import { AuthModalProvider } from "@/components/auth-modal-context"
import { AuthProvider } from "@/components/auth-context"
import { ConditionalFooter } from "@/components/conditional-footer"

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
})

const dmSerif = DM_Serif_Display({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-dm-serif",
  display: "swap",
})

export const metadata: Metadata = {
  title: "M-Fish | Fresh Tilapia in Nairobi",
  description: "Fresh tilapia delivered to your doorstep in Nairobi. Premium quality, sustainably sourced from Lake Victoria.",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon.png", type: "image/png" }
    ],
    shortcut: "/favicon.ico",
    apple: "/favicon.png"
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="scroll-smooth">
      <body className={`${outfit.variable} ${dmSerif.variable} min-h-screen bg-white antialiased`}
        style={{ fontFamily: "var(--font-outfit), 'Outfit', system-ui, sans-serif" }}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <AuthProvider>
            <AuthModalProvider>
              <CartProvider>
                <main>{children}</main>
                <ConditionalFooter />
              </CartProvider>
            </AuthModalProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}

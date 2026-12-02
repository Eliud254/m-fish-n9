import type { Metadata } from "next"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { CartProvider } from "@/components/cart-context"
import { AuthModalProvider } from "@/components/auth-modal-context"
import { AuthProvider } from "@/components/auth-context"
import { ConditionalFooter } from "@/components/conditional-footer"

export const metadata: Metadata = {
  title: "M-Fish | Fresh Fish Dishes, Made to Order",
  description: "Signature fish dishes, spiced rice bowls, curries, and sharing platters crafted in our central kitchens and delivered fresh to your door.",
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
      <body className="min-h-screen bg-white antialiased"
        style={{ fontFamily: "'Outfit', 'Inter', system-ui, -apple-system, sans-serif" }}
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

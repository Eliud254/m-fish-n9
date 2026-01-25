import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { CartProvider } from "@/components/cart-context"
import { AuthProvider } from "@/components/auth-context"
import { Footer } from "@/components/footer"
import { ConditionalFooter } from "@/components/conditional-footer"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "M-Fish | Fresh Tilapia in Nairobi",
  description: "Fresh tilapia delivered to your doorstep in Nairobi",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen bg-white`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <AuthProvider>
            <CartProvider>
              <main>{children}</main>
              <ConditionalFooter />
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}

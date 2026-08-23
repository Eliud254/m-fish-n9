import Link from "next/link"
import { Fish, ArrowLeft } from "lucide-react"

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 text-center">
      <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
        <Fish className="h-8 w-8 text-red-600" />
      </div>
      <h1 className="text-3xl font-black text-gray-900 mb-2">404 - Page Not Found</h1>
      <p className="text-sm text-gray-600 max-w-md mb-6">
        Sorry, we couldn't find the page you were looking for. Explore our fresh tilapia menu instead!
      </p>
      <Link
        href="/order"
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-full shadow-md transition-all"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Storefront Menu
      </Link>
    </div>
  )
}

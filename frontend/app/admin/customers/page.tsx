"use client"

import { useState, useEffect } from "react"
import { Search, Mail, Phone, MapPin, ShoppingBag, DollarSign } from "lucide-react"
import { customersApi } from "@/lib/api"

export default function CustomersPage() {
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  // Fetch customers from API
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true)
        const fetchedCustomers = await customersApi.getAll({
          search: searchQuery || undefined,
        })
        setCustomers(fetchedCustomers)
      } catch (error) {
        console.error('Error fetching customers:', error)
        setCustomers([])
      } finally {
        setLoading(false)
      }
    }

    fetchCustomers()
  }, [searchQuery])

  const formatCurrency = (amount: number) => {
    const num = Number(amount) || 0
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      minimumFractionDigits: 0,
    }).format(num)
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A"
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return "N/A"
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date)
  }

  // Customers are already filtered by API
  const filteredCustomers = customers

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Customers</h1>
          <p className="text-sm text-gray-500 mt-1 font-medium">View and manage your customer database</p>
        </div>
      </div>

      <div className="premium-card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            placeholder="Search customers by name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 w-full max-w-md text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent shadow-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-pulse text-gray-500">Loading customers...</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {filteredCustomers.map((customer) => (
            <div key={customer.id} className="premium-card p-5 flex flex-col">
              <div className="mb-4">
                <h3 className="text-base font-bold text-gray-900">{customer.name}</h3>
                <p className="text-xs text-gray-500 font-medium">{customer.id}</p>
              </div>
              
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <span>{customer.email || 'No email'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                  <Phone className="h-4 w-4 text-gray-400" />
                  <span>{customer.phone || 'No phone'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <span>{customer.address || 'No address'}</span>
                </div>
              </div>
              
              <div className="pt-4 mt-4 border-t border-gray-100 grid grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 font-semibold mb-1">
                    <ShoppingBag className="h-3.5 w-3.5" />
                    <span>Total Orders</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">{customer.totalOrders ?? customer.total_orders ?? 0}</p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 font-semibold mb-1">
                    <DollarSign className="h-3.5 w-3.5" />
                    <span>Total Spent</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">{formatCurrency(customer.totalSpent ?? customer.total_spent ?? 0)}</p>
                </div>
              </div>
              
              <div className="pt-3 mt-3 text-xs text-gray-400 font-medium border-t border-gray-50">
                Last order: {formatDate(customer.lastOrder ?? customer.updated_at ?? customer.created_at)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

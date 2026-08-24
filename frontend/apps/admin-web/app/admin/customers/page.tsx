"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <p className="text-sm text-gray-600 mt-0.5">View and manage your customer database</p>
      </div>

      <Card>
        <CardContent className="pt-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search customers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-sm"
            />
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-pulse text-gray-500">Loading customers...</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {filteredCustomers.map((customer) => (
            <Card key={customer.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">{customer.name}</CardTitle>
                <CardDescription className="text-xs">{customer.id}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <Mail className="h-3.5 w-3.5 text-gray-400" />
                    <span>{customer.email || 'No email'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <Phone className="h-3.5 w-3.5 text-gray-400" />
                    <span>{customer.phone || 'No phone'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <MapPin className="h-3.5 w-3.5 text-gray-400" />
                    <span>{customer.address || 'No address'}</span>
                  </div>
                  <div className="pt-2 border-t border-gray-200 grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-0.5">
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>Total Orders</span>
                      </div>
                      <p className="text-base font-bold text-gray-900">{customer.totalOrders ?? customer.total_orders ?? 0}</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-0.5">
                        <DollarSign className="h-3.5 w-3.5" />
                        <span>Total Spent</span>
                      </div>
                      <p className="text-base font-bold text-gray-900">{formatCurrency(customer.totalSpent ?? customer.total_spent ?? 0)}</p>
                    </div>
                  </div>
                  <div className="pt-1 text-xs text-gray-500">
                    Last order: {formatDate(customer.lastOrder ?? customer.updated_at ?? customer.created_at)}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

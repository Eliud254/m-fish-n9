"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ShoppingBag,
  Users,
  Package,
  TrendingUp,
  DollarSign,
  Clock,
  CheckCircle2,
  XCircle
} from "lucide-react"
import { analyticsApi, ordersApi, productsApi, customersApi } from "@/lib/api"

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // Fetch dashboard data from API
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        const [analytics, orders, products, customers] = await Promise.all([
          analyticsApi.getStats(),
          ordersApi.getAll(),
          productsApi.getAll(),
          customersApi.getAll(),
        ])

        // Get recent orders (first 5)
        const recentOrders = orders.slice(0, 5).map((order: any) => ({
          id: order.id,
          customer: order.customer,
          items: order.items.length,
          total: order.total,
          status: order.status,
          date: order.date,
        }))

        setStats({
          totalOrders: analytics?.orders?.total || 0,
          totalRevenue: analytics?.revenue?.total || 0,
          totalCustomers: analytics?.customers?.total || 0,
          totalProducts: products?.length || 0,
          recentOrders,
          pendingOrders: analytics?.orders?.pending || 0,
          completedOrders: analytics?.orders?.completed || 0,
          processingOrders: analytics?.orders?.processing || 0,
        })
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
    // Refresh every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000)
    return () => clearInterval(interval)
  }, [])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date)
  }

  if (loading || !stats) {
    return (
      <div className="text-center py-12">
        <div className="animate-pulse text-gray-500">Loading dashboard...</div>
      </div>
    )
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      processing: "bg-blue-100 text-blue-800 border-blue-200",
      completed: "bg-green-100 text-green-800 border-green-200",
      cancelled: "bg-red-100 text-red-800 border-red-200",
    }

    const icons = {
      pending: Clock,
      processing: Clock,
      completed: CheckCircle2,
      cancelled: XCircle,
    }

    const Icon = icons[status as keyof typeof icons] || Clock
    const style = styles[status as keyof typeof styles] || styles.pending

    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${style}`}>
        <Icon className="h-3 w-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-600 mt-0.5">Welcome back! Here's what's happening with your orders today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-gray-600">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-gray-900">{formatCurrency(stats.totalRevenue)}</div>
            <p className="text-xs text-gray-500 mt-0.5">
              <span className="text-green-600 font-medium">+12.5%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-gray-600">Total Orders</CardTitle>
            <ShoppingBag className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-gray-900">{stats.totalOrders}</div>
            <p className="text-xs text-gray-500 mt-0.5">
              <span className="text-blue-600 font-medium">{stats.pendingOrders}</span> pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-gray-600">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-gray-900">{stats.totalCustomers}</div>
            <p className="text-xs text-gray-500 mt-0.5">
              <span className="text-green-600 font-medium">+8</span> new this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-gray-600">Total Products</CardTitle>
            <Package className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-gray-900">{stats.totalProducts}</div>
            <p className="text-xs text-gray-500 mt-0.5">
              <span className="text-gray-600">Active items</span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Recent Orders</CardTitle>
          <CardDescription className="text-xs">Latest orders from your customers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {stats.recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-sm text-gray-900">{order.id}</h3>
                    {getStatusBadge(order.status)}
                  </div>
                  <p className="text-xs text-gray-600">
                    {order.customer} • {order.items} items • {formatCurrency(order.total)}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">{formatDate(order.date)}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm text-gray-900">{formatCurrency(order.total)}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Order Status Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-gray-600">Pending Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.pendingOrders}</div>
            <p className="text-xs text-gray-500 mt-0.5">Awaiting processing</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-gray-600">Processing</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.processingOrders}</div>
            <p className="text-xs text-gray-500 mt-0.5">In preparation</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-gray-600">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.completedOrders}</div>
            <p className="text-xs text-gray-500 mt-0.5">Delivered successfully</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

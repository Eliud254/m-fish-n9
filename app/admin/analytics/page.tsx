"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, DollarSign, ShoppingBag, Users, Package } from "lucide-react"
import { analyticsApi } from "@/lib/api"

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // Fetch analytics from API
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true)
        const data = await analyticsApi.getStats()
        setAnalytics(data)
      } catch (error) {
        console.error('Error fetching analytics:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
    // Refresh analytics every 30 seconds
    const interval = setInterval(fetchAnalytics, 30000)
    return () => clearInterval(interval)
  }, [])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const calculateChange = (current: number, previous: number) => {
    if (previous === 0) return { value: "0", isPositive: true }
    const change = ((current - previous) / previous) * 100
    return {
      value: Math.abs(change).toFixed(1),
      isPositive: change >= 0,
    }
  }

  if (loading || !analytics) {
    return (
      <div className="text-center py-12">
        <div className="animate-pulse text-gray-500">Loading analytics...</div>
      </div>
    )
  }

  const revenueChange = calculateChange(analytics?.revenue?.thisMonth || 0, analytics?.revenue?.lastMonth || 0)
  const ordersChange = calculateChange(analytics?.orders?.thisMonth || 0, analytics?.orders?.lastMonth || 0)

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-sm text-gray-600 mt-0.5">Track your business performance and insights</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-gray-600">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-gray-900">
              {formatCurrency(analytics?.revenue?.thisMonth || 0)}
            </div>
            <div className="flex items-center gap-1 text-xs mt-0.5">
              {revenueChange.isPositive ? (
                <TrendingUp className="h-3 w-3 text-green-600" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-600" />
              )}
              <span className={revenueChange.isPositive ? "text-green-600" : "text-red-600"}>
                {revenueChange.value}% from last month
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-gray-600">Monthly Orders</CardTitle>
            <ShoppingBag className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-gray-900">{analytics?.orders?.thisMonth || 0}</div>
            <div className="flex items-center gap-1 text-xs mt-0.5">
              {ordersChange.isPositive ? (
                <TrendingUp className="h-3 w-3 text-green-600" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-600" />
              )}
              <span className={ordersChange.isPositive ? "text-green-600" : "text-red-600"}>
                {ordersChange.value}% from last month
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-gray-600">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-gray-900">{analytics?.customers?.total || 0}</div>
            <p className="text-xs text-gray-500 mt-0.5">
              {analytics?.customers?.newThisMonth || 0} new this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-gray-600">Today's Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-gray-900">
              {formatCurrency(analytics?.revenue?.today || 0)}
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              {analytics?.orders?.today || 0} orders today
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Revenue Comparison</CardTitle>
            <CardDescription className="text-xs">This month vs last month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs text-gray-600">This Month</span>
                  <span className="font-bold text-sm">{formatCurrency(analytics?.revenue?.thisMonth || 0)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{ width: "100%" }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs text-gray-600">Last Month</span>
                  <span className="font-bold text-sm">{formatCurrency(analytics?.revenue?.lastMonth || 0)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gray-400 h-2 rounded-full"
                    style={{ width: "89.6%" }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Orders Comparison</CardTitle>
            <CardDescription className="text-xs">This month vs last month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs text-gray-600">This Month</span>
                  <span className="font-bold text-sm">{analytics?.orders?.thisMonth || 0} orders</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: "100%" }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs text-gray-600">Last Month</span>
                  <span className="font-bold text-sm">{analytics?.orders?.lastMonth || 0} orders</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gray-400 h-2 rounded-full"
                    style={{ width: "91%" }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Products */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Top Selling Products</CardTitle>
          <CardDescription className="text-xs">Best performing products this month</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {(analytics?.topProducts || []).map((product: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-red-100 text-red-600 font-bold text-xs">
                      {index + 1}
                    </span>
                    <h3 className="font-semibold text-sm text-gray-900">{product.name}</h3>
                  </div>
                  <div className="ml-8 text-xs text-gray-600">
                    {product.sales} sales • {formatCurrency(product.revenue)} revenue
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm text-gray-900">{formatCurrency(product.revenue)}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

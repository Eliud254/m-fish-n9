"use client"

import { useState } from "react"
import { 
  BarChart3, 
  LineChart, 
  PieChart, 
  Download, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight, 
  TrendingUp, 
  DollarSign, 
  Users, 
  ShoppingBag, 
  RefreshCw
} from "lucide-react"
import Image from "next/image"

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState("This Month")
  
  // Analytics stats
  const stats = [
    {
      title: "Total Revenue",
      value: "KSh 124,563.00",
      change: "+12.5%",
      isPositive: true,
      icon: <DollarSign className="h-5 w-5 text-white" />,
      iconBg: "bg-green-500",
    },
    {
      title: "Total Orders",
      value: "1,245",
      change: "+8.2%",
      isPositive: true,
      icon: <ShoppingBag className="h-5 w-5 text-white" />,
      iconBg: "bg-blue-500",
    },
    {
      title: "New Customers",
      value: "356",
      change: "+4.3%",
      isPositive: true,
      icon: <Users className="h-5 w-5 text-white" />,
      iconBg: "bg-purple-500",
    },
    {
      title: "Conversion Rate",
      value: "3.6%",
      change: "-0.8%",
      isPositive: false,
      icon: <TrendingUp className="h-5 w-5 text-white" />,
      iconBg: "bg-red-500",
    },
  ]
  
  // Top products data
  const topProducts = [
    {
      id: 1,
      name: "Classic Fried Tilapia",
      image: "/fried-tilapia.jpg",
      sold: 256,
      revenue: "KSh 217,600.00",
      percentage: 32,
    },
    {
      id: 2,
      name: "Tilapia Fillet Strips",
      image: "/mfish-box-3.jpg",
      sold: 187,
      revenue: "KSh 140,250.00",
      percentage: 24,
    },
    {
      id: 3,
      name: "Family Feast",
      image: "/mfish-box-2.jpg",
      sold: 143,
      revenue: "KSh 357,500.00",
      percentage: 18,
    },
    {
      id: 4,
      name: "Fish Burger",
      image: "/mfish-box-1.jpg",
      sold: 112,
      revenue: "KSh 50,400.00",
      percentage: 14,
    },
    {
      id: 5,
      name: "Fish & Chips",
      image: "/mfish-box-4.jpg",
      sold: 95,
      revenue: "KSh 52,250.00",
      percentage: 12,
    },
  ]
  
  // Customer demographics data
  const customerDemographics = [
    { name: "18-24", value: 15 },
    { name: "25-34", value: 32 },
    { name: "35-44", value: 28 },
    { name: "45-54", value: 18 },
    { name: "55+", value: 7 },
  ]
  
  // Order status data
  const orderStatus = [
    { name: "Completed", value: 68, color: "bg-green-500" },
    { name: "Processing", value: 17, color: "bg-yellow-500" },
    { name: "Pending", value: 10, color: "bg-blue-500" },
    { name: "Cancelled", value: 5, color: "bg-red-500" },
  ]
  
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="mt-1 text-sm text-gray-500">Track your business performance and customer insights.</p>
        </div>
        <div className="mt-4 md:mt-0 flex items-center space-x-3">
          <div className="relative">
            <select 
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 appearance-none pr-8"
            >
              <option>Today</option>
              <option>Yesterday</option>
              <option>Last 7 Days</option>
              <option>This Month</option>
              <option>Last Month</option>
              <option>Last 3 Months</option>
              <option>This Year</option>
            </select>
            <Calendar className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
          </div>
          <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 flex items-center">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
          <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 flex items-center">
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
        </div>
      </div>
      
      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className={`${stat.iconBg} p-3 rounded-lg`}>
                  {stat.icon}
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
              <div className={`flex items-center ${stat.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {stat.isPositive ? <ArrowUpRight className="h-4 w-4 mr-1" /> : <ArrowDownRight className="h-4 w-4 mr-1" />}
                <span className="text-sm font-medium">{stat.change}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Revenue chart */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Revenue Overview</h2>
            <p className="text-sm text-gray-500 mt-1">Monthly revenue performance</p>
          </div>
          <div className="flex items-center space-x-2">
            <button className="px-3 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
              Weekly
            </button>
            <button className="px-3 py-1 text-xs font-medium text-white bg-red-600 rounded-md hover:bg-red-700">
              Monthly
            </button>
            <button className="px-3 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
              Yearly
            </button>
          </div>
        </div>
        <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg">
          <div className="flex flex-col items-center">
            <LineChart className="h-12 w-12 text-gray-400" />
            <p className="text-gray-500 text-sm mt-2">Revenue chart would be displayed here</p>
            <p className="text-xs text-gray-400 mt-1">Using a chart library like Chart.js or Recharts</p>
          </div>
        </div>
      </div>
      
      {/* Top products and order status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top products */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Top Selling Products</h2>
              <p className="text-sm text-gray-500 mt-1">Products with highest sales volume</p>
            </div>
            <BarChart3 className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            {topProducts.map((product) => (
              <div key={product.id} className="flex items-center">
                <div className="relative h-10 w-10 rounded-lg overflow-hidden flex-shrink-0">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="ml-3 flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">{product.name}</p>
                    <p className="text-sm font-semibold text-gray-900">{product.revenue}</p>
                  </div>
                  <div className="mt-2">
                    <div className="bg-gray-200 h-1.5 rounded-full w-full">
                      <div 
                        className="bg-red-500 h-1.5 rounded-full" 
                        style={{ width: `${product.percentage}%` }}
                      ></div>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-gray-500">{product.sold} sold</p>
                      <p className="text-xs font-medium text-gray-700">{product.percentage}%</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Order status */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Order Status</h2>
              <p className="text-sm text-gray-500 mt-1">Distribution of orders by status</p>
            </div>
            <PieChart className="h-5 w-5 text-gray-400" />
          </div>
          <div className="flex items-center justify-center mb-6">
            <div className="h-48 w-48 relative">
              <div className="h-48 w-48 rounded-full border-8 border-gray-100 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-3xl font-bold text-gray-900">1,245</p>
                  <p className="text-sm text-gray-500">Total Orders</p>
                </div>
              </div>
              {/* This would be a real chart in production */}
            </div>
          </div>
          <div className="space-y-3">
            {orderStatus.map((status, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`h-3 w-3 rounded-full ${status.color}`}></div>
                  <span className="ml-2 text-sm text-gray-700">{status.name}</span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-sm font-medium text-gray-900">{status.value}%</span>
                  <span className="text-sm text-gray-500">{Math.round(1245 * status.value / 100)} orders</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Customer demographics */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Customer Demographics</h2>
            <p className="text-sm text-gray-500 mt-1">Age distribution of customers</p>
          </div>
          <BarChart3 className="h-5 w-5 text-gray-400" />
        </div>
        <div className="h-64 flex items-center justify-center">
          <div className="w-full flex items-end justify-around h-48 px-4">
            {customerDemographics.map((item, index) => (
              <div key={index} className="flex flex-col items-center">
                <div 
                  className="bg-gradient-to-t from-red-500 to-red-400 rounded-t-md w-12"
                  style={{ height: `${item.value * 2}px` }}
                ></div>
                <p className="mt-2 text-xs font-medium text-gray-700">{item.name}</p>
                <p className="text-xs text-gray-500">{item.value}%</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
} 
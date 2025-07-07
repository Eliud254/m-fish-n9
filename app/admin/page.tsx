"use client"

import { useState } from "react"
import { 
  ArrowUp, 
  ArrowDown, 
  DollarSign, 
  ShoppingBag, 
  Users, 
  TrendingUp,
  BarChart2,
  ArrowRight,
  MoreHorizontal,
  Star,
  Clock,
  Calendar,
  Truck,
  CheckCircle2,
  X
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"

// Sample data for the dashboard
const statsData = [
  {
    title: "Total Revenue",
    value: "KSh 124,563",
    change: "+12.5%",
    isPositive: true,
    icon: DollarSign,
    color: "bg-blue-500",
  },
  {
    title: "Orders",
    value: "1,245",
    change: "+8.2%",
    isPositive: true,
    icon: ShoppingBag,
    color: "bg-green-500",
  },
  {
    title: "Customers",
    value: "3,456",
    change: "+5.3%",
    isPositive: true,
    icon: Users,
    color: "bg-purple-500",
  },
  {
    title: "Conversion Rate",
    value: "3.2%",
    change: "-0.5%",
    isPositive: false,
    icon: TrendingUp,
    color: "bg-red-500",
  },
]

const topSellingProducts = [
  {
    id: 1,
    name: "Tilapia Fillet",
    image: "/fried-tilapia.jpg",
    price: "KSh 850",
    sold: 124,
    stock: 45,
    rating: 4.8,
  },
  {
    id: 2,
    name: "Family Fish Box",
    image: "/mfish-box-1.jpg",
    price: "KSh 2,500",
    sold: 98,
    stock: 32,
    rating: 4.7,
  },
  {
    id: 3,
    name: "Fish Fingers",
    image: "/mfish-box-2.jpg",
    price: "KSh 650",
    sold: 87,
    stock: 56,
    rating: 4.5,
  },
  {
    id: 4,
    name: "Tilapia Whole",
    image: "/mfish-box-3.jpg",
    price: "KSh 1,200",
    sold: 76,
    stock: 28,
    rating: 4.6,
  },
]

const recentOrders = [
  {
    id: "ORD-12345",
    customer: {
      name: "Jane Cooper",
      email: "jane.cooper@example.com",
      avatar: "/placeholder-user.jpg",
    },
    date: "Today, 10:30 AM",
    amount: "KSh 2,500",
    status: "Delivered",
    statusColor: "bg-green-100 text-green-800",
  },
  {
    id: "ORD-12344",
    customer: {
      name: "Wade Warren",
      email: "wade.warren@example.com",
      avatar: "/placeholder-user.jpg",
    },
    date: "Today, 09:15 AM",
    amount: "KSh 1,850",
    status: "Processing",
    statusColor: "bg-blue-100 text-blue-800",
  },
  {
    id: "ORD-12343",
    customer: {
      name: "Esther Howard",
      email: "esther.howard@example.com",
      avatar: "/placeholder-user.jpg",
    },
    date: "Yesterday, 16:45 PM",
    amount: "KSh 3,200",
    status: "Delivered",
    statusColor: "bg-green-100 text-green-800",
  },
  {
    id: "ORD-12342",
    customer: {
      name: "Cameron Williamson",
      email: "cameron.williamson@example.com",
      avatar: "/placeholder-user.jpg",
    },
    date: "Yesterday, 14:30 PM",
    amount: "KSh 1,200",
    status: "Delivered",
    statusColor: "bg-green-100 text-green-800",
  },
  {
    id: "ORD-12341",
    customer: {
      name: "Brooklyn Simmons",
      email: "brooklyn.simmons@example.com",
      avatar: "/placeholder-user.jpg",
    },
    date: "Yesterday, 11:20 AM",
    amount: "KSh 4,500",
    status: "Cancelled",
    statusColor: "bg-red-100 text-red-800",
  },
]

const orderStatusData = [
  { status: "Delivered", count: 845, color: "bg-green-500" },
  { status: "Processing", count: 235, color: "bg-blue-500" },
  { status: "Cancelled", count: 52, color: "bg-red-500" },
  { status: "Pending", count: 113, color: "bg-yellow-500" },
]

export default function DashboardPage() {
  const [dateRange, setDateRange] = useState<"today" | "week" | "month" | "year">("month")
  
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">Welcome back, John Doe</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-2">
          <button 
            onClick={() => setDateRange("today")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md ${
              dateRange === "today" 
                ? "bg-red-600 text-white" 
                : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
            } transition-colors duration-200`}
          >
            Today
          </button>
          <button 
            onClick={() => setDateRange("week")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md ${
              dateRange === "week" 
                ? "bg-red-600 text-white" 
                : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
            } transition-colors duration-200`}
          >
            This Week
          </button>
          <button 
            onClick={() => setDateRange("month")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md ${
              dateRange === "month" 
                ? "bg-red-600 text-white" 
                : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
            } transition-colors duration-200`}
          >
            This Month
          </button>
          <button 
            onClick={() => setDateRange("year")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md ${
              dateRange === "year" 
                ? "bg-red-600 text-white" 
                : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
            } transition-colors duration-200`}
          >
            This Year
          </button>
        </div>
      </div>
      
      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                <div className={`flex items-center mt-1 ${stat.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  {stat.isPositive ? (
                    <ArrowUp className="h-3 w-3 mr-1" />
                  ) : (
                    <ArrowDown className="h-3 w-3 mr-1" />
                  )}
                  <span className="text-xs font-medium">{stat.change} from last period</span>
                </div>
              </div>
              <div className={`${stat.color} p-3 rounded-full`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900">Revenue Overview</h3>
              <p className="text-sm text-gray-500 mt-1">Monthly revenue statistics</p>
            </div>
            <button className="text-gray-400 hover:text-gray-600">
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>
          <div className="h-64 flex items-end justify-between px-2">
            {/* Simplified chart bars */}
            <div className="w-1/12 h-20 bg-red-100 rounded-t-md"></div>
            <div className="w-1/12 h-32 bg-red-200 rounded-t-md"></div>
            <div className="w-1/12 h-24 bg-red-300 rounded-t-md"></div>
            <div className="w-1/12 h-40 bg-red-400 rounded-t-md"></div>
            <div className="w-1/12 h-28 bg-red-500 rounded-t-md"></div>
            <div className="w-1/12 h-48 bg-red-600 rounded-t-md"></div>
            <div className="w-1/12 h-36 bg-red-500 rounded-t-md"></div>
            <div className="w-1/12 h-52 bg-red-400 rounded-t-md"></div>
            <div className="w-1/12 h-40 bg-red-300 rounded-t-md"></div>
            <div className="w-1/12 h-32 bg-red-200 rounded-t-md"></div>
            <div className="w-1/12 h-44 bg-red-100 rounded-t-md"></div>
            <div className="w-1/12 h-56 bg-red-600 rounded-t-md"></div>
          </div>
          <div className="flex justify-between mt-2 px-2 text-xs text-gray-500">
            <span>Jan</span>
            <span>Feb</span>
            <span>Mar</span>
            <span>Apr</span>
            <span>May</span>
            <span>Jun</span>
            <span>Jul</span>
            <span>Aug</span>
            <span>Sep</span>
            <span>Oct</span>
            <span>Nov</span>
            <span>Dec</span>
          </div>
        </div>
        
        {/* Order Status Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900">Order Status</h3>
              <p className="text-sm text-gray-500 mt-1">Current order statistics</p>
            </div>
            <button className="text-gray-400 hover:text-gray-600">
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>
          
          {/* Simplified donut chart */}
          <div className="flex justify-center mb-6">
            <div className="relative h-48 w-48">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-3xl font-bold text-gray-900">1,245</p>
                  <p className="text-sm text-gray-500">Total Orders</p>
                </div>
              </div>
              <svg viewBox="0 0 36 36" className="h-full w-full">
                <circle cx="18" cy="18" r="16" fill="none" className="stroke-current text-green-500" strokeWidth="3" strokeDasharray="75 100" transform="rotate(-90 18 18)"></circle>
                <circle cx="18" cy="18" r="16" fill="none" className="stroke-current text-blue-500" strokeWidth="3" strokeDasharray="19 100" strokeDashoffset="-75" transform="rotate(-90 18 18)"></circle>
                <circle cx="18" cy="18" r="16" fill="none" className="stroke-current text-red-500" strokeWidth="3" strokeDasharray="4 100" strokeDashoffset="-94" transform="rotate(-90 18 18)"></circle>
                <circle cx="18" cy="18" r="16" fill="none" className="stroke-current text-yellow-500" strokeWidth="3" strokeDasharray="9 100" strokeDashoffset="-98" transform="rotate(-90 18 18)"></circle>
              </svg>
            </div>
          </div>
          
          {/* Legend */}
          <div className="space-y-2">
            {orderStatusData.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`h-3 w-3 rounded-full ${item.color} mr-2`}></div>
                  <span className="text-sm text-gray-700">{item.status}</span>
                </div>
                <span className="text-sm font-medium text-gray-900">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Products and Orders section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Selling Products */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Top Selling Products</h3>
              <Link 
                href="/admin/products" 
                className="text-sm text-red-600 hover:text-red-800 font-medium flex items-center"
              >
                View All
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Product
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sold
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stock
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rating
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {topSellingProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-md overflow-hidden bg-gray-100 flex-shrink-0">
                          <Image
                            src={product.image}
                            alt={product.name}
                            width={40}
                            height={40}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900">{product.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.price}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.sold}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.stock}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                        <span className="ml-1 text-sm text-gray-900">{product.rating}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
        {/* Recent Orders */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Recent Orders</h3>
              <Link 
                href="/admin/orders" 
                className="text-sm text-red-600 hover:text-red-800 font-medium flex items-center"
              >
                View All
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {order.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                          <Image
                            src={order.customer.avatar}
                            alt={order.customer.name}
                            width={32}
                            height={32}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900">{order.customer.name}</p>
                          <p className="text-xs text-gray-500">{order.customer.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-500">
                        <Clock className="h-4 w-4 mr-1.5 text-gray-400" />
                        {order.date}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {order.amount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${order.statusColor}`}>
                        {order.status === "Delivered" && <CheckCircle2 className="h-3 w-3 mr-1" />}
                        {order.status === "Processing" && <Truck className="h-3 w-3 mr-1" />}
                        {order.status === "Cancelled" && <X className="h-3 w-3 mr-1" />}
                        {order.status === "Pending" && <Clock className="h-3 w-3 mr-1" />}
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-sm p-6 text-white">
          <h3 className="text-lg font-medium mb-2">Today's Schedule</h3>
          <p className="text-sm opacity-90 mb-4">You have 3 events scheduled for today</p>
          <Link 
            href="/admin/calendar" 
            className="inline-flex items-center px-4 py-2 bg-white text-red-600 rounded-md text-sm font-medium hover:bg-red-50 transition-colors duration-200"
          >
            <Calendar className="h-4 w-4 mr-2" />
            View Calendar
          </Link>
        </div>
        
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-sm p-6 text-white">
          <h3 className="text-lg font-medium mb-2">New Messages</h3>
          <p className="text-sm opacity-90 mb-4">You have 5 unread messages</p>
          <Link 
            href="/admin/messages" 
            className="inline-flex items-center px-4 py-2 bg-white text-blue-600 rounded-md text-sm font-medium hover:bg-blue-50 transition-colors duration-200"
          >
            View Messages
          </Link>
        </div>
        
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-sm p-6 text-white">
          <h3 className="text-lg font-medium mb-2">Inventory Alert</h3>
          <p className="text-sm opacity-90 mb-4">3 products are running low on stock</p>
          <Link 
            href="/admin/products" 
            className="inline-flex items-center px-4 py-2 bg-white text-green-600 rounded-md text-sm font-medium hover:bg-green-50 transition-colors duration-200"
          >
            Check Inventory
          </Link>
        </div>
      </div>
    </div>
  )
} 
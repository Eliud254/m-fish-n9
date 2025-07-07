"use client"

import { useState } from "react"
import { 
  Search, 
  Filter, 
  Download, 
  ArrowUpDown, 
  Check, 
  X, 
  MoreHorizontal, 
  CreditCard, 
  Wallet, 
  DollarSign, 
  Calendar
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"

// Sample payment data
const paymentData = [
  {
    id: "PAY-12345",
    customer: {
      name: "Jane Cooper",
      email: "jane.cooper@example.com",
      avatar: "/placeholder-user.jpg",
    },
    date: "Aug 15, 2023",
    amount: "KSh 2,500",
    method: "M-Pesa",
    methodIcon: <Wallet className="h-4 w-4 text-green-600" />,
    status: "Completed",
    statusColor: "bg-green-100 text-green-800",
    orderId: "ORD-12345",
  },
  {
    id: "PAY-12344",
    customer: {
      name: "Wade Warren",
      email: "wade.warren@example.com",
      avatar: "/placeholder-user.jpg",
    },
    date: "Aug 14, 2023",
    amount: "KSh 1,850",
    method: "Credit Card",
    methodIcon: <CreditCard className="h-4 w-4 text-blue-600" />,
    status: "Completed",
    statusColor: "bg-green-100 text-green-800",
    orderId: "ORD-12344",
  },
  {
    id: "PAY-12343",
    customer: {
      name: "Esther Howard",
      email: "esther.howard@example.com",
      avatar: "/placeholder-user.jpg",
    },
    date: "Aug 14, 2023",
    amount: "KSh 3,200",
    method: "M-Pesa",
    methodIcon: <Wallet className="h-4 w-4 text-green-600" />,
    status: "Completed",
    statusColor: "bg-green-100 text-green-800",
    orderId: "ORD-12343",
  },
  {
    id: "PAY-12342",
    customer: {
      name: "Cameron Williamson",
      email: "cameron.williamson@example.com",
      avatar: "/placeholder-user.jpg",
    },
    date: "Aug 13, 2023",
    amount: "KSh 1,200",
    method: "Cash",
    methodIcon: <DollarSign className="h-4 w-4 text-gray-600" />,
    status: "Completed",
    statusColor: "bg-green-100 text-green-800",
    orderId: "ORD-12342",
  },
  {
    id: "PAY-12341",
    customer: {
      name: "Brooklyn Simmons",
      email: "brooklyn.simmons@example.com",
      avatar: "/placeholder-user.jpg",
    },
    date: "Aug 13, 2023",
    amount: "KSh 4,500",
    method: "Credit Card",
    methodIcon: <CreditCard className="h-4 w-4 text-blue-600" />,
    status: "Failed",
    statusColor: "bg-red-100 text-red-800",
    orderId: "ORD-12341",
  },
  {
    id: "PAY-12340",
    customer: {
      name: "Leslie Alexander",
      email: "leslie.alexander@example.com",
      avatar: "/placeholder-user.jpg",
    },
    date: "Aug 12, 2023",
    amount: "KSh 3,750",
    method: "M-Pesa",
    methodIcon: <Wallet className="h-4 w-4 text-green-600" />,
    status: "Completed",
    statusColor: "bg-green-100 text-green-800",
    orderId: "ORD-12340",
  },
  {
    id: "PAY-12339",
    customer: {
      name: "Dianne Russell",
      email: "dianne.russell@example.com",
      avatar: "/placeholder-user.jpg",
    },
    date: "Aug 12, 2023",
    amount: "KSh 2,100",
    method: "Cash",
    methodIcon: <DollarSign className="h-4 w-4 text-gray-600" />,
    status: "Completed",
    statusColor: "bg-green-100 text-green-800",
    orderId: "ORD-12339",
  },
  {
    id: "PAY-12338",
    customer: {
      name: "Robert Fox",
      email: "robert.fox@example.com",
      avatar: "/placeholder-user.jpg",
    },
    date: "Aug 11, 2023",
    amount: "KSh 1,950",
    method: "M-Pesa",
    methodIcon: <Wallet className="h-4 w-4 text-green-600" />,
    status: "Pending",
    statusColor: "bg-yellow-100 text-yellow-800",
    orderId: "ORD-12338",
  },
  {
    id: "PAY-12337",
    customer: {
      name: "Theresa Webb",
      email: "theresa.webb@example.com",
      avatar: "/placeholder-user.jpg",
    },
    date: "Aug 11, 2023",
    amount: "KSh 3,400",
    method: "Credit Card",
    methodIcon: <CreditCard className="h-4 w-4 text-blue-600" />,
    status: "Refunded",
    statusColor: "bg-purple-100 text-purple-800",
    orderId: "ORD-12337",
  },
  {
    id: "PAY-12336",
    customer: {
      name: "Cody Fisher",
      email: "cody.fisher@example.com",
      avatar: "/placeholder-user.jpg",
    },
    date: "Aug 10, 2023",
    amount: "KSh 2,800",
    method: "M-Pesa",
    methodIcon: <Wallet className="h-4 w-4 text-green-600" />,
    status: "Completed",
    statusColor: "bg-green-100 text-green-800",
    orderId: "ORD-12336",
  },
]

// Payment method statistics
const paymentMethodStats = [
  { method: "M-Pesa", count: 645, percentage: 52, color: "bg-green-500" },
  { method: "Credit Card", count: 320, percentage: 26, color: "bg-blue-500" },
  { method: "Cash", count: 215, percentage: 17, color: "bg-gray-500" },
  { method: "Bank Transfer", count: 65, percentage: 5, color: "bg-purple-500" },
]

export default function PaymentsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState("All")
  const [filterMethod, setFilterMethod] = useState("All")
  
  // Filter payments based on search and filters
  const filteredPayments = paymentData.filter(payment => {
    const matchesSearch = 
      payment.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.orderId.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesStatus = filterStatus === "All" || payment.status === filterStatus
    const matchesMethod = filterMethod === "All" || payment.method === filterMethod
    
    return matchesSearch && matchesStatus && matchesMethod
  })
  
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
          <p className="mt-1 text-sm text-gray-500">Manage and track all payment transactions</p>
        </div>
        <div className="mt-4 md:mt-0">
          <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
            <Download className="h-4 w-4 mr-2" />
            Export Payments
          </button>
        </div>
      </div>
      
      {/* Payment method stats */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Payment Methods Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {paymentMethodStats.map((stat, index) => (
            <div key={index} className="flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">{stat.method}</span>
                <span className="text-sm font-medium text-gray-900">{stat.count}</span>
              </div>
              <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${stat.color}`} 
                  style={{ width: `${stat.percentage}%` }}
                ></div>
              </div>
              <span className="text-xs text-gray-500 mt-1">{stat.percentage}% of payments</span>
            </div>
          ))}
        </div>
      </div>
      
      {/* Filters and search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search payments, customers, or orders..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <select
                className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm pr-8"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
                <option value="Refunded">Refunded</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <Filter className="h-4 w-4 text-gray-400" />
              </div>
            </div>
            
            <div className="relative">
              <select
                className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm pr-8"
                value={filterMethod}
                onChange={(e) => setFilterMethod(e.target.value)}
              >
                <option value="All">All Payment Methods</option>
                <option value="M-Pesa">M-Pesa</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <Filter className="h-4 w-4 text-gray-400" />
              </div>
            </div>
            
            <div className="relative">
              <input
                type="date"
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm"
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Payments table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="flex items-center">
                    Payment ID
                    <ArrowUpDown className="h-4 w-4 ml-1" />
                  </div>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="flex items-center">
                    Date
                    <ArrowUpDown className="h-4 w-4 ml-1" />
                  </div>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="flex items-center">
                    Amount
                    <ArrowUpDown className="h-4 w-4 ml-1" />
                  </div>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Method
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Order ID
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPayments.length > 0 ? (
                filteredPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {payment.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                          <Image
                            src={payment.customer.avatar}
                            alt={payment.customer.name}
                            width={32}
                            height={32}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900">{payment.customer.name}</p>
                          <p className="text-xs text-gray-500">{payment.customer.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-500">
                        <Calendar className="h-4 w-4 mr-1.5 text-gray-400" />
                        {payment.date}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {payment.amount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm">
                        {payment.methodIcon}
                        <span className="ml-1.5">{payment.method}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${payment.statusColor}`}>
                        {payment.status === "Completed" && <Check className="h-3 w-3 mr-1" />}
                        {payment.status === "Failed" && <X className="h-3 w-3 mr-1" />}
                        {payment.status === "Pending" && <Clock className="h-3 w-3 mr-1" />}
                        {payment.status === "Refunded" && <ArrowUpDown className="h-3 w-3 mr-1" />}
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 hover:text-blue-800">
                      <Link href={`/admin/orders/${payment.orderId.split('-')[1]}`}>
                        {payment.orderId}
                      </Link>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button className="text-gray-400 hover:text-gray-500">
                        <MoreHorizontal className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-sm text-gray-500">
                    No payments found matching your filters
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">1</span> to <span className="font-medium">10</span> of{" "}
                <span className="font-medium">{paymentData.length}</span> results
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <a
                  href="#"
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                >
                  <span className="sr-only">Previous</span>
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </a>
                <a
                  href="#"
                  aria-current="page"
                  className="z-10 bg-red-50 border-red-500 text-red-600 relative inline-flex items-center px-4 py-2 border text-sm font-medium"
                >
                  1
                </a>
                <a
                  href="#"
                  className="bg-white border-gray-300 text-gray-500 hover:bg-gray-50 relative inline-flex items-center px-4 py-2 border text-sm font-medium"
                >
                  2
                </a>
                <a
                  href="#"
                  className="bg-white border-gray-300 text-gray-500 hover:bg-gray-50 hidden md:inline-flex relative items-center px-4 py-2 border text-sm font-medium"
                >
                  3
                </a>
                <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                  ...
                </span>
                <a
                  href="#"
                  className="bg-white border-gray-300 text-gray-500 hover:bg-gray-50 relative inline-flex items-center px-4 py-2 border text-sm font-medium"
                >
                  8
                </a>
                <a
                  href="#"
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                >
                  <span className="sr-only">Next</span>
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </a>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 
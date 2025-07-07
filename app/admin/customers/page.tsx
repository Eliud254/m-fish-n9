"use client"

import { useState } from "react"
import { 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  ArrowUpDown, 
  Eye, 
  Edit, 
  Trash2, 
  Download,
  Plus,
  Mail,
  Phone,
  MapPin,
  Calendar,
  MoreHorizontal
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default function CustomersPage() {
  const [selectedCustomers, setSelectedCustomers] = useState<string[]>([])
  
  // Customers data
  const customers = [
    {
      id: "CUST-001",
      name: "Jane Cooper",
      email: "jane.cooper@example.com",
      phone: "+254 712 345 678",
      location: "Nairobi, Kenya",
      avatar: "/placeholder-user.jpg",
      orders: 12,
      spent: "KSh 45,600",
      lastOrder: "2 days ago",
      status: "Active",
      statusColor: "bg-green-100 text-green-800",
      joinDate: "Jan 12, 2023",
    },
    {
      id: "CUST-002",
      name: "Wade Warren",
      email: "wade.warren@example.com",
      phone: "+254 723 456 789",
      location: "Mombasa, Kenya",
      avatar: "/placeholder-user.jpg",
      orders: 8,
      spent: "KSh 32,400",
      lastOrder: "1 week ago",
      status: "Active",
      statusColor: "bg-green-100 text-green-800",
      joinDate: "Feb 3, 2023",
    },
    {
      id: "CUST-003",
      name: "Esther Howard",
      email: "esther.howard@example.com",
      phone: "+254 734 567 890",
      location: "Nairobi, Kenya",
      avatar: "/placeholder-user.jpg",
      orders: 5,
      spent: "KSh 18,500",
      lastOrder: "2 weeks ago",
      status: "Active",
      statusColor: "bg-green-100 text-green-800",
      joinDate: "Mar 15, 2023",
    },
    {
      id: "CUST-004",
      name: "Cameron Williamson",
      email: "cameron.williamson@example.com",
      phone: "+254 745 678 901",
      location: "Kisumu, Kenya",
      avatar: "/placeholder-user.jpg",
      orders: 3,
      spent: "KSh 9,200",
      lastOrder: "1 month ago",
      status: "Inactive",
      statusColor: "bg-gray-100 text-gray-800",
      joinDate: "Apr 22, 2023",
    },
    {
      id: "CUST-005",
      name: "Brooklyn Simmons",
      email: "brooklyn.simmons@example.com",
      phone: "+254 756 789 012",
      location: "Nairobi, Kenya",
      avatar: "/placeholder-user.jpg",
      orders: 15,
      spent: "KSh 67,800",
      lastOrder: "3 days ago",
      status: "Active",
      statusColor: "bg-green-100 text-green-800",
      joinDate: "Dec 5, 2022",
    },
    {
      id: "CUST-006",
      name: "Leslie Alexander",
      email: "leslie.alexander@example.com",
      phone: "+254 767 890 123",
      location: "Nakuru, Kenya",
      avatar: "/placeholder-user.jpg",
      orders: 7,
      spent: "KSh 28,900",
      lastOrder: "5 days ago",
      status: "Active",
      statusColor: "bg-green-100 text-green-800",
      joinDate: "May 18, 2023",
    },
  ]
  
  // Customer statistics
  const customerStats = [
    {
      title: "Total Customers",
      value: "1,245",
      change: "+12.5%",
      isPositive: true,
    },
    {
      title: "Active Customers",
      value: "1,180",
      change: "+8.2%",
      isPositive: true,
    },
    {
      title: "New This Month",
      value: "64",
      change: "+4.3%",
      isPositive: true,
    },
    {
      title: "Retention Rate",
      value: "94.8%",
      change: "+1.2%",
      isPositive: true,
    },
  ]
  
  // Handle select all checkbox
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedCustomers(customers.map(customer => customer.id))
    } else {
      setSelectedCustomers([])
    }
  }
  
  // Handle individual customer selection
  const handleSelectCustomer = (id: string) => {
    if (selectedCustomers.includes(id)) {
      setSelectedCustomers(selectedCustomers.filter(customerId => customerId !== id))
    } else {
      setSelectedCustomers([...selectedCustomers, id])
    }
  }
  
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your customer database and view customer details.</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 flex items-center transition-colors duration-200">
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
          <button className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md shadow-sm hover:bg-red-700 flex items-center transition-colors duration-200">
            <Plus className="h-4 w-4 mr-2" />
            Add Customer
          </button>
        </div>
      </div>
      
      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {customerStats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div className={`flex items-center ${stat.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                <span className="text-sm font-medium">{stat.change}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Filters and search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex-1 flex items-center max-w-md">
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search customers..."
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
              />
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <button className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 flex items-center transition-colors duration-200">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </button>
            
            <select className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200">
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            
            <select className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200">
              <option value="">All Locations</option>
              <option value="nairobi">Nairobi</option>
              <option value="mombasa">Mombasa</option>
              <option value="kisumu">Kisumu</option>
              <option value="nakuru">Nakuru</option>
            </select>
          </div>
        </div>
        
        {selectedCustomers.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-700">
              <span className="font-medium">{selectedCustomers.length}</span> customers selected
            </p>
            <div className="flex items-center space-x-2">
              <button className="px-3 py-1 text-xs font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors duration-200">
                Delete Selected
              </button>
              <button className="px-3 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors duration-200">
                Export Selected
              </button>
            </div>
          </div>
        )}
      </div>
      
      {/* Customers table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded transition-colors duration-200"
                      onChange={handleSelectAll}
                      checked={selectedCustomers.length === customers.length && customers.length > 0}
                    />
                  </div>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="flex items-center">
                    Contact
                    <ArrowUpDown className="h-4 w-4 ml-1" />
                  </div>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="flex items-center">
                    Location
                    <ArrowUpDown className="h-4 w-4 ml-1" />
                  </div>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="flex items-center">
                    Orders
                    <ArrowUpDown className="h-4 w-4 ml-1" />
                  </div>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="flex items-center">
                    Spent
                    <ArrowUpDown className="h-4 w-4 ml-1" />
                  </div>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {customers.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded transition-colors duration-200"
                        checked={selectedCustomers.includes(customer.id)}
                        onChange={() => handleSelectCustomer(customer.id)}
                      />
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 rounded-full overflow-hidden bg-gray-100">
                        <Image
                          src={customer.avatar}
                          alt={customer.name}
                          width={40}
                          height={40}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">{customer.name}</p>
                        <div className="flex items-center mt-1">
                          <Calendar className="h-3 w-3 text-gray-400" />
                          <p className="text-xs text-gray-500 ml-1">Joined {customer.joinDate}</p>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 flex items-center">
                      <Mail className="h-4 w-4 text-gray-400 mr-1.5" />
                      {customer.email}
                    </div>
                    <div className="text-sm text-gray-500 flex items-center mt-1">
                      <Phone className="h-4 w-4 text-gray-400 mr-1.5" />
                      {customer.phone}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-500">
                      <MapPin className="h-4 w-4 text-gray-400 mr-1.5" />
                      {customer.location}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{customer.orders}</div>
                    <div className="text-xs text-gray-500">Last order {customer.lastOrder}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {customer.spent}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${customer.statusColor}`}>
                      {customer.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <Link 
                        href={`/admin/customers/${customer.id}`}
                        className="p-1 text-gray-500 hover:text-gray-700 rounded-md hover:bg-gray-100 transition-colors duration-150"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <button className="p-1 text-gray-500 hover:text-gray-700 rounded-md hover:bg-gray-100 transition-colors duration-150">
                        <Edit className="h-4 w-4" />
                      </button>
                      <div className="relative">
                        <button className="p-1 text-gray-500 hover:text-gray-700 rounded-md hover:bg-gray-100 transition-colors duration-150">
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">1</span> to <span className="font-medium">6</span> of{" "}
                <span className="font-medium">24</span> customers
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 transition-colors duration-150">
                  <span className="sr-only">Previous</span>
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-red-50 text-sm font-medium text-red-600 hover:bg-red-100 transition-colors duration-150">
                  1
                </button>
                <button className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors duration-150">
                  2
                </button>
                <button className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors duration-150">
                  3
                </button>
                <button className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 transition-colors duration-150">
                  <span className="sr-only">Next</span>
                  <ChevronRight className="h-5 w-5" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 
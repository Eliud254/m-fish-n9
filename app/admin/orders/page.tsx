"use client"

import { useState } from "react"
import { 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  ArrowUpDown, 
  Eye, 
  Download, 
  Clock,
  CheckCircle2,
  Truck,
  X,
  AlertTriangle,
  Calendar,
  User,
  MapPin,
  Phone,
  Mail
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default function OrdersPage() {
  const [selectedOrders, setSelectedOrders] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [dateFilter, setDateFilter] = useState("all")
  const [sortBy, setSortBy] = useState<{field: string, direction: "asc" | "desc"}>({
    field: "date",
    direction: "desc"
  })
  
  // Sample orders data
  const orders = [
    {
      id: "ORD-12345",
      customer: {
        name: "Jane Cooper",
        email: "jane.cooper@example.com",
        phone: "+254 712 345 678",
        avatar: "/placeholder-user.jpg",
        address: "123 Main St, Nairobi, Kenya"
      },
      date: "2023-10-15T10:30:00",
      formattedDate: "Today, 10:30 AM",
      amount: "KSh 2,500",
      items: 3,
      status: "Delivered",
      statusColor: "bg-green-100 text-green-800",
      paymentStatus: "Paid",
      paymentMethod: "M-Pesa",
    },
    {
      id: "ORD-12344",
      customer: {
        name: "Wade Warren",
        email: "wade.warren@example.com",
        phone: "+254 723 456 789",
        avatar: "/placeholder-user.jpg",
        address: "456 Park Ave, Nairobi, Kenya"
      },
      date: "2023-10-15T09:15:00",
      formattedDate: "Today, 09:15 AM",
      amount: "KSh 1,850",
      items: 2,
      status: "Processing",
      statusColor: "bg-blue-100 text-blue-800",
      paymentStatus: "Paid",
      paymentMethod: "Credit Card",
    },
    {
      id: "ORD-12343",
      customer: {
        name: "Esther Howard",
        email: "esther.howard@example.com",
        phone: "+254 734 567 890",
        avatar: "/placeholder-user.jpg",
        address: "789 River Rd, Nairobi, Kenya"
      },
      date: "2023-10-14T16:45:00",
      formattedDate: "Yesterday, 16:45 PM",
      amount: "KSh 3,200",
      items: 4,
      status: "Delivered",
      statusColor: "bg-green-100 text-green-800",
      paymentStatus: "Paid",
      paymentMethod: "M-Pesa",
    },
    {
      id: "ORD-12342",
      customer: {
        name: "Cameron Williamson",
        email: "cameron.williamson@example.com",
        phone: "+254 745 678 901",
        avatar: "/placeholder-user.jpg",
        address: "321 Lake View, Kisumu, Kenya"
      },
      date: "2023-10-14T14:30:00",
      formattedDate: "Yesterday, 14:30 PM",
      amount: "KSh 1,200",
      items: 1,
      status: "Delivered",
      statusColor: "bg-green-100 text-green-800",
      paymentStatus: "Paid",
      paymentMethod: "Cash on Delivery",
    },
    {
      id: "ORD-12341",
      customer: {
        name: "Brooklyn Simmons",
        email: "brooklyn.simmons@example.com",
        phone: "+254 756 789 012",
        avatar: "/placeholder-user.jpg",
        address: "654 Beach Rd, Mombasa, Kenya"
      },
      date: "2023-10-14T11:20:00",
      formattedDate: "Yesterday, 11:20 AM",
      amount: "KSh 4,500",
      items: 5,
      status: "Cancelled",
      statusColor: "bg-red-100 text-red-800",
      paymentStatus: "Refunded",
      paymentMethod: "M-Pesa",
    },
    {
      id: "ORD-12340",
      customer: {
        name: "Leslie Alexander",
        email: "leslie.alexander@example.com",
        phone: "+254 767 890 123",
        avatar: "/placeholder-user.jpg",
        address: "987 Hill Rd, Nakuru, Kenya"
      },
      date: "2023-10-13T15:45:00",
      formattedDate: "Oct 13, 15:45 PM",
      amount: "KSh 2,800",
      items: 3,
      status: "Delivered",
      statusColor: "bg-green-100 text-green-800",
      paymentStatus: "Paid",
      paymentMethod: "M-Pesa",
    },
    {
      id: "ORD-12339",
      customer: {
        name: "Dianne Russell",
        email: "dianne.russell@example.com",
        phone: "+254 778 901 234",
        avatar: "/placeholder-user.jpg",
        address: "456 Valley Rd, Nairobi, Kenya"
      },
      date: "2023-10-13T10:30:00",
      formattedDate: "Oct 13, 10:30 AM",
      amount: "KSh 1,950",
      items: 2,
      status: "Pending",
      statusColor: "bg-yellow-100 text-yellow-800",
      paymentStatus: "Pending",
      paymentMethod: "Cash on Delivery",
    },
    {
      id: "ORD-12338",
      customer: {
        name: "Jenny Wilson",
        email: "jenny.wilson@example.com",
        phone: "+254 789 012 345",
        avatar: "/placeholder-user.jpg",
        address: "123 Forest Rd, Nairobi, Kenya"
      },
      date: "2023-10-12T14:20:00",
      formattedDate: "Oct 12, 14:20 PM",
      amount: "KSh 3,600",
      items: 4,
      status: "Processing",
      statusColor: "bg-blue-100 text-blue-800",
      paymentStatus: "Paid",
      paymentMethod: "Credit Card",
    },
  ]
  
  // Status options
  const statusOptions = [
    { name: "All", value: "all" },
    { name: "Delivered", value: "Delivered" },
    { name: "Processing", value: "Processing" },
    { name: "Pending", value: "Pending" },
    { name: "Cancelled", value: "Cancelled" },
  ]
  
  // Date filter options
  const dateOptions = [
    { name: "All Time", value: "all" },
    { name: "Today", value: "today" },
    { name: "Yesterday", value: "yesterday" },
    { name: "This Week", value: "week" },
    { name: "This Month", value: "month" },
  ]
  
  // Filter orders based on search, status, and date
  const filteredOrders = orders.filter(order => {
    // Search filter
    const matchesSearch = searchQuery === "" || 
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Status filter
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    
    // Date filter
    let matchesDate = true;
    const orderDate = new Date(order.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (dateFilter === "today") {
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      matchesDate = orderDate >= today && orderDate < tomorrow;
    } else if (dateFilter === "yesterday") {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      matchesDate = orderDate >= yesterday && orderDate < today;
    } else if (dateFilter === "week") {
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      matchesDate = orderDate >= weekStart;
    } else if (dateFilter === "month") {
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      matchesDate = orderDate >= monthStart;
    }
    
    return matchesSearch && matchesStatus && matchesDate;
  });
  
  // Sort orders
  const sortedOrders = [...filteredOrders].sort((a, b) => {
    if (sortBy.field === "date") {
      return sortBy.direction === "asc" 
        ? new Date(a.date).getTime() - new Date(b.date).getTime() 
        : new Date(b.date).getTime() - new Date(a.date).getTime();
    } else if (sortBy.field === "id") {
      return sortBy.direction === "asc" 
        ? a.id.localeCompare(b.id) 
        : b.id.localeCompare(a.id);
    } else if (sortBy.field === "customer") {
      return sortBy.direction === "asc" 
        ? a.customer.name.localeCompare(b.customer.name) 
        : b.customer.name.localeCompare(a.customer.name);
    } else if (sortBy.field === "amount") {
      const aAmount = parseInt(a.amount.replace(/[^0-9]/g, ""));
      const bAmount = parseInt(b.amount.replace(/[^0-9]/g, ""));
      return sortBy.direction === "asc" ? aAmount - bAmount : bAmount - aAmount;
    } else {
      return 0;
    }
  });
  
  // Handle sort click
  const handleSort = (field: string) => {
    if (sortBy.field === field) {
      setSortBy({
        field,
        direction: sortBy.direction === "asc" ? "desc" : "asc"
      });
    } else {
      setSortBy({
        field,
        direction: "asc"
      });
    }
  };
  
  // Handle select all checkbox
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedOrders(sortedOrders.map(order => order.id));
    } else {
      setSelectedOrders([]);
    }
  };
  
  // Handle individual order selection
  const handleSelectOrder = (id: string) => {
    if (selectedOrders.includes(id)) {
      setSelectedOrders(selectedOrders.filter(orderId => orderId !== id));
    } else {
      setSelectedOrders([...selectedOrders, id]);
    }
  };
  
  // Get order status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Delivered":
        return <CheckCircle2 className="h-4 w-4 mr-1.5 text-green-600" />;
      case "Processing":
        return <Truck className="h-4 w-4 mr-1.5 text-blue-600" />;
      case "Pending":
        return <Clock className="h-4 w-4 mr-1.5 text-yellow-600" />;
      case "Cancelled":
        return <X className="h-4 w-4 mr-1.5 text-red-600" />;
      default:
        return <AlertTriangle className="h-4 w-4 mr-1.5 text-gray-600" />;
    }
  };
  
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="mt-1 text-sm text-gray-500">Manage and track customer orders.</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 flex items-center transition-colors duration-200">
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
        </div>
      </div>
      
      {/* Order statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{orders.length}</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100">
              <Clock className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Delivered</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{orders.filter(o => o.status === "Delivered").length}</p>
            </div>
            <div className="p-3 rounded-full bg-green-100">
              <CheckCircle2 className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Processing</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{orders.filter(o => o.status === "Processing").length}</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100">
              <Truck className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Cancelled</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{orders.filter(o => o.status === "Cancelled").length}</p>
            </div>
            <div className="p-3 rounded-full bg-red-100">
              <X className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>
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
                placeholder="Search orders..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
              />
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.name}
                </option>
              ))}
            </select>
            
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
            >
              {dateOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.name}
                </option>
              ))}
            </select>
            
            <button className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 flex items-center transition-colors duration-200">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </button>
          </div>
        </div>
        
        {selectedOrders.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-700">
              <span className="font-medium">{selectedOrders.length}</span> orders selected
            </p>
            <div className="flex items-center space-x-2">
              <button className="px-3 py-1 text-xs font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors duration-200">
                Mark as Delivered
              </button>
              <button className="px-3 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors duration-200">
                Export Selected
              </button>
            </div>
          </div>
        )}
      </div>
      
      {/* Orders table */}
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
                      checked={selectedOrders.length === sortedOrders.length && sortedOrders.length > 0}
                    />
                  </div>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort("id")}
                    className="flex items-center"
                  >
                    Order ID
                    <ArrowUpDown className="h-4 w-4 ml-1" />
                  </button>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort("customer")}
                    className="flex items-center"
                  >
                    Customer
                    <ArrowUpDown className="h-4 w-4 ml-1" />
                  </button>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort("date")}
                    className="flex items-center"
                  >
                    Date
                    <ArrowUpDown className="h-4 w-4 ml-1" />
                  </button>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort("amount")}
                    className="flex items-center"
                  >
                    Amount
                    <ArrowUpDown className="h-4 w-4 ml-1" />
                  </button>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Payment
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded transition-colors duration-200"
                        checked={selectedOrders.includes(order.id)}
                        onChange={() => handleSelectOrder(order.id)}
                      />
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {order.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 rounded-full overflow-hidden bg-gray-100">
                        <Image
                          src={order.customer.avatar}
                          alt={order.customer.name}
                          width={40}
                          height={40}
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
                      <Calendar className="h-4 w-4 mr-1.5 text-gray-400" />
                      {order.formattedDate}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {order.amount}
                    <div className="text-xs text-gray-500">{order.items} items</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${order.statusColor}`}>
                      {getStatusIcon(order.status)}
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="font-medium text-gray-900">{order.paymentStatus}</div>
                    <div className="text-xs">{order.paymentMethod}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Link 
                      href={`/admin/orders/${order.id}`}
                      className="text-red-600 hover:text-red-800 transition-colors duration-200"
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
              
              {sortedOrders.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <Clock className="h-10 w-10 text-gray-400 mb-2" />
                      <p className="text-sm font-medium text-gray-900 mb-1">No orders found</p>
                      <p className="text-sm text-gray-500">Try adjusting your search or filter criteria</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">1</span> to <span className="font-medium">{sortedOrders.length}</span> of{" "}
                <span className="font-medium">{orders.length}</span> orders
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
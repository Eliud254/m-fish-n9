"use client"

import { useState } from "react"
import { 
  Search, 
  Filter, 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  MoreHorizontal, 
  ChevronLeft, 
  ChevronRight, 
  ArrowUpDown,
  Star,
  Tag,
  Clock,
  ShoppingBag,
  Download,
  Upload
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default function ProductsPage() {
  const [selectedProducts, setSelectedProducts] = useState<number[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [stockFilter, setStockFilter] = useState("all")
  const [sortBy, setSortBy] = useState<{field: string, direction: "asc" | "desc"}>({
    field: "name",
    direction: "asc"
  })
  
  // Sample product data
  const products = [
    {
      id: 1,
      name: "Tilapia Fillet",
      image: "/fried-tilapia.jpg",
      category: "Fillet",
      price: "KSh 850",
      stock: 45,
      sales: 1240,
      rating: 4.8,
      status: "Active",
      statusColor: "bg-green-100 text-green-800",
      dateAdded: "Jan 12, 2023",
    },
    {
      id: 2,
      name: "Family Fish Box",
      image: "/mfish-box-1.jpg",
      category: "Combo",
      price: "KSh 2,500",
      stock: 32,
      sales: 980,
      rating: 4.7,
      status: "Active",
      statusColor: "bg-green-100 text-green-800",
      dateAdded: "Feb 3, 2023",
    },
    {
      id: 3,
      name: "Fish Fingers",
      image: "/mfish-box-2.jpg",
      category: "Snacks",
      price: "KSh 650",
      stock: 56,
      sales: 870,
      rating: 4.5,
      status: "Active",
      statusColor: "bg-green-100 text-green-800",
      dateAdded: "Mar 15, 2023",
    },
    {
      id: 4,
      name: "Tilapia Whole",
      image: "/mfish-box-3.jpg",
      category: "Whole Fish",
      price: "KSh 1,200",
      stock: 28,
      sales: 760,
      rating: 4.6,
      status: "Active",
      statusColor: "bg-green-100 text-green-800",
      dateAdded: "Apr 22, 2023",
    },
    {
      id: 5,
      name: "Fish Burger",
      image: "/mfish-box-4.jpg",
      category: "Ready-to-Eat",
      price: "KSh 450",
      stock: 0,
      sales: 1350,
      rating: 4.9,
      status: "Out of Stock",
      statusColor: "bg-red-100 text-red-800",
      dateAdded: "May 18, 2023",
    },
    {
      id: 6,
      name: "Fish Samosa",
      image: "/mfish-box-1.jpg",
      category: "Snacks",
      price: "KSh 350",
      stock: 78,
      sales: 920,
      rating: 4.3,
      status: "Active",
      statusColor: "bg-green-100 text-green-800",
      dateAdded: "Jun 7, 2023",
    },
    {
      id: 7,
      name: "Fish Soup",
      image: "/mfish-box-2.jpg",
      category: "Ready-to-Eat",
      price: "KSh 550",
      stock: 15,
      sales: 480,
      rating: 4.4,
      status: "Low Stock",
      statusColor: "bg-yellow-100 text-yellow-800",
      dateAdded: "Jul 14, 2023",
    },
    {
      id: 8,
      name: "Fish Kebab",
      image: "/mfish-box-3.jpg",
      category: "Ready-to-Eat",
      price: "KSh 750",
      stock: 42,
      sales: 630,
      rating: 4.7,
      status: "Active",
      statusColor: "bg-green-100 text-green-800",
      dateAdded: "Aug 29, 2023",
    },
  ]
  
  // Product categories
  const categories = [
    { name: "All", value: "all", count: products.length },
    { name: "Fillet", value: "Fillet", count: products.filter(p => p.category === "Fillet").length },
    { name: "Whole Fish", value: "Whole Fish", count: products.filter(p => p.category === "Whole Fish").length },
    { name: "Combo", value: "Combo", count: products.filter(p => p.category === "Combo").length },
    { name: "Snacks", value: "Snacks", count: products.filter(p => p.category === "Snacks").length },
    { name: "Ready-to-Eat", value: "Ready-to-Eat", count: products.filter(p => p.category === "Ready-to-Eat").length },
  ]
  
  // Stock status options
  const stockOptions = [
    { name: "All", value: "all" },
    { name: "In Stock", value: "in_stock" },
    { name: "Low Stock", value: "low_stock" },
    { name: "Out of Stock", value: "out_of_stock" },
  ]
  
  // Filter products based on search query, category, and stock status
  const filteredProducts = products.filter(product => {
    // Search filter
    const matchesSearch = searchQuery === "" || 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Category filter
    const matchesCategory = categoryFilter === "all" || product.category === categoryFilter;
    
    // Stock filter
    let matchesStock = true;
    if (stockFilter === "in_stock") {
      matchesStock = product.stock > 20;
    } else if (stockFilter === "low_stock") {
      matchesStock = product.stock > 0 && product.stock <= 20;
    } else if (stockFilter === "out_of_stock") {
      matchesStock = product.stock === 0;
    }
    
    return matchesSearch && matchesCategory && matchesStock;
  });
  
  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy.field === "name") {
      return sortBy.direction === "asc" 
        ? a.name.localeCompare(b.name) 
        : b.name.localeCompare(a.name);
    } else if (sortBy.field === "price") {
      const aPrice = parseInt(a.price.replace(/[^0-9]/g, ""));
      const bPrice = parseInt(b.price.replace(/[^0-9]/g, ""));
      return sortBy.direction === "asc" ? aPrice - bPrice : bPrice - aPrice;
    } else if (sortBy.field === "stock") {
      return sortBy.direction === "asc" ? a.stock - b.stock : b.stock - a.stock;
    } else if (sortBy.field === "sales") {
      return sortBy.direction === "asc" ? a.sales - b.sales : b.sales - a.sales;
    } else if (sortBy.field === "rating") {
      return sortBy.direction === "asc" ? a.rating - b.rating : b.rating - a.rating;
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
      setSelectedProducts(sortedProducts.map(product => product.id));
    } else {
      setSelectedProducts([]);
    }
  };
  
  // Handle individual product selection
  const handleSelectProduct = (id: number) => {
    if (selectedProducts.includes(id)) {
      setSelectedProducts(selectedProducts.filter(productId => productId !== id));
    } else {
      setSelectedProducts([...selectedProducts, id]);
    }
  };
  
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your product inventory and catalog.</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 flex items-center transition-colors duration-200">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </button>
          <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 flex items-center transition-colors duration-200">
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
          <button className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md shadow-sm hover:bg-red-700 flex items-center transition-colors duration-200">
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </button>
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
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
              />
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
            >
              {categories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.name} ({category.count})
                </option>
              ))}
            </select>
            
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
            >
              {stockOptions.map((option) => (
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
        
        {selectedProducts.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-700">
              <span className="font-medium">{selectedProducts.length}</span> products selected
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
      
      {/* Products table */}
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
                      checked={selectedProducts.length === sortedProducts.length && sortedProducts.length > 0}
                    />
                  </div>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort("name")}
                    className="flex items-center"
                  >
                    Product
                    <ArrowUpDown className="h-4 w-4 ml-1" />
                  </button>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="flex items-center">
                    Category
                  </div>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort("price")}
                    className="flex items-center"
                  >
                    Price
                    <ArrowUpDown className="h-4 w-4 ml-1" />
                  </button>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort("stock")}
                    className="flex items-center"
                  >
                    Stock
                    <ArrowUpDown className="h-4 w-4 ml-1" />
                  </button>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort("sales")}
                    className="flex items-center"
                  >
                    Sales
                    <ArrowUpDown className="h-4 w-4 ml-1" />
                  </button>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort("rating")}
                    className="flex items-center"
                  >
                    Rating
                    <ArrowUpDown className="h-4 w-4 ml-1" />
                  </button>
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
              {sortedProducts.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded transition-colors duration-200"
                        checked={selectedProducts.includes(product.id)}
                        onChange={() => handleSelectProduct(product.id)}
                      />
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 rounded-md overflow-hidden bg-gray-100">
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
                        <div className="flex items-center mt-1">
                          <Clock className="h-3 w-3 text-gray-400" />
                          <p className="text-xs text-gray-500 ml-1">Added {product.dateAdded}</p>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Tag className="h-4 w-4 text-gray-400 mr-1.5" />
                      <span className="text-sm text-gray-700">{product.category}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {product.price}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {product.stock === 0 ? (
                      <span className="text-sm text-red-600 font-medium">Out of stock</span>
                    ) : product.stock <= 20 ? (
                      <span className="text-sm text-yellow-600 font-medium">{product.stock} units</span>
                    ) : (
                      <span className="text-sm text-green-600 font-medium">{product.stock} units</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-700">
                      <ShoppingBag className="h-4 w-4 text-gray-400 mr-1.5" />
                      {product.sales}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                      <span className="ml-1 text-sm text-gray-900">{product.rating}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${product.statusColor}`}>
                      {product.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <Link 
                        href={`/admin/products/${product.id}`}
                        className="p-1 text-gray-500 hover:text-gray-700 rounded-md hover:bg-gray-100 transition-colors duration-150"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <button className="p-1 text-gray-500 hover:text-gray-700 rounded-md hover:bg-gray-100 transition-colors duration-150">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button className="p-1 text-gray-500 hover:text-red-600 rounded-md hover:bg-gray-100 transition-colors duration-150">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              
              {sortedProducts.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-6 py-10 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <ShoppingBag className="h-10 w-10 text-gray-400 mb-2" />
                      <p className="text-sm font-medium text-gray-900 mb-1">No products found</p>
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
                Showing <span className="font-medium">1</span> to <span className="font-medium">{sortedProducts.length}</span> of{" "}
                <span className="font-medium">{products.length}</span> products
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
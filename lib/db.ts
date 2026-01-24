import fs from 'fs'
import path from 'path'

// Data directory
const DATA_DIR = path.join(process.cwd(), 'data')

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

// File paths
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json')
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json')
const CUSTOMERS_FILE = path.join(DATA_DIR, 'customers.json')
const ADMIN_FILE = path.join(DATA_DIR, 'admin.json')

// Helper function to read JSON file
function readFile<T>(filePath: string, defaultValue: T): T {
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8')
      return JSON.parse(data)
    }
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error)
  }
  return defaultValue
}

// Helper function to write JSON file
function writeFile<T>(filePath: string, data: T): void {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8')
  } catch (error) {
    console.error(`Error writing ${filePath}:`, error)
    throw error
  }
}

// Products
export interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  category: string
  popular: boolean
  stock: number
  createdAt?: string
  updatedAt?: string
}

export function getProducts(): Product[] {
  return readFile<Product[]>(PRODUCTS_FILE, [])
}

export function getProduct(id: string): Product | undefined {
  const products = getProducts()
  return products.find(p => p.id === id)
}

export function createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product {
  const products = getProducts()
  const newProduct: Product = {
    ...product,
    id: `product-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  products.push(newProduct)
  writeFile(PRODUCTS_FILE, products)
  return newProduct
}

export function updateProduct(id: string, updates: Partial<Product>): Product | null {
  const products = getProducts()
  const index = products.findIndex(p => p.id === id)
  if (index === -1) return null
  
  products[index] = {
    ...products[index],
    ...updates,
    id, // Ensure ID doesn't change
    updatedAt: new Date().toISOString()
  }
  writeFile(PRODUCTS_FILE, products)
  return products[index]
}

export function deleteProduct(id: string): boolean {
  const products = getProducts()
  const filtered = products.filter(p => p.id !== id)
  if (filtered.length === products.length) return false
  writeFile(PRODUCTS_FILE, filtered)
  return true
}

// Orders
export interface OrderItem {
  name: string
  quantity: number
  price: number
}

export interface Order {
  id: string
  customer: string
  email?: string
  phone: string
  items: OrderItem[]
  total: number
  subtotal: number
  deliveryFee: number
  status: 'pending' | 'processing' | 'completed' | 'cancelled'
  date: string
  address: string
  deliveryZone?: string
  deliveryInstructions?: string
  paymentMethod: 'mpesa' | 'card' | 'cash'
  createdAt?: string
  updatedAt?: string
}

export function getOrders(): Order[] {
  return readFile<Order[]>(ORDERS_FILE, [])
}

export function getOrder(id: string): Order | undefined {
  const orders = getOrders()
  return orders.find(o => o.id === id)
}

export function createOrder(order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Order {
  const orders = getOrders()
  const newOrder: Order = {
    ...order,
    id: `ORD-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  orders.unshift(newOrder) // Add to beginning
  writeFile(ORDERS_FILE, orders)
  return newOrder
}

export function updateOrderStatus(id: string, status: Order['status']): Order | null {
  const orders = getOrders()
  const index = orders.findIndex(o => o.id === id)
  if (index === -1) return null
  
  orders[index] = {
    ...orders[index],
    status,
    updatedAt: new Date().toISOString()
  }
  writeFile(ORDERS_FILE, orders)
  return orders[index]
}

// Customers
export interface Customer {
  id: string
  name: string
  email?: string
  phone: string
  address?: string
  totalOrders: number
  totalSpent: number
  createdAt?: string
  updatedAt?: string
}

export function getCustomers(): Customer[] {
  return readFile<Customer[]>(CUSTOMERS_FILE, [])
}

export function getCustomerByPhone(phone: string): Customer | undefined {
  const customers = getCustomers()
  return customers.find(c => c.phone === phone)
}

export function createOrUpdateCustomer(order: Order): Customer {
  const customers = getCustomers()
  let customer = customers.find(c => c.phone === order.phone)
  
  if (customer) {
    // Update existing customer
    customer.totalOrders += 1
    customer.totalSpent += order.total
    customer.name = order.customer
    customer.email = order.email || customer.email
    customer.address = order.address || customer.address
    customer.updatedAt = new Date().toISOString()
  } else {
    // Create new customer
    customer = {
      id: `customer-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: order.customer,
      email: order.email,
      phone: order.phone,
      address: order.address,
      totalOrders: 1,
      totalSpent: order.total,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    customers.push(customer)
  }
  
  writeFile(CUSTOMERS_FILE, customers)
  return customer
}

// Admin
export interface Admin {
  id: string
  email: string
  password: string // In production, this should be hashed
  name: string
  createdAt?: string
}

export function getAdminByEmail(email: string): Admin | undefined {
  const admins = readFile<Admin[]>(ADMIN_FILE, [])
  return admins.find(a => a.email === email)
}

export function verifyAdmin(email: string, password: string): Admin | null {
  const admin = getAdminByEmail(email)
  if (admin && admin.password === password) {
    return admin
  }
  return null
}

// Initialize default data if files don't exist
export function initializeDefaultData() {
  // Initialize products if empty
  const products = getProducts()
  if (products.length === 0) {
    const defaultProducts: Product[] = [
      {
        id: "fried-fish-1",
        name: "Fried Fish",
        description: "Whole fish fried to perfection with our signature spice blend",
        price: 500,
        image: "/fried-tilapia.jpg",
        category: "fried-fish",
        popular: true,
        stock: 50,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "fried-omena-1",
        name: "Fried Omena",
        description: "Fresh omena (silver cyprinid) fried to crispy perfection. KSh 200 per container",
        price: 200,
        image: "/mfish-box-1.jpg",
        category: "fried-omena",
        popular: true,
        stock: 40,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "fresh-omena-1",
        name: "Fresh Omena",
        description: "Freshly caught omena, cleaned and ready to cook. KSh 150 per container",
        price: 150,
        image: "/mfish-box-2.jpg",
        category: "fresh-omena",
        popular: true,
        stock: 60,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "fried-fillet-1",
        name: "Fried Fillet",
        description: "Tender fish fillets fried to golden perfection",
        price: 500,
        image: "/mfish-box-3.jpg",
        category: "fried-fillet",
        popular: true,
        stock: 45,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
    ]
    writeFile(PRODUCTS_FILE, defaultProducts)
  }

  // Initialize admin if empty
  const admins = readFile<Admin[]>(ADMIN_FILE, [])
  if (admins.length === 0) {
    const defaultAdmin: Admin[] = [
      {
        id: "admin-1",
        email: "admin@mfish.com",
        password: "admin123", // In production, hash this
        name: "Admin User",
        createdAt: new Date().toISOString()
      }
    ]
    writeFile(ADMIN_FILE, defaultAdmin)
  }
}

// Initialize on module load
initializeDefaultData()

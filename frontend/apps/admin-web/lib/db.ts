// NOTE: This is a client-side in-memory store used only for local state when the
// real API is unavailable. It should never be treated as a source of truth in production.
// All persistent data goes through /api/* routes.

export interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  category: string
  stock?: number
  popular?: boolean
}

export interface Customer {
  id: string
  name: string
  email?: string
  phone: string
  ordersCount: number
  totalSpent: number
  createdAt?: string
}

// Start empty — data is hydrated from the real API on mount
let ordersStore: Order[] = []

let productsStore: Product[] = [
  {
    id: "prod-fried-fish",
    name: "Deep Fried Tilapia",
    description: "Whole Lake Victoria tilapia fried to golden perfection with lemon & spice rub.",
    price: 500,
    image: "/fish_ugali.jpg",
    category: "fried-fish",
    stock: 50,
    popular: true,
  },
  {
    id: "prod-fried-omena",
    name: "Crispy Fried Omena",
    description: "Sun-dried silver cyprinid crispy fried with garlic, onions, & coriander.",
    price: 200,
    image: "/fish_chips.jpg",
    category: "fried-omena",
    stock: 100,
    popular: true,
  },
  {
    id: "prod-fresh-omena",
    name: "Fresh Sun-Dried Omena",
    description: "Premium washed & dried Omena ready for authentic home cooking.",
    price: 180,
    image: "/fish_platter.jpg",
    category: "fresh-omena",
    stock: 80,
    popular: false,
  },
  {
    id: "prod-fried-fillet",
    name: "Crispy Nile Perch Fillet",
    description: "Boneless Nile Perch fillet seasoned with herbs & deep-fried.",
    price: 500,
    image: "/fish_burger.jpg",
    category: "fried-fillet",
    stock: 40,
    popular: true,
  },
]

let customersStore: Customer[] = [
  {
    id: "cust-1",
    name: "Jane Wanjiku",
    email: "customer@mfish.com",
    phone: "+254712345678",
    ordersCount: 5,
    totalSpent: 4500,
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
  {
    id: "cust-2",
    name: "Kevin Omondi",
    email: "kevin@example.com",
    phone: "+254722334455",
    ordersCount: 3,
    totalSpent: 2400,
    createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
  },
  {
    id: "cust-3",
    name: "Mary Muthoni",
    email: "mary@example.com",
    phone: "+254733445566",
    ordersCount: 2,
    totalSpent: 1200,
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
]

// Orders
export function getOrders(): Order[] {
  return ordersStore
}

export function createOrder(data: Omit<Order, 'id'> & { deliveryFee?: number }): Order {
  const newOrder: Order = {
    id: `ORD-${100000 + ordersStore.length + 1}`,
    customer: data.customer,
    email: data.email,
    phone: data.phone,
    items: data.items,
    subtotal: data.subtotal,
    delivery_fee: data.delivery_fee ?? data.deliveryFee ?? 100,
    total: data.total,
    status: data.status || 'pending',
    payment_status: data.payment_status || 'completed',
    date: data.date || new Date().toISOString(),
    address: data.address || '',
    delivery_zone: data.delivery_zone,
    payment_method: data.payment_method || 'mpesa',
    assigned_kitchen: data.assigned_kitchen || null,
    assigned_rider: data.assigned_rider || null,
  }
  ordersStore.unshift(newOrder)
  return newOrder
}

// Products
export function getProducts(): Product[] {
  return productsStore
}

export function getProduct(id: string): Product | undefined {
  return productsStore.find(p => p.id === id)
}

export function updateProduct(id: string, updates: Partial<Product>): Product | undefined {
  const index = productsStore.findIndex(p => p.id === id)
  if (index === -1) return undefined
  productsStore[index] = { ...productsStore[index], ...updates }
  return productsStore[index]
}

export function deleteProduct(id: string): boolean {
  const initialLen = productsStore.length
  productsStore = productsStore.filter(p => p.id !== id)
  return productsStore.length < initialLen
}

// Customers
export function getCustomers(): Customer[] {
  return customersStore
}

export function createOrUpdateCustomer(order: Order): Customer {
  const existing = customersStore.find(c => c.phone === order.phone || (order.email && c.email === order.email))
  if (existing) {
    existing.ordersCount += 1
    existing.totalSpent += order.total
    return existing
  }

  const newCust: Customer = {
    id: `cust-${customersStore.length + 1}`,
    name: order.customer,
    email: order.email,
    phone: order.phone,
    ordersCount: 1,
    totalSpent: order.total,
    createdAt: new Date().toISOString(),
  }
  customersStore.push(newCust)
  return newCust
}

// verifyAdmin is intentionally removed.
// Admin authentication is handled exclusively by the Django backend JWT endpoint.
// Never add client-side password checks here.

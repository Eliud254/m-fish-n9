export interface OrderItem {
  id: string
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
  subtotal: number
  delivery_fee: number
  total: number
  status: 'pending' | 'processing' | 'completed' | 'cancelled' | 'preparing' | 'ready_for_pickup' | 'out_for_delivery'
  payment_status: string
  date: string
  address: string
  delivery_zone?: string
  payment_method?: string
  assigned_kitchen?: string | null
  assigned_rider?: string | null
}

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
]

let customersStore: Customer[] = []

export function getOrders(): Order[] {
  return ordersStore
}

export function createOrder(data: any): Order {
  const newOrder: Order = {
    id: `ORD-${100000 + ordersStore.length + 1}`,
    customer: data.customer,
    email: data.email,
    phone: data.phone,
    items: data.items || [],
    subtotal: data.subtotal || 0,
    delivery_fee: data.delivery_fee ?? data.deliveryFee ?? 100,
    total: data.total || 0,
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

export function getCustomers(): Customer[] {
  return customersStore
}

export function createOrUpdateCustomer(order: Order): Customer {
  const existing = customersStore.find(c => c.phone === order.phone)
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

export function verifyAdmin(email: string, pass: string): boolean {
  return email.toLowerCase() === 'admin@mfish.com' && pass === 'admin123'
}

// Dummy data fallback for customer web, kitchen web, and rider pwa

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

export interface RiderData {
  id: string
  name: string
  phone: string
  zones: string[]
  status: 'available' | 'busy' | 'offline'
  ordersToday: number
  rating: number
  avatar: string
  currentOrderId?: string
}

export interface KitchenData {
  id: string
  name: string
  zone: string
  activeOrders: number
  capacity: number
}

export const DUMMY_ORDERS: Order[] = [
  {
    id: "ORD-100001",
    customer: "Jane Wanjiku",
    email: "customer@mfish.com",
    phone: "+254712345678",
    items: [{ id: "prod-fried-fish", name: "Deep Fried Tilapia", quantity: 2, price: 500 }],
    subtotal: 1000,
    delivery_fee: 100,
    total: 1100,
    status: "pending",
    payment_status: "completed",
    date: new Date(Date.now() - 10 * 60000).toISOString(),
    address: "Westlands, Ring Road, Nairobi",
    delivery_zone: "Westlands",
    payment_method: "mpesa",
    assigned_kitchen: "Nairobi Central Kitchen",
  },
  {
    id: "ORD-100002",
    customer: "Kevin Omondi",
    email: "kevin@example.com",
    phone: "+254722334455",
    items: [
      { id: "prod-fried-fillet", name: "Crispy Nile Perch Fillet", quantity: 1, price: 500 },
      { id: "prod-fried-omena", name: "Crispy Fried Omena", quantity: 1, price: 200 }
    ],
    subtotal: 700,
    delivery_fee: 100,
    total: 800,
    status: "processing",
    payment_status: "completed",
    date: new Date(Date.now() - 20 * 60000).toISOString(),
    address: "Kilimani, Argwings Kodhek Rd, Nairobi",
    delivery_zone: "Kilimani",
    payment_method: "mpesa",
    assigned_kitchen: "Nairobi Central Kitchen",
  },
]

export const RIDERS: RiderData[] = [
  {
    id: "rider-1",
    name: "Otieno Rider",
    phone: "+254700000777",
    zones: ["Westlands", "Parklands", "CBD"],
    status: "available",
    ordersToday: 8,
    rating: 4.9,
    avatar: "OR",
  },
]

export const KITCHENS: KitchenData[] = [
  {
    id: "kitch-1",
    name: "Nairobi Central Kitchen",
    zone: "CBD / Industrial Area",
    activeOrders: 4,
    capacity: 15,
  },
]

export const PEAK_HOURS_DATA = [
  { hour: "11am", orders: 12 },
  { hour: "12pm", orders: 35 },
  { hour: "1pm", orders: 58 },
]

export const TOP_DISHES = [
  { name: "Deep Fried Tilapia", orders: 142, percentage: 85 },
]

export const REVENUE_TREND = [
  { day: "Mon", revenue: 32000 },
]

export const ZONE_REVENUE = [
  { zone: "Westlands", revenue: 124000, orders: 180 },
]

export function getZoneColor(zone?: string): string {
  if (!zone) return "bg-gray-100 text-gray-700 border-gray-200"
  const z = zone.toLowerCase()
  if (z.includes("westland")) return "bg-purple-100 text-purple-700 border-purple-200"
  if (z.includes("kilimani")) return "bg-emerald-100 text-emerald-700 border-emerald-200"
  if (z.includes("kasarani")) return "bg-amber-100 text-amber-700 border-amber-200"
  return "bg-blue-100 text-blue-700 border-blue-200"
}

export function autoAssignRider(zone: string, ridersList: RiderData[]): RiderData | undefined {
  return ridersList[0]
}

export function autoAssignKitchen(zone: string): string {
  return KITCHENS[0].name
}

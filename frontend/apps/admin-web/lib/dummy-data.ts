// Dummy data fallback for admin dashboard, order routing, and analytics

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
  {
    id: "ORD-100003",
    customer: "Mary Muthoni",
    email: "mary@example.com",
    phone: "+254733445566",
    items: [{ id: "prod-fried-fish", name: "Deep Fried Tilapia", quantity: 1, price: 500 }],
    subtotal: 500,
    delivery_fee: 100,
    total: 600,
    status: "completed",
    payment_status: "completed",
    date: new Date(Date.now() - 45 * 60000).toISOString(),
    address: "Kasarani, Thika Road, Nairobi",
    delivery_zone: "Kasarani",
    payment_method: "mpesa",
    assigned_kitchen: "Nairobi Central Kitchen",
    assigned_rider: "Otieno Rider",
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
  {
    id: "rider-2",
    name: "Kamau Rider",
    phone: "+254700000666",
    zones: ["Kilimani", "Lavington", "Kileleshwa"],
    status: "busy",
    ordersToday: 12,
    rating: 4.8,
    avatar: "KR",
  },
  {
    id: "rider-3",
    name: "Achieng Rider",
    phone: "+254700000555",
    zones: ["Kasarani", "Roysambu", "Thika Road"],
    status: "offline",
    ordersToday: 5,
    rating: 4.7,
    avatar: "AR",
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
  {
    id: "kitch-2",
    name: "Westlands Hub Kitchen",
    zone: "Westlands / Parklands",
    activeOrders: 8,
    capacity: 12,
  },
]

export const PEAK_HOURS_DATA = [
  { hour: "11am", orders: 12 },
  { hour: "12pm", orders: 35 },
  { hour: "1pm", orders: 58 },
  { hour: "2pm", orders: 40 },
  { hour: "3pm", orders: 18 },
  { hour: "4pm", orders: 15 },
  { hour: "5pm", orders: 28 },
  { hour: "6pm", orders: 62 },
  { hour: "7pm", orders: 95 },
  { hour: "8pm", orders: 88 },
  { hour: "9pm", orders: 52 },
]

export const TOP_DISHES = [
  { name: "Deep Fried Tilapia", orders: 142, percentage: 85, revenue: 71000 },
  { name: "Crispy Nile Perch Fillet", orders: 98, percentage: 60, revenue: 49000 },
  { name: "Crispy Fried Omena", orders: 74, percentage: 45, revenue: 14800 },
  { name: "Fresh Sun-Dried Omena", orders: 42, percentage: 25, revenue: 8400 },
]

export const REVENUE_TREND = [
  { day: "Mon", revenue: 32000, orders: 48 },
  { day: "Tue", revenue: 38000, orders: 56 },
  { day: "Wed", revenue: 35000, orders: 51 },
  { day: "Thu", revenue: 41000, orders: 62 },
  { day: "Fri", revenue: 48000, orders: 74 },
  { day: "Sat", revenue: 54000, orders: 82 },
  { day: "Sun", revenue: 42600, orders: 65 },
]

export const ZONE_REVENUE = [
  { zone: "Westlands", revenue: 124000, orders: 180, percentage: 35 },
  { zone: "Kilimani", revenue: 98000, orders: 140, percentage: 27 },
  { zone: "CBD", revenue: 84000, orders: 125, percentage: 23 },
  { zone: "Kasarani", revenue: 65000, orders: 110, percentage: 15 },
]

export function getZoneColor(zone?: string): string {
  if (!zone) return "bg-gray-100 text-gray-700 border-gray-200"
  const z = zone.toLowerCase()
  if (z.includes("westland")) return "bg-purple-100 text-purple-700 border-purple-200"
  if (z.includes("kilimani")) return "bg-emerald-100 text-emerald-700 border-emerald-200"
  if (z.includes("kasarani")) return "bg-amber-100 text-amber-700 border-amber-200"
  if (z.includes("cbd") || z.includes("nairobi")) return "bg-blue-100 text-blue-700 border-blue-200"
  return "bg-indigo-100 text-indigo-700 border-indigo-200"
}

export function autoAssignRider(zone: string, ridersList: RiderData[]): RiderData | undefined {
  return (
    ridersList.find(r => r.status === "available" && r.zones.some(z => z.toLowerCase().includes(zone.toLowerCase()))) ||
    ridersList.find(r => r.status === "available") ||
    ridersList[0]
  )
}

export function autoAssignKitchen(zone: string): string {
  const match = KITCHENS.find(k => k.zone.toLowerCase().includes(zone.toLowerCase()))
  return match ? match.name : KITCHENS[0].name
}

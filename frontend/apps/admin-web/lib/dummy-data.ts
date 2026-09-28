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

export const DUMMY_ORDERS: Order[] = []
export const RIDERS: RiderData[] = []
export const KITCHENS: KitchenData[] = []
export const PEAK_HOURS_DATA: any[] = []
export const TOP_DISHES: any[] = []
export const REVENUE_TREND: any[] = []
export const ZONE_REVENUE: any[] = []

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
  if (!ridersList || ridersList.length === 0) return undefined
  return (
    ridersList.find(r => r.status === "available" && r.zones.some(z => z.toLowerCase().includes(zone.toLowerCase()))) ||
    ridersList.find(r => r.status === "available") ||
    ridersList[0]
  )
}

export function autoAssignKitchen(zone: string): string {
  const match = KITCHENS.find(k => k.zone.toLowerCase().includes(zone.toLowerCase()))
  return match ? match.name : (KITCHENS[0]?.name || "Nairobi Central Kitchen")
}

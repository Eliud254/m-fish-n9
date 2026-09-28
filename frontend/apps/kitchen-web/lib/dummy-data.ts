// Dummy data fallback for kitchen web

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
  return "bg-blue-100 text-blue-700 border-blue-200"
}

export function autoAssignRider(zone: string, ridersList: RiderData[]): RiderData | undefined {
  return undefined
}

export function autoAssignKitchen(zone: string): string {
  return "Nairobi Central Kitchen"
}

// ─── Order Status ─────────────────────────────────────────────────────────────
export enum OrderStatus {
  PENDING = 'PENDING',
  PAYMENT_PENDING = 'PAYMENT_PENDING',
  CONFIRMED = 'CONFIRMED',
  ACCEPTED = 'ACCEPTED',
  PREPARING = 'PREPARING',
  READY_FOR_PICKUP = 'READY_FOR_PICKUP',
  RIDER_ASSIGNED = 'RIDER_ASSIGNED',
  PICKED_UP = 'PICKED_UP',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

// ─── User Roles ───────────────────────────────────────────────────────────────
export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  KITCHEN_STAFF = 'KITCHEN_STAFF',
  RIDER = 'RIDER',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

// ─── Core Domain Types ────────────────────────────────────────────────────────
export interface Address {
  street: string;
  city: string;
  county?: string;
  country: string;
  lat?: number;
  lon?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  createdAt: string;
}

export interface Customer {
  id: string;
  user: User;
  defaultAddress?: Address;
}

export interface Kitchen {
  id: string;
  name: string;
  address: Address;
  status: 'OPEN' | 'CLOSED' | 'BUSY';
  operatingHours: {
    open: string;
    close: string;
  };
}

export interface Rider {
  id: string;
  user: User;
  isOnline: boolean;
  currentLocation?: { lat: number; lon: number };
  status: 'AVAILABLE' | 'ON_DELIVERY' | 'OFFLINE';
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  isAvailable: boolean;
}

export interface OrderItem {
  id: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  prepStyle?: string;
}

export interface Order {
  id: string;
  customer: Customer;
  kitchen?: Kitchen;
  rider?: Rider;
  items: OrderItem[];
  status: OrderStatus;
  deliveryAddress: Address;
  total: number;
  deliveryFee: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  order: Order;
  amount: number;
  method: 'MPESA' | 'CARD' | 'CASH';
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  mpesaCode?: string;
  createdAt: string;
}

export interface Delivery {
  id: string;
  order: Order;
  rider: Rider;
  pickupLocation: Address;
  deliveryLocation: Address;
  status: OrderStatus;
  pickedUpAt?: string;
  deliveredAt?: string;
}


// ─── Additional Module Types ──────────────────────────────────────────────────
export interface InventoryItem {
  id: string;
  product?: Product;
  item_name: string;
  category: string;
  quantity: number;
  unit: string;
  min_threshold: number;
  status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  unit_cost: number;
  updated_at: string;
}

export interface InventoryHistory {
  id: string;
  inventory: string;
  change_type: 'ADD' | 'REMOVE' | 'ADJUST' | 'WASTE';
  quantity: number;
  reason?: string;
  created_at: string;
}

export interface RiderPayout {
  id: string;
  rider: string;
  rider_name: string;
  rider_phone?: string;
  amount: number;
  status: 'PAID' | 'PENDING' | 'PROCESSING';
  payment_method: string;
  orders_count: number;
  created_at: string;
}

export interface LoyaltyAccount {
  id: string;
  customer: Customer | string;
  customer_name?: string;
  customer_email?: string;
  points: number;
  tier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';
  history: Array<{ date: string; points: number; reason: string }>;
  updated_at: string;
}

export interface Promotion {
  id: string;
  code: string;
  title: string;
  description: string;
  discount_type: 'PERCENTAGE' | 'FIXED';
  discount_value: number;
  min_order: number;
  max_discount: number;
  is_active: boolean;
  usage_count: number;
  start_date?: string;
  end_date?: string;
  created_at: string;
}

export interface SupportTicket {
  id: string;
  customer?: Customer;
  customer_name: string;
  customer_email: string;
  subject: string;
  message: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  responses: Array<{ sender: string; message: string; timestamp: string }>;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  user?: string;
  user_name: string;
  action: string;
  details: string;
  ip_address: string;
  timestamp: string;
}

export interface AnalyticsStats {
  totalRevenue: number;
  totalOrders: number;
  activeCustomers: number;
  ordersToday: number;
  averageOrderValue: number;
  topProducts: Array<{ name: string; sold: number; price: number }>;
  revenueGrowth: number;
  ordersGrowth: number;
}

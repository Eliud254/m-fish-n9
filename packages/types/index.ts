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

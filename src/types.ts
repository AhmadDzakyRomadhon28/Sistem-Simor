/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PriorityType = 'HIGH' | 'MEDIUM' | 'LOW';

export type OrderStatusType = 'BACKLOG' | 'PLANNING' | 'DISPATCHED' | 'DELIVERED';

export type PaymentMethodType = 'QRIS' | 'GOOGLE_PAY' | 'CREDIT_CARD' | 'BANK_TRANSFER';

export interface Product {
  id: string;
  name: string;
  description: string;
  category: 'Hardware' | 'Cargo Safe' | 'Premium Service' | 'Insurance';
  price: number;
  image: string;
  rating: number;
  stock: number;
  specs: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string; // e.g., SIM-10492
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  items: CartItem[];
  totalAmount: number;
  paymentMethod: PaymentMethodType;
  paymentStatus: 'PAID' | 'PENDING' | 'FAILED';
  orderStatus: OrderStatusType;
  trackingCode: string;
  orderDate: string;
  createdAt: string;
  routeFrom: string;
  routeTo: string;
  priority: PriorityType;
  picName: 'Bagus' | 'Dhani' | 'Syarif' | 'Chen';
  vehicleType: 'Truck' | 'Bike' | 'Van';
  estimationDays: number;
  completedAt?: string;
}

export interface EmailLog {
  id: string;
  orderId: string;
  to: string;
  subject: string;
  body: string;
  sentAt: string;
  icon: string;
}

export interface FleetStats {
  activeRoutes: number;
  onTimePercentage: number;
  truckCount: number;
  bikeCount: number;
  alertCount: number;
}

export interface ActivityLog {
  id: string;
  type: 'success' | 'warn' | 'info' | 'critical';
  title: string;
  description: string;
  timeAgo: string;
}

export interface FuelReportValue {
  month: string;
  fuelLitres: number;
  distanceKm: number;
}

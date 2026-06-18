export type Role = 'ADMIN' | 'STAFF' | 'KITCHEN';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export type TableStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED';

export interface RestaurantTable {
  id: number;
  tableNumber: string;
  status: TableStatus;
}

export type MenuCategory = 'FOOD' | 'BEVERAGE' | 'DESSERT';

export interface MenuItem {
  id: number;
  name: string;
  description: string | null;
  price: number;
  category: MenuCategory;
  imageUrl: string | null;
  available: boolean;
}

export type OrderStatus = 'NEW' | 'PREPARING' | 'READY' | 'COMPLETED';

export interface OrderItem {
  id: number;
  menuItem: MenuItem;
  quantity: number;
  unitPrice: number;
  remark: string | null;
}

export interface CustomerOrder {
  id: number;
  table: RestaurantTable | null;
  status: OrderStatus;
  subtotal: number;
  tax: number;
  grandTotal: number;
  createdAt: string;
  orderItems: OrderItem[];
}

export type PaymentMethod = 'CASH' | 'CARD' | 'QR';

export interface Payment {
  id: number;
  order: CustomerOrder;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentDate: string;
}

export interface AuthResponse {
  token: string;
  name: string;
  email: string;
  role: Role;
}

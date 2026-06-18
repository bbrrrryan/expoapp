import { create } from 'zustand';
import api from '../services/api';
import { User, RestaurantTable, MenuItem, CustomerOrder, Role, TableStatus, OrderStatus, PaymentMethod } from '../types';

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  remark: string;
}

interface PosState {
  token: string | null;
  user: User | null;
  tables: RestaurantTable[];
  menuItems: MenuItem[];
  orders: CustomerOrder[];
  activeTableId: number | null;
  cart: CartItem[];
  loading: boolean;
  error: string | null;

  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string, role: Role) => Promise<boolean>;
  logout: () => void;
  fetchTables: () => Promise<void>;
  updateTableStatus: (id: number, status: TableStatus) => Promise<void>;
  fetchMenuItems: (search?: string) => Promise<void>;
  fetchOrders: (status?: OrderStatus) => Promise<void>;
  updateOrderStatus: (id: number, status: OrderStatus) => Promise<void>;
  
  // Cart Actions
  selectTableForOrder: (tableId: number | null) => void;
  addToCart: (menuItem: MenuItem, quantity: number, remark: string) => void;
  removeFromCart: (menuItemId: number, remark: string) => void;
  updateCartQuantity: (menuItemId: number, remark: string, quantity: number) => void;
  clearCart: () => void;
  submitOrder: () => Promise<CustomerOrder | null>;

  // Payment
  processPayment: (orderId: number, amount: number, method: PaymentMethod) => Promise<boolean>;
}

const usePosStore = create<PosState>((set, get) => ({
  token: null,
  user: null,
  tables: [],
  menuItems: [],
  orders: [],
  activeTableId: null,
  cart: [],
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, name, role } = response.data;
      set({
        token,
        user: { id: 0, name, email, role },
        loading: false,
      });
      return true;
    } catch (err: any) {
      console.error('Login failed with error details:', err);
      let errMsg = 'Authentication failed.';
      if (err.response?.data?.message) {
        errMsg = err.response.data.message;
      } else if (err.message) {
        errMsg = `${err.message} (Is backend running on ${api.defaults.baseURL}?)`;
      }
      set({ error: errMsg, loading: false });
      return false;
    }
  },

  register: async (name, email, password, role) => {
    set({ loading: true, error: null });
    try {
      await api.post('/auth/register', { name, email, password, role });
      set({ loading: false });
      return true;
    } catch (err: any) {
      console.error('Registration failed with error details:', err);
      let errMsg = 'Registration failed.';
      if (err.response?.data?.message) {
        errMsg = err.response.data.message;
      } else if (err.message) {
        errMsg = `${err.message} (Is backend running on ${api.defaults.baseURL}?)`;
      }
      set({ error: errMsg, loading: false });
      return false;
    }
  },

  logout: () => {
    set({
      token: null,
      user: null,
      cart: [],
      activeTableId: null,
      orders: [],
    });
  },

  fetchTables: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/tables');
      set({ tables: response.data, loading: false });
    } catch (err: any) {
      set({ error: 'Failed to fetch tables', loading: false });
    }
  },

  updateTableStatus: async (id, status) => {
    try {
      const response = await api.put(`/tables/${id}/status`, { status });
      const updatedTable = response.data;
      set((state) => ({
        tables: state.tables.map((t) => (t.id === id ? updatedTable : t)),
      }));
    } catch (err: any) {
      set({ error: 'Failed to update table status' });
    }
  },

  fetchMenuItems: async (search) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/menu', { params: { search } });
      set({ menuItems: response.data, loading: false });
    } catch (err: any) {
      set({ error: 'Failed to fetch menu items', loading: false });
    }
  },

  fetchOrders: async (status) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/orders', { params: { status } });
      set({ orders: response.data, loading: false });
    } catch (err: any) {
      set({ error: 'Failed to fetch orders', loading: false });
    }
  },

  updateOrderStatus: async (id, status) => {
    try {
      const response = await api.put(`/orders/${id}/status`, { status });
      const updatedOrder = response.data;
      set((state) => ({
        orders: state.orders.map((o) => (o.id === id ? updatedOrder : o)),
      }));
    } catch (err: any) {
      set({ error: 'Failed to update order status' });
    }
  },

  selectTableForOrder: (tableId) => {
    set({ activeTableId: tableId });
  },

  addToCart: (menuItem, quantity, remark) => {
    set((state) => {
      // Find matching item with the same ID and Remark
      const existingIndex = state.cart.findIndex(
        (item) => item.menuItem.id === menuItem.id && item.remark === remark
      );

      if (existingIndex > -1) {
        const updatedCart = [...state.cart];
        updatedCart[existingIndex].quantity += quantity;
        return { cart: updatedCart };
      } else {
        return { cart: [...state.cart, { menuItem, quantity, remark }] };
      }
    });
  },

  removeFromCart: (menuItemId, remark) => {
    set((state) => ({
      cart: state.cart.filter(
        (item) => !(item.menuItem.id === menuItemId && item.remark === remark)
      ),
    }));
  },

  updateCartQuantity: (menuItemId, remark, quantity) => {
    set((state) => ({
      cart: state.cart.map((item) =>
        item.menuItem.id === menuItemId && item.remark === remark
          ? { ...item, quantity }
          : item
      ),
    }));
  },

  clearCart: () => {
    set({ cart: [], activeTableId: null });
  },

  submitOrder: async () => {
    const { cart, activeTableId } = get();
    if (!activeTableId || cart.length === 0) return null;

    set({ loading: true, error: null });
    try {
      const items = cart.map((item) => ({
        menuItemId: item.menuItem.id,
        quantity: item.quantity,
        remark: item.remark,
      }));

      const response = await api.post('/orders', {
        tableId: activeTableId,
        items,
      });

      set({ cart: [], activeTableId: null, loading: false });
      return response.data;
    } catch (err: any) {
      set({ error: 'Failed to submit order', loading: false });
      return null;
    }
  },

  processPayment: async (orderId, amount, method) => {
    set({ loading: true, error: null });
    try {
      await api.post('/payments', {
        orderId,
        amount,
        paymentMethod: method,
      });
      set({ loading: false });
      return true;
    } catch (err: any) {
      set({ error: 'Payment failed to process', loading: false });
      return false;
    }
  },
}));

export default usePosStore;

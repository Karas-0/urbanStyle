import { api } from './api';
import type { OrderWithItems, OrderStatus } from '../types';

interface ApiResponse<T> { success: boolean; data: T; }
interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: { total: number; page: number; pageSize: number; pageCount: number };
}

interface CreateOrderInput {
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  delivery_address: string;
  city: string;
  notes?: string;
  payment_method: string;
  session_id?: string;
  items: Array<{
    product_id: string;
    variant_id: string;
    quantity: number;
  }>;
}

interface OrderFilters {
  status?: OrderStatus;
  search?: string;
  page?: number;
  pageSize?: number;
}

export const orderApi = {
  create: async (input: CreateOrderInput): Promise<OrderWithItems> => {
    const { data } = await api.post<ApiResponse<OrderWithItems>>('/api/orders', input);
    return data.data;
  },

  getAll: async (filters: OrderFilters = {}): Promise<{
    orders: OrderWithItems[];
    meta: PaginatedResponse<OrderWithItems>['meta'];
  }> => {
    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.search) params.set('search', filters.search);
    if (filters.page) params.set('page', String(filters.page));
    if (filters.pageSize) params.set('pageSize', String(filters.pageSize));
    const { data } = await api.get<PaginatedResponse<OrderWithItems>>(`/api/orders?${params}`);
    return { orders: data.data, meta: data.meta };
  },

  getById: async (id: string): Promise<OrderWithItems> => {
    const { data } = await api.get<ApiResponse<OrderWithItems>>(`/api/orders/${id}`);
    return data.data;
  },

  updateStatus: async (id: string, status: OrderStatus): Promise<void> => {
    await api.patch(`/api/orders/${id}/status`, { status });
  },

  getStats: async (): Promise<Record<string, number>> => {
    const { data } = await api.get<ApiResponse<Record<string, number>>>('/api/orders/stats');
    return data.data;
  },

  getDashboardStats: async (): Promise<{
    totalProducts: number;
    totalOrders: number;
    pendingOrders: number;
    deliveredOrders: number;
    totalSales: number;
    lowStockProducts: number;
  }> => {
    const { data } = await api.get('/api/orders/dashboard');
    return data.data;
  },
};

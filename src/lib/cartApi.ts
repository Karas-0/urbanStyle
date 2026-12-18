import { api } from './api';
import type { CartItem } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface ApiResponse<T> { success: boolean; data: T; }

// Get or create a session ID for cart management
export function getSessionId(): string {
  let sessionId = localStorage.getItem('cart_session_id');
  if (!sessionId) {
    sessionId = uuidv4();
    localStorage.setItem('cart_session_id', sessionId);
  }
  return sessionId;
}

export const cartApi = {
  getCart: async (sessionId?: string): Promise<CartItem[]> => {
    const sid = sessionId ?? getSessionId();
    const { data } = await api.get<ApiResponse<CartItem[]>>(`/api/cart/${sid}`);
    return data.data;
  },

  addToCart: async (input: {
    product_id: string;
    variant_id: string;
    quantity: number;
  }): Promise<CartItem> => {
    const session_id = getSessionId();
    const { data } = await api.post<ApiResponse<CartItem>>('/api/cart', {
      session_id,
      ...input,
    });
    return data.data;
  },

  updateQuantity: async (cart_id: string, quantity: number): Promise<CartItem> => {
    const { data } = await api.put<ApiResponse<CartItem>>(`/api/cart/${cart_id}`, { quantity });
    return data.data;
  },

  removeItem: async (cart_id: string): Promise<void> => {
    await api.delete(`/api/cart/item/${cart_id}`);
  },

  clearCart: async (): Promise<void> => {
    const session_id = getSessionId();
    await api.delete(`/api/cart/clear/${session_id}`);
  },
};

import { api } from './api';
import type { Product, ProductWithDetails, ProductVariant, Category } from '../types';

interface ApiResponse<T> { success: boolean; data: T; }

interface ProductFilters {
  category?: string;
  gender?: string;
  featured?: boolean;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
}

export const productApi = {
  getAll: async (filters: ProductFilters = {}): Promise<Product[]> => {
    const params = new URLSearchParams();
    if (filters.category) params.set('category', filters.category);
    if (filters.gender) params.set('gender', filters.gender);
    if (filters.featured !== undefined) params.set('featured', String(filters.featured));
    if (filters.search) params.set('search', filters.search);
    if (filters.minPrice !== undefined) params.set('minPrice', String(filters.minPrice));
    if (filters.maxPrice !== undefined) params.set('maxPrice', String(filters.maxPrice));
    const { data } = await api.get<ApiResponse<Product[]>>(`/api/products?${params}`);
    return data.data;
  },

  getAllAdmin: async (filters: ProductFilters = {}): Promise<Product[]> => {
    const params = new URLSearchParams();
    if (filters.category) params.set('category', filters.category);
    if (filters.gender) params.set('gender', filters.gender);
    if (filters.featured !== undefined) params.set('featured', String(filters.featured));
    if (filters.search) params.set('search', filters.search);
    const { data } = await api.get<ApiResponse<Product[]>>(`/api/products/admin/all?${params}`);
    return data.data;
  },

  getById: async (id: string): Promise<ProductWithDetails> => {
    const { data } = await api.get<ApiResponse<ProductWithDetails>>(`/api/products/${id}`);
    return data.data;
  },

  getFeatured: async (): Promise<Product[]> => {
    const { data } = await api.get<ApiResponse<Product[]>>('/api/products/featured');
    return data.data;
  },

  create: async (formData: FormData): Promise<ProductWithDetails> => {
    const { data } = await api.post<ApiResponse<ProductWithDetails>>('/api/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  update: async (id: string, formData: FormData): Promise<ProductWithDetails> => {
    const { data } = await api.put<ApiResponse<ProductWithDetails>>(`/api/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/products/${id}`);
  },

  uploadImage: async (id: string, formData: FormData) => {
    const { data } = await api.post(`/api/products/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  deleteImage: async (id: string, imageId: string, imageUrl: string): Promise<void> => {
    await api.delete(`/api/products/${id}/images/${imageId}`, { data: { imageUrl } });
  },

  // Variants
  getVariants: async (id: string): Promise<ProductVariant[]> => {
    const { data } = await api.get<ApiResponse<ProductVariant[]>>(`/api/products/${id}/variants`);
    return data.data;
  },

  createVariant: async (id: string, variant: {
    size: string;
    color: string;
    sku?: string;
    stock_quantity: number;
    is_available?: boolean;
  }): Promise<ProductVariant> => {
    const { data } = await api.post<ApiResponse<ProductVariant>>(`/api/products/${id}/variants`, variant);
    return data.data;
  },

  updateVariant: async (id: string, variantId: string, updates: Partial<{
    size: string;
    color: string;
    sku: string;
    stock_quantity: number;
    is_available: boolean;
  }>): Promise<ProductVariant> => {
    const { data } = await api.put<ApiResponse<ProductVariant>>(`/api/products/${id}/variants/${variantId}`, updates);
    return data.data;
  },

  deleteVariant: async (id: string, variantId: string): Promise<void> => {
    await api.delete(`/api/products/${id}/variants/${variantId}`);
  },
};

export const categoryApi = {
  getAll: async (gender?: string): Promise<Category[]> => {
    const params = gender ? `?gender=${gender}` : '';
    const { data } = await api.get<ApiResponse<Category[]>>(`/api/categories${params}`);
    return data.data;
  },

  create: async (name: string, gender?: string): Promise<Category> => {
    const { data } = await api.post<ApiResponse<Category>>('/api/categories', { name, gender });
    return data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/categories/${id}`);
  },
};

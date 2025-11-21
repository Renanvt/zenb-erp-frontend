import { AxiosResponse } from 'axios';
import { createApi } from './api';

// Em desenvolvimento, usar proxy do Vite. Em produção, usar VITE_API_URL
const API_BASE_URL = import.meta.env.DEV
  ? ''
  : (import.meta.env.VITE_API_URL || 'http://localhost:3001');

export interface Product {
  id: string;
  companyId: string;
  name: string;
  description?: string | null;
  sku?: string | null;
  barcode?: string | null;
  price?: number | null;
  cost?: number | null;
  weight?: number | null;
  dimensions?: string | null;
  ncm?: string | null;
  cest?: string | null;
  origin?: number | null;
  category?: string | null;
  brand?: string | null;
  tags?: string[] | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedProductsResponse {
  data: Product[];
  pagination: PaginationMeta;
}

export interface ProductImage {
  id: string;
  url: string;
  createdAt: string;
}

// Tipos de sincronização (alinhados ao backend)
export type SyncStatusType = 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'ERROR' | 'CANCELLED'

export interface SyncEvent {
  id: string;
  integrationId: string;
  entityType: 'PRODUCT';
  entityId: string;
  action: string; // 'SYNC' | 'CREATE' | 'UPDATE' | 'DELETE'
  status: SyncStatusType;
  errorMessage?: string | null;
  payload?: any;
  createdAt: string;
}

export interface ProductSyncStatusResponse {
  integration: { id: string; active: boolean; type: string };
  statusCounts: {
    pending: number;
    processing: number;
    success: number;
    error: number;
    cancelled: number;
  };
  lastEvent: SyncEvent | null;
  recentEvents: SyncEvent[];
}

const api = createApi('/api/products');

export const productsService = {
  async list(params?: {
    page?: number;
    limit?: number;
    search?: string;
    active?: boolean;
    category?: string;
    brand?: string;
    tags?: string; // comma-separated
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<PaginatedProductsResponse> {
    const response = await api.get('/', {
      params: {
        ...params,
        active: params?.active !== undefined ? String(params.active) : undefined,
      },
    });
    const raw = response.data as any
    const payload = raw && raw.data ? raw.data : raw
    // Normaliza diferentes formatos do backend
    const products = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload?.products)
        ? payload.products
        : []
    const paginationSrc = payload?.pagination || raw?.pagination || {}
    const pagination: PaginationMeta = {
      page: Number(paginationSrc.page ?? params?.page ?? 1),
      limit: Number(paginationSrc.limit ?? params?.limit ?? 50),
      total: Number(paginationSrc.total ?? 0),
      totalPages: Number(paginationSrc.totalPages ?? paginationSrc.pages ?? (paginationSrc.total && (params?.limit ? Math.ceil(Number(paginationSrc.total) / Number(params?.limit)) : 1)) ?? 1),
      hasNext: Boolean(paginationSrc.hasNext ?? (paginationSrc.page && paginationSrc.total && params?.limit ? (Number(paginationSrc.page) * Number(params?.limit) < Number(paginationSrc.total)) : false)),
      hasPrev: Boolean(paginationSrc.hasPrev ?? (Number(paginationSrc.page ?? 1) > 1)),
    }
    return { data: products, pagination }
  },

  async getById(id: string): Promise<Product> {
    const response = await api.get(`/${id}`)
    const raw = response.data as any
    const payload = raw && raw.data ? raw.data : raw
    return (payload?.product ?? payload) as Product
  },

  async create(data: Partial<Product> & { name: string }): Promise<Product> {
    const response = await api.post('/', data)
    const raw = response.data as any
    const payload = raw && raw.data ? raw.data : raw
    return (payload?.product ?? payload) as Product
  },

  async update(id: string, data: Partial<Product>): Promise<Product> {
    const response = await api.put(`/${id}`, data)
    const raw = response.data as any
    const payload = raw && raw.data ? raw.data : raw
    return (payload?.product ?? payload) as Product
  },

  async delete(id: string): Promise<{ message: string }> {
    const response = await api.delete(`/${id}`);
    return response.data as { message: string };
  },

  // Status de sincronização de produto
  async getSyncStatus(id: string): Promise<ProductSyncStatusResponse> {
    const response = await api.get(`/${id}/sync-status`)
    return response.data as ProductSyncStatusResponse
  },

  // Acionar sincronização de produto
  async triggerSync(id: string): Promise<{ message: string; event: SyncEvent }> {
    const response = await api.post(`/${id}/sync`)
    return response.data as { message: string; event: SyncEvent }
  },

  // Imagens do produto
  async listImages(id: string): Promise<ProductImage[]> {
    const response = await api.get(`/${id}/images`)
    return response.data as ProductImage[]
  },

  async uploadImages(id: string, files: File[]): Promise<ProductImage[]> {
    const form = new FormData()
    for (const file of files) {
      form.append('files', file)
    }
    const response = await api.post(`/${id}/images`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data as ProductImage[]
  },

  async deleteImage(id: string, imageId: string): Promise<{ message: string }> {
    const response = await api.delete(`/${id}/images/${imageId}`)
    return response.data as { message: string }
  },
};

export default productsService;

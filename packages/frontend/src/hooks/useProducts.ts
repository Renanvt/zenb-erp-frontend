import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { productsService, type Product, type PaginatedProductsResponse } from '../services/products'

// Tipos de filtros
export interface ProductsFilters {
  page?: number
  limit?: number
  search?: string
  active?: boolean
  category?: string
  brand?: string
  tags?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

// Tipos de criação/atualização
export interface CreateProductData extends Partial<Product> {
  name: string
}

export interface UpdateProductData extends Partial<Product> {}

// Chaves do React Query
export const productsKeys = {
  all: ['products'] as const,
  lists: () => [...productsKeys.all, 'list'] as const,
  list: (filters: ProductsFilters = {}) => [...productsKeys.lists(), filters] as const,
  details: () => [...productsKeys.all, 'detail'] as const,
  detail: (id: string) => [...productsKeys.details(), id] as const,
}

// Hook principal para lista de produtos
export const useProducts = (filters: ProductsFilters = {}) => {
  const queryClient = useQueryClient()
  const [error, setError] = useState<string | null>(null)

  const {
    data: productsData,
    isLoading,
    error: queryError,
    refetch,
  } = useQuery<PaginatedProductsResponse>({
    queryKey: productsKeys.list(filters),
    queryFn: () => productsService.list(filters),
    staleTime: 5 * 60 * 1000, // 5 minutos
  })

  // Criar produto
  const createMutation = useMutation({
    mutationFn: (data: CreateProductData) => productsService.create(data),
    onSuccess: (createdProduct: Product) => {
      queryClient.invalidateQueries({ queryKey: productsKeys.lists() })
      queryClient.setQueryData(productsKeys.detail(createdProduct.id), createdProduct)
      setError(null)
    },
    onError: (err: any) => {
      setError(err?.response?.data?.message || err?.message || 'Erro ao criar produto')
    },
  })

  // Atualizar produto
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProductData }) =>
      productsService.update(id, data),
    onSuccess: (updatedProduct: Product) => {
      queryClient.invalidateQueries({ queryKey: productsKeys.lists() })
      queryClient.setQueryData(productsKeys.detail(updatedProduct.id), updatedProduct)
      setError(null)
    },
    onError: (err: any) => {
      setError(err?.response?.data?.message || err?.message || 'Erro ao atualizar produto')
    },
  })

  // Deletar (soft delete) produto
  const deleteMutation = useMutation({
    mutationFn: (id: string) => productsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productsKeys.lists() })
      setError(null)
    },
    onError: (err: any) => {
      setError(err?.response?.data?.message || err?.message || 'Erro ao deletar produto')
    },
  })

  const clearError = () => setError(null)

  return {
    products: productsData?.data ?? [],
    pagination: productsData?.pagination,
    isLoading,
    error: error || (queryError as Error | undefined)?.message,
    createProduct: createMutation.mutateAsync,
    updateProduct: updateMutation.mutateAsync,
    deleteProduct: deleteMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    refetch,
    clearError,
  }
}

// Hook para produto individual
export const useProduct = (id: string) => {
  const queryClient = useQueryClient()
  const [error, setError] = useState<string | null>(null)

  const {
    data: product,
    isLoading,
    error: queryError,
    refetch,
  } = useQuery<Product>({
    queryKey: productsKeys.detail(id),
    queryFn: () => productsService.getById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutos
  })

  const updateMutation = useMutation({
    mutationFn: (data: UpdateProductData) => productsService.update(id, data),
    onSuccess: (updatedProduct: Product) => {
      queryClient.invalidateQueries({ queryKey: productsKeys.lists() })
      queryClient.setQueryData(productsKeys.detail(id), updatedProduct)
      setError(null)
    },
    onError: (err: any) => {
      setError(err?.response?.data?.message || err?.message || 'Erro ao atualizar produto')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => productsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productsKeys.lists() })
      queryClient.removeQueries({ queryKey: productsKeys.detail(id) })
      setError(null)
    },
    onError: (err: any) => {
      setError(err?.response?.data?.message || err?.message || 'Erro ao deletar produto')
    },
  })

  const clearError = () => setError(null)

  return {
    product,
    isLoading,
    error: error || (queryError as Error | undefined)?.message,
    updateProduct: updateMutation.mutateAsync,
    deleteProduct: deleteMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    refetch,
    clearError,
  }
}
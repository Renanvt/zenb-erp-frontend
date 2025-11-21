import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import productsService, { ProductSyncStatusResponse, SyncEvent } from '../services/products'

export const productSyncKeys = {
  all: ['product-sync'] as const,
  status: (id: string) => [...productSyncKeys.all, 'status', id] as const,
}

export const useProductSyncStatus = (id?: string) => {
  const query = useQuery<ProductSyncStatusResponse>({
    queryKey: id ? productSyncKeys.status(id) : ['product-sync-disabled'],
    queryFn: () => productsService.getSyncStatus(id!),
    enabled: !!id,
    refetchInterval: 10_000, // atualiza a cada 10s para feedback de processamento
    staleTime: 5 * 60 * 1000,
  })

  return query
}

export const useTriggerProductSync = (id: string) => {
  const queryClient = useQueryClient()

  const mutation = useMutation<{ message: string; event: SyncEvent }>({
    mutationFn: () => productsService.triggerSync(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productSyncKeys.status(id) })
    },
  })

  return mutation
}
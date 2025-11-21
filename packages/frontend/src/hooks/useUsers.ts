import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { createApi } from '../services/api';

// Tipos para usuário
export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  cpf?: string;
  phone?: string;
  role: 'ADMIN' | 'MANAGER' | 'USER';
  active: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
  company: {
    id: string;
    name: string;
    cnpj?: string;
  };
  fullName?: string;
}

export interface CreateUserData {
  email: string;
  firstName?: string;
  lastName?: string;
  cpf?: string;
  phone?: string;
  role: 'ADMIN' | 'MANAGER' | 'USER';
  password: string;
  confirmPassword: string;
  companyId?: string;
  active?: boolean;
}

export interface UpdateUserData {
  email?: string;
  firstName?: string;
  lastName?: string;
  cpf?: string;
  phone?: string;
  role?: 'ADMIN' | 'MANAGER' | 'USER';
  password?: string;
  confirmPassword?: string;
  active?: boolean;
}

export interface UsersFilters {
  page?: number;
  limit?: number;
  search?: string;
  role?: 'ADMIN' | 'MANAGER' | 'USER';
  active?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedUsers {
  data: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface BulkUpdateData {
  userIds: string[];
  active: boolean;
}

// API functions
const api = createApi('/api/users');

const usersApi = {
  async getUsers(filters: UsersFilters = {}): Promise<PaginatedUsers> {
    const response = await api.get('/', {
      params: {
        ...filters,
        active: filters.active !== undefined ? String(filters.active) : undefined,
      },
    });
    return response.data as PaginatedUsers;
  },

  async getUser(id: string): Promise<User> {
    const response = await api.get(`/${id}`);
    return response.data as User;
  },

  async createUser(data: CreateUserData): Promise<User> {
    const response = await api.post('/', data);
    return response.data as User;
  },

  async updateUser(id: string, data: UpdateUserData): Promise<User> {
    const response = await api.put(`/${id}`, data);
    return response.data as User;
  },

  async deleteUser(id: string): Promise<void> {
    await api.delete(`/${id}`);
  },

  async bulkUpdateUsers(data: BulkUpdateData): Promise<{ count: number; message: string }> {
    const response = await api.patch('/bulk', data);
    return response.data as { count: number; message: string };
  },
};

// Query keys
export const usersKeys = {
  all: ['users'] as const,
  lists: () => [...usersKeys.all, 'list'] as const,
  list: (filters: UsersFilters) => [...usersKeys.lists(), filters] as const,
  details: () => [...usersKeys.all, 'detail'] as const,
  detail: (id: string) => [...usersKeys.details(), id] as const,
};

// Hook principal
export const useUsers = (filters: UsersFilters = {}) => {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  // Query para listar usuários
  const {
    data: usersData,
    isLoading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: usersKeys.list(filters),
    queryFn: () => usersApi.getUsers(filters),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  // Mutation para criar usuário
  const createMutation = useMutation({
    mutationFn: usersApi.createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.lists() });
      setError(null);
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  // Mutation para atualizar usuário
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserData }) =>
      usersApi.updateUser(id, data),
    onSuccess: (updatedUser) => {
      queryClient.invalidateQueries({ queryKey: usersKeys.lists() });
      queryClient.setQueryData(
        usersKeys.detail(updatedUser.id),
        updatedUser
      );
      setError(null);
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  // Mutation para deletar usuário
  const deleteMutation = useMutation({
    mutationFn: usersApi.deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.lists() });
      setError(null);
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  // Mutation para atualização em lote
  const bulkUpdateMutation = useMutation({
    mutationFn: usersApi.bulkUpdateUsers,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.lists() });
      setError(null);
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  // Função para limpar erro
  const clearError = () => setError(null);

  return {
    // Dados
    users: usersData?.data || [],
    pagination: usersData?.pagination,
    
    // Estados
    isLoading,
    error: error || queryError?.message,
    
    // Mutations
    createUser: createMutation.mutateAsync,
    updateUser: updateMutation.mutateAsync,
    deleteUser: deleteMutation.mutateAsync,
    bulkUpdateUsers: bulkUpdateMutation.mutateAsync,
    
    // Estados das mutations
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isBulkUpdating: bulkUpdateMutation.isPending,
    
    // Funções utilitárias
    refetch,
    clearError,
  };
};

// Hook para buscar usuário específico
export const useUser = (id: string) => {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  const {
    data: user,
    isLoading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: usersKeys.detail(id),
    queryFn: () => usersApi.getUser(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  // Mutation para atualizar usuário
  const updateMutation = useMutation({
    mutationFn: (data: UpdateUserData) => usersApi.updateUser(id, data),
    onSuccess: (updatedUser) => {
      queryClient.invalidateQueries({ queryKey: usersKeys.lists() });
      queryClient.setQueryData(
        usersKeys.detail(id),
        updatedUser
      );
      setError(null);
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  const clearError = () => setError(null);

  return {
    user,
    isLoading,
    error: error || queryError?.message,
    updateUser: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    refetch,
    clearError,
  };
};

// Utilitários para roles
export const roleLabels = {
  ADMIN: 'Administrador',
  MANAGER: 'Gerente',
  USER: 'Usuário',
};

export const roleColors = {
  ADMIN: 'bg-red-100 text-red-800',
  MANAGER: 'bg-yellow-100 text-yellow-800',
  USER: 'bg-green-100 text-green-800',
};

export const getRoleLabel = (role: User['role']): string => {
  return roleLabels[role] || role;
};

export const getRoleColor = (role: User['role']): string => {
  return roleColors[role] || 'bg-gray-100 text-gray-800';
};

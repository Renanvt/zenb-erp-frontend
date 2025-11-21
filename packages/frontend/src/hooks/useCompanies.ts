import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { createApi } from '../services/api';

// Tipos para empresa
export interface Company {
  id: string;
  name: string;
  cnpj?: string;
  razaoSocial?: string;
  nomeFantasia?: string;
  inscricaoEstadual?: string;
  inscricaoMunicipal?: string;
  email?: string;
  phone?: string;
  endereco?: {
    logradouro: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cidade: string;
    estado: string;
    cep: string;
  };
  logoUrl?: string;
  timezone: string;
  moeda: string;
  configuracoes: Record<string, any>;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    users: number;
    products: number;
    integrations: number;
  };
}

export interface CreateCompanyData {
  name: string;
  cnpj?: string;
  razaoSocial?: string;
  nomeFantasia?: string;
  inscricaoEstadual?: string;
  inscricaoMunicipal?: string;
  email?: string;
  phone?: string;
  endereco?: {
    logradouro: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cidade: string;
    estado: string;
    cep: string;
  };
  timezone?: string;
  moeda?: string;
  configuracoes?: Record<string, any>;
}

export interface UpdateCompanyData extends Partial<CreateCompanyData> {}

export interface CompaniesFilters {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedCompanies {
  data: Company[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// API functions
const api = createApi('/api/companies');

const companiesApi = {
  async getCompanies(filters: CompaniesFilters = {}): Promise<PaginatedCompanies> {
    const response = await api.get('/', { params: { ...filters } });
    return response.data as PaginatedCompanies;
  },

  async getCompany(id: string): Promise<Company> {
    const response = await api.get(`/${id}`);
    return response.data as Company;
  },

  async createCompany(data: CreateCompanyData): Promise<Company> {
    const response = await api.post('/', data);
    return response.data as Company;
  },

  async updateCompany(id: string, data: UpdateCompanyData): Promise<Company> {
    const response = await api.put(`/${id}`, data);
    return response.data as Company;
  },

  async deleteCompany(id: string): Promise<void> {
    await api.delete(`/${id}`);
  },

  async uploadLogo(id: string, file: File): Promise<{ logoUrl: string; company: Company }> {
    const formData = new FormData();
    formData.append('logo', file);
    const response = await api.post(`/${id}/logo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data as { logoUrl: string; company: Company };
  },
};

// Query keys
export const companiesKeys = {
  all: ['companies'] as const,
  lists: () => [...companiesKeys.all, 'list'] as const,
  list: (filters: CompaniesFilters) => [...companiesKeys.lists(), filters] as const,
  details: () => [...companiesKeys.all, 'detail'] as const,
  detail: (id: string) => [...companiesKeys.details(), id] as const,
};

// Hook principal
export const useCompanies = (filters: CompaniesFilters = {}) => {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  // Query para listar empresas
  const {
    data: companiesData,
    isLoading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: companiesKeys.list(filters),
    queryFn: () => companiesApi.getCompanies(filters),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  // Mutation para criar empresa
  const createMutation = useMutation({
    mutationFn: companiesApi.createCompany,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: companiesKeys.lists() });
      setError(null);
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  // Mutation para atualizar empresa
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCompanyData }) =>
      companiesApi.updateCompany(id, data),
    onSuccess: (updatedCompany) => {
      queryClient.invalidateQueries({ queryKey: companiesKeys.lists() });
      queryClient.setQueryData(
        companiesKeys.detail(updatedCompany.id),
        updatedCompany
      );
      setError(null);
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  // Mutation para deletar empresa
  const deleteMutation = useMutation({
    mutationFn: companiesApi.deleteCompany,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: companiesKeys.lists() });
      setError(null);
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  // Mutation para upload de logo
  const uploadLogoMutation = useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      companiesApi.uploadLogo(id, file),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: companiesKeys.lists() });
      queryClient.setQueryData(
        companiesKeys.detail(result.company.id),
        result.company
      );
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
    companies: companiesData?.data || [],
    pagination: companiesData?.pagination,
    
    // Estados
    isLoading,
    error: error || queryError?.message,
    
    // Mutations
    createCompany: createMutation.mutateAsync,
    updateCompany: updateMutation.mutateAsync,
    deleteCompany: deleteMutation.mutateAsync,
    uploadLogo: uploadLogoMutation.mutateAsync,
    
    // Estados das mutations
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isUploadingLogo: uploadLogoMutation.isPending,
    
    // Funções utilitárias
    refetch,
    clearError,
  };
};

// Hook para buscar empresa específica
export const useCompany = (id: string) => {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  const {
    data: company,
    isLoading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: companiesKeys.detail(id),
    queryFn: () => companiesApi.getCompany(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  // Mutation para atualizar empresa
  const updateMutation = useMutation({
    mutationFn: (data: UpdateCompanyData) => companiesApi.updateCompany(id, data),
    onSuccess: (updatedCompany) => {
      queryClient.invalidateQueries({ queryKey: companiesKeys.lists() });
      queryClient.setQueryData(
        companiesKeys.detail(id),
        updatedCompany
      );
      setError(null);
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  // Mutation para upload de logo
  const uploadLogoMutation = useMutation({
    mutationFn: (file: File) => companiesApi.uploadLogo(id, file),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: companiesKeys.lists() });
      queryClient.setQueryData(
        companiesKeys.detail(id),
        result.company
      );
      setError(null);
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  const clearError = () => setError(null);

  return {
    company,
    isLoading,
    error: error || queryError?.message,
    updateCompany: updateMutation.mutateAsync,
    uploadLogo: uploadLogoMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    isUploadingLogo: uploadLogoMutation.isPending,
    refetch,
    clearError,
  };
};

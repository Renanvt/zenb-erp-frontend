import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { createApi } from '../services/api';

// Tipos para configurações
export interface SystemSetting {
  id: string;
  key: string;
  value: any;
  category: string;
  createdAt: string;
  updatedAt: string;
}

export interface GroupedSettings {
  [category: string]: {
    [key: string]: any;
  };
}

export interface SettingsResponse {
  settings: GroupedSettings;
  raw: SystemSetting[];
}

export interface CreateSettingData {
  key: string;
  value: any;
  category: string;
}

export interface UpdateSettingData {
  key: string;
  value: any;
  category: string;
}

export interface MultipleSettingsData {
  settings: CreateSettingData[];
}

export interface BrazilianDefaults {
  config: {
    timezone: string;
    currency: string;
    locale: string;
    dateFormat: string;
    currencyFormat: any;
    states: Array<{ code: string; name: string }>;
  };
  timezones: Array<{ value: string; label: string }>;
  currencies: Array<{ value: string; label: string; symbol: string }>;
  dateFormats: Array<{ value: string; label: string }>;
}

// API functions
const api = createApi('/api/settings');

const settingsApi = {
  async getSettings(category?: string): Promise<SettingsResponse> {
    const response = await api.get('/', { params: { category } });
    return response.data as SettingsResponse;
  },

  async getSetting(key: string): Promise<SystemSetting> {
    const response = await api.get(`/${key}`);
    return response.data as SystemSetting;
  },

  async createOrUpdateSetting(data: CreateSettingData): Promise<SystemSetting> {
    const response = await api.post('/', data);
    return response.data as SystemSetting;
  },

  async updateSetting(key: string, data: Omit<UpdateSettingData, 'key'>): Promise<SystemSetting> {
    const response = await api.put(`/${key}`, data);
    return response.data as SystemSetting;
  },

  async updateMultipleSettings(data: MultipleSettingsData): Promise<{ settings: SystemSetting[]; message: string }> {
    const response = await api.post('/multiple', data);
    return response.data as { settings: SystemSetting[]; message: string };
  },

  async deleteSetting(key: string): Promise<void> {
    await api.delete(`/${key}`);
  },

  async getBrazilianDefaults(): Promise<BrazilianDefaults> {
    const response = await api.get('/defaults/brazilian');
    return response.data as BrazilianDefaults;
  },

  async resetToBrazilianDefaults(): Promise<{ settings: SystemSetting[]; message: string }> {
    const response = await api.post('/reset/brazilian');
    return response.data as { settings: SystemSetting[]; message: string };
  },

  async backupSettings(): Promise<Blob> {
    const response = await api.get('/backup', { responseType: 'blob' });
    return response.data as Blob;
  },

  async restoreSettings(settings: SystemSetting[]): Promise<{ settings: SystemSetting[]; message: string }> {
    const response = await api.post('/restore', { settings });
    return response.data as { settings: SystemSetting[]; message: string };
  },
};

// Query keys
export const settingsKeys = {
  all: ['settings'] as const,
  lists: () => [...settingsKeys.all, 'list'] as const,
  list: (category?: string) => [...settingsKeys.lists(), category] as const,
  details: () => [...settingsKeys.all, 'detail'] as const,
  detail: (key: string) => [...settingsKeys.details(), key] as const,
  defaults: () => [...settingsKeys.all, 'defaults'] as const,
  brazilianDefaults: () => [...settingsKeys.defaults(), 'brazilian'] as const,
};

// Hook principal
export const useSettings = (category?: string) => {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  // Query para listar configurações
  const {
    data: settingsData,
    isLoading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: settingsKeys.list(category),
    queryFn: () => settingsApi.getSettings(category),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  // Mutation para criar/atualizar configuração
  const upsertMutation = useMutation({
    mutationFn: settingsApi.createOrUpdateSetting,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.lists() });
      setError(null);
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  // Mutation para atualizar múltiplas configurações
  const updateMultipleMutation = useMutation({
    mutationFn: settingsApi.updateMultipleSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.lists() });
      setError(null);
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  // Mutation para deletar configuração
  const deleteMutation = useMutation({
    mutationFn: settingsApi.deleteSetting,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.lists() });
      setError(null);
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  // Mutation para resetar para padrões brasileiros
  const resetToBrazilianMutation = useMutation({
    mutationFn: settingsApi.resetToBrazilianDefaults,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.lists() });
      setError(null);
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  // Mutation para restaurar configurações
  const restoreMutation = useMutation({
    mutationFn: settingsApi.restoreSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.lists() });
      setError(null);
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  // Função para fazer backup
  const downloadBackup = async () => {
    try {
      const blob = await settingsApi.backupSettings();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `zenb-settings-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Erro ao fazer backup');
    }
  };

  // Função para limpar erro
  const clearError = () => setError(null);

  return {
    // Dados
    settings: settingsData?.settings || {},
    rawSettings: settingsData?.raw || [],
    
    // Estados
    isLoading,
    error: error || queryError?.message,
    
    // Mutations
    upsertSetting: upsertMutation.mutateAsync,
    updateMultipleSettings: updateMultipleMutation.mutateAsync,
    deleteSetting: deleteMutation.mutateAsync,
    resetToBrazilian: resetToBrazilianMutation.mutateAsync,
    restoreSettings: restoreMutation.mutateAsync,
    
    // Estados das mutations
    isUpserting: upsertMutation.isPending,
    isUpdatingMultiple: updateMultipleMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isResetting: resetToBrazilianMutation.isPending,
    isRestoring: restoreMutation.isPending,
    
    // Funções utilitárias
    refetch,
    downloadBackup,
    clearError,
  };
};

// Hook para buscar configuração específica
export const useSetting = (key: string) => {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  const {
    data: setting,
    isLoading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: settingsKeys.detail(key),
    queryFn: () => settingsApi.getSetting(key),
    enabled: !!key,
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  // Mutation para atualizar configuração
  const updateMutation = useMutation({
    mutationFn: (data: Omit<UpdateSettingData, 'key'>) => 
      settingsApi.updateSetting(key, data),
    onSuccess: (updatedSetting) => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.lists() });
      queryClient.setQueryData(
        settingsKeys.detail(key),
        updatedSetting
      );
      setError(null);
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  const clearError = () => setError(null);

  return {
    setting,
    isLoading,
    error: error || queryError?.message,
    updateSetting: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    refetch,
    clearError,
  };
};

// Hook para configurações brasileiras padrão
export const useBrazilianDefaults = () => {
  const {
    data: defaults,
    isLoading,
    error,
  } = useQuery({
    queryKey: settingsKeys.brazilianDefaults(),
    queryFn: settingsApi.getBrazilianDefaults,
    staleTime: 60 * 60 * 1000, // 1 hora (dados estáticos)
  });

  return {
    defaults,
    isLoading,
    error: error?.message,
  };
};

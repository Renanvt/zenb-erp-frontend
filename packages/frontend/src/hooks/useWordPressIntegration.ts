import { useState, useCallback, useEffect } from 'react';
import { wordpressApi } from '../services/wordpress-api';

interface Integration {
  id: string;
  company_id: string;
  type: 'WORDPRESS';
  name: string;
  config: {
    site_url: string;
    is_wordpress_com: boolean;
    woocommerce_detected: boolean;
    permissions: string[];
    last_test?: string;
    test_status?: 'success' | 'error' | 'pending';
    api_version?: string;
    has_valid_tokens: boolean;
    tokens_expire_at?: string;
  };
  active: boolean;
  last_sync: string | null;
  created_at: string;
  updated_at: string;
}

interface TestResult {
  success: boolean;
  message: string;
  details?: {
    api_reachable: boolean;
    authentication_valid: boolean;
    permissions_verified: string[];
    woocommerce_detected: boolean;
    ssl_valid: boolean;
    response_time_ms: number;
    api_version: string;
    wp_version?: string;
    errors?: string[];
    warnings?: string[];
  };
  error?: string;
}

interface IntegrationLog {
  id: string;
  timestamp: string;
  event: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  data?: Record<string, any>;
}

interface CreateIntegrationData {
  name: string;
  site_url: string;
  oauth_client_id: string;
  oauth_client_secret: string;
  auto_sync_enabled?: boolean;
  sync_frequency?: 'manual' | 'hourly' | 'daily' | 'weekly';
}

interface UpdateIntegrationData {
  name?: string;
  config?: Partial<CreateIntegrationData>;
  active?: boolean;
}

export const useWordPressIntegration = () => {
  const [integration, setIntegration] = useState<Integration | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [logs, setLogs] = useState<IntegrationLog[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);

  // Carrega status da integração
  const refreshStatus = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await wordpressApi.getStatus();
      
      if (response.success && response.data) {
        setIntegration(response.data);
      } else {
        setIntegration(null);
      }
    } catch (err) {
      console.error('Erro ao carregar status:', err);
      setError('Erro ao carregar status da integração');
      setIntegration(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Cria nova integração
  const createIntegration = useCallback(async (data: CreateIntegrationData) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await wordpressApi.configure(data);
      
      if (response.success && response.data) {
        setIntegration(response.data);
        return response.data;
      } else {
        throw new Error(response.message || 'Erro ao criar integração');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar integração';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Atualiza integração existente
  const updateIntegration = useCallback(async (id: string, data: UpdateIntegrationData) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await wordpressApi.update(id, data);
      
      if (response.success && response.data) {
        setIntegration(response.data);
        return response.data;
      } else {
        throw new Error(response.message || 'Erro ao atualizar integração');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar integração';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Testa conectividade
  const testConnection = useCallback(async (testData: { site_url: string; access_token?: string }) => {
    try {
      setIsTestingConnection(true);
      setError(null);
      
      const response = await wordpressApi.testConnection(testData);
      
      if (response.success && response.data) {
        setTestResult(response.data);
        return response.data;
      } else {
        const errorResult: TestResult = {
          success: false,
          message: response.message || 'Erro no teste de conectividade',
          error: response.message
        };
        setTestResult(errorResult);
        return errorResult;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro no teste de conectividade';
      const errorResult: TestResult = {
        success: false,
        message: errorMessage,
        error: errorMessage
      };
      setTestResult(errorResult);
      setError(errorMessage);
      return errorResult;
    } finally {
      setIsTestingConnection(false);
    }
  }, []);

  // Remove integração
  const deleteIntegration = useCallback(async (id: string) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await wordpressApi.delete(id);
      
      if (response.success) {
        setIntegration(null);
        setTestResult(null);
        setLogs([]);
        return true;
      } else {
        throw new Error(response.message || 'Erro ao remover integração');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao remover integração';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Carrega logs
  const loadLogs = useCallback(async (params?: {
    page?: number;
    limit?: number;
    level?: 'info' | 'warn' | 'error';
    event_type?: string;
  }) => {
    try {
      setIsLoadingLogs(true);
      setError(null);
      
      const response = await wordpressApi.getLogs(params);
      
      if (response.success && response.data) {
        if (params?.page && params.page > 1) {
          // Adiciona aos logs existentes (paginação)
          setLogs(prev => [...prev, ...((response.data?.logs) ?? [])]);
        } else {
          // Substitui logs (primeira página)
          setLogs(response.data?.logs ?? []);
        }
        return response.data;
      } else {
        throw new Error(response.message || 'Erro ao carregar logs');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar logs';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoadingLogs(false);
    }
  }, []);

  // Inicia processo OAuth
  const startOAuthFlow = useCallback(async (integrationId?: string) => {
    try {
      if (!integration && !integrationId) {
        throw new Error('Integração não encontrada');
      }

      const id = integrationId || integration?.id;
      if (!id) {
        throw new Error('ID da integração não disponível');
      }

      // Gera URL de autorização OAuth
      const authUrl = await wordpressApi.getOAuthUrl(id);
      
      if (authUrl) {
        // Redireciona para autorização
        window.location.href = authUrl;
      } else {
        throw new Error('Erro ao gerar URL de autorização');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro no processo OAuth';
      setError(errorMessage);
      throw err;
    }
  }, [integration]);

  // Processa callback OAuth
  const handleOAuthCallback = useCallback(async (code: string, state: string) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await wordpressApi.handleOAuthCallback({ code, state });
      
      if (response.success) {
        // Recarrega status da integração
        await refreshStatus();
        return true;
      } else {
        throw new Error(response.message || 'Erro no callback OAuth');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro no callback OAuth';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [refreshStatus]);

  // Renova tokens OAuth
  const refreshTokens = useCallback(async (integrationId?: string) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const id = integrationId || integration?.id;
      if (!id) {
        throw new Error('ID da integração não disponível');
      }

      const response = await wordpressApi.refreshTokens(id);
      
      if (response.success) {
        // Recarrega status da integração
        await refreshStatus();
        return true;
      } else {
        throw new Error(response.message || 'Erro ao renovar tokens');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao renovar tokens';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [integration, refreshStatus]);

  // Limpa erro
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Limpa resultado do teste
  const clearTestResult = useCallback(() => {
    setTestResult(null);
  }, []);

  // Carrega logs automaticamente quando integração muda
  useEffect(() => {
    if (integration) {
      loadLogs().catch(console.error);
    }
  }, [integration, loadLogs]);

  return {
    // Estado
    integration,
    isLoading,
    error,
    testResult,
    isTestingConnection,
    logs,
    isLoadingLogs,

    // Ações
    refreshStatus,
    createIntegration,
    updateIntegration,
    deleteIntegration,
    testConnection,
    loadLogs,
    startOAuthFlow,
    handleOAuthCallback,
    refreshTokens,
    clearError,
    clearTestResult,

    // Utilitários
    hasIntegration: !!integration,
    isActive: integration?.active ?? false,
    hasValidTokens: integration?.config.has_valid_tokens ?? false,
    needsOAuth: integration && !integration.config.has_valid_tokens,
    lastSync: integration?.last_sync,
    siteUrl: integration?.config.site_url,
    isWordPressCom: integration?.config.is_wordpress_com ?? false,
    hasWooCommerce: integration?.config.woocommerce_detected ?? false,
    permissions: integration?.config.permissions ?? []
  };
};

export default useWordPressIntegration;
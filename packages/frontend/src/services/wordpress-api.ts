import axios, { AxiosResponse } from 'axios';
import { createApi } from './api';

// Tipos de resposta da API
interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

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

interface LogsResponse {
  logs: IntegrationLog[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

const api = createApi('/api/integrations/wordpress');

export const wordpressApi = {
  /**
   * Configura nova integração WordPress
   */
  async configure(data: {
    name: string;
    site_url: string;
    oauth_client_id: string;
    oauth_client_secret: string;
    auto_sync_enabled?: boolean;
    sync_frequency?: 'manual' | 'hourly' | 'daily' | 'weekly';
  }): Promise<ApiResponse<Integration>> {
    try {
      const response = await api.post('/configure', data);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return error.response.data;
      }
      throw new Error('Erro de conexão com o servidor');
    }
  },

  /**
   * Testa conectividade com WordPress
   */
  async testConnection(data: {
    site_url: string;
    access_token?: string;
    test_woocommerce?: boolean;
    test_permissions?: boolean;
  }): Promise<ApiResponse<TestResult>> {
    try {
      const response = await api.get('/test', { params: data });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return error.response.data;
      }
      throw new Error('Erro de conexão com o servidor');
    }
  },

  /**
   * Obtém status da integração WordPress
   */
  async getStatus(): Promise<ApiResponse<Integration>> {
    try {
      const response = await api.get('/status');
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return error.response.data;
      }
      throw new Error('Erro de conexão com o servidor');
    }
  },

  /**
   * Atualiza configuração da integração
   */
  async update(id: string, data: {
    name?: string;
    config?: {
      site_url?: string;
      oauth_client_id?: string;
      oauth_client_secret?: string;
      auto_sync_enabled?: boolean;
      sync_frequency?: 'manual' | 'hourly' | 'daily' | 'weekly';
    };
    active?: boolean;
  }): Promise<ApiResponse<Integration>> {
    try {
      const response = await api.put(`/${id}`, data);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return error.response.data;
      }
      throw new Error('Erro de conexão com o servidor');
    }
  },

  /**
   * Remove integração WordPress
   */
  async delete(id: string): Promise<ApiResponse> {
    try {
      const response = await api.delete(`/${id}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return error.response.data;
      }
      throw new Error('Erro de conexão com o servidor');
    }
  },

  /**
   * Obtém logs da integração
   */
  async getLogs(params?: {
    page?: number;
    limit?: number;
    level?: 'info' | 'warn' | 'error';
    event_type?: string;
    start_date?: string;
    end_date?: string;
    search?: string;
  }): Promise<ApiResponse<LogsResponse>> {
    try {
      const response = await api.get('/logs', { params });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return error.response.data;
      }
      throw new Error('Erro de conexão com o servidor');
    }
  },

  /**
   * Processa callback OAuth
   */
  async handleOAuthCallback(data: {
    code: string;
    state: string;
    integration_id?: string;
  }): Promise<ApiResponse> {
    try {
      const response = await api.post('/oauth/callback', data);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return error.response.data;
      }
      throw new Error('Erro de conexão com o servidor');
    }
  },

  /**
   * Gera URL de autorização OAuth
   */
  async getOAuthUrl(integrationId: string): Promise<string | null> {
    try {
      // Esta seria uma implementação mais complexa que geraria a URL OAuth
      // Por enquanto, retorna uma URL de exemplo
      const baseUrl = window.location.origin;
      const redirectUri = `${baseUrl}/integrations/wordpress/callback`;
      
      // Em uma implementação real, isso seria feito no backend
      return `https://public-api.wordpress.com/oauth2/authorize?response_type=code&client_id=CLIENT_ID&redirect_uri=${encodeURIComponent(redirectUri)}&scope=read%20write&state=${integrationId}`;
    } catch (error) {
      console.error('Erro ao gerar URL OAuth:', error);
      return null;
    }
  },

  /**
   * Renova tokens OAuth
   */
  async refreshTokens(integrationId: string): Promise<ApiResponse> {
    try {
      const response = await api.post('/oauth/refresh', {
        integration_id: integrationId,
        force_refresh: true
      });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return error.response.data;
      }
      throw new Error('Erro de conexão com o servidor');
    }
  },

  /**
   * Inicia sincronização manual
   */
  async startSync(integrationId: string, options?: {
    entities?: string[];
    force?: boolean;
  }): Promise<ApiResponse> {
    try {
      const response = await api.post(`/${integrationId}/sync`, options);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return error.response.data;
      }
      throw new Error('Erro de conexão com o servidor');
    }
  },

  /**
   * Obtém status de sincronização
   */
  async getSyncStatus(integrationId: string): Promise<ApiResponse> {
    try {
      const response = await api.get(`/${integrationId}/sync/status`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return error.response.data;
      }
      throw new Error('Erro de conexão com o servidor');
    }
  },

  /**
   * Cancela sincronização em andamento
   */
  async cancelSync(integrationId: string): Promise<ApiResponse> {
    try {
      const response = await api.post(`/${integrationId}/sync/cancel`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return error.response.data;
      }
      throw new Error('Erro de conexão com o servidor');
    }
  },

  /**
   * Valida configuração WordPress
   */
  async validateConfig(data: {
    site_url: string;
    oauth_client_id: string;
    oauth_client_secret: string;
  }): Promise<ApiResponse> {
    try {
      const response = await api.post('/validate', data);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return error.response.data;
      }
      throw new Error('Erro de conexão com o servidor');
    }
  },

  /**
   * Obtém informações do site WordPress
   */
  async getSiteInfo(siteUrl: string): Promise<ApiResponse> {
    try {
      const response = await api.get('/site-info', {
        params: { site_url: siteUrl }
      });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return error.response.data;
      }
      throw new Error('Erro de conexão com o servidor');
    }
  },

  /**
   * Testa webhook WordPress
   */
  async testWebhook(integrationId: string): Promise<ApiResponse> {
    try {
      const response = await api.post(`/${integrationId}/webhook/test`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return error.response.data;
      }
      throw new Error('Erro de conexão com o servidor');
    }
  }
};

export default wordpressApi;
// ============================================================================
// WORDPRESS INTEGRATION TYPES - FRONTEND
// ============================================================================

/**
 * Configuração da integração WordPress (versão pública - sem dados sensíveis)
 */
export interface WordPressIntegrationConfig {
  site_url: string;
  api_endpoint?: string;
  oauth_client_id: string;
  is_wordpress_com: boolean;
  woocommerce_detected: boolean;
  permissions: string[];
  last_test?: string;
  test_status?: 'success' | 'error' | 'pending';
  api_version?: string;
  has_valid_tokens: boolean;
  tokens_expire_at?: string;
  auto_sync_enabled?: boolean;
  sync_frequency?: 'manual' | 'hourly' | 'daily' | 'weekly';
  site_info?: WordPressSiteInfo;
}

/**
 * Informações do site WordPress
 */
export interface WordPressSiteInfo {
  name: string;
  description: string;
  url: string;
  admin_email: string;
  timezone_string: string;
  date_format: string;
  time_format: string;
  start_of_week: number;
  language: string;
  wp_version: string;
  multisite: boolean;
}

/**
 * Integração WordPress completa
 */
export interface WordPressIntegration {
  id: string;
  company_id: string;
  type: 'WORDPRESS';
  name: string;
  config: WordPressIntegrationConfig;
  active: boolean;
  last_sync: string | null;
  created_at: string;
  updated_at: string;
  sync_status?: WordPressSyncStatus;
}

/**
 * Status de sincronização
 */
export interface WordPressSyncStatus {
  last_sync: string | null;
  next_sync: string | null;
  sync_frequency: 'manual' | 'hourly' | 'daily' | 'weekly';
  auto_sync_enabled: boolean;
  sync_in_progress: boolean;
  last_sync_duration_ms: number | null;
  total_synced_items: number;
  failed_items: number;
  last_error: string | null;
  entities_synced: string[];
}

/**
 * Resultado de teste de conectividade
 */
export interface WordPressTestResult {
  success: boolean;
  message: string;
  timestamp?: string;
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
    site_info?: Partial<WordPressSiteInfo>;
  };
  error?: string;
}

/**
 * Log de integração
 */
export interface WordPressIntegrationLog {
  id: string;
  integration_id: string;
  timestamp: string;
  event: WordPressEventType;
  level: 'info' | 'warn' | 'error';
  message: string;
  data?: Record<string, any>;
  user_id?: string;
  ip_address?: string;
}

/**
 * Tipos de eventos de integração
 */
export type WordPressEventType = 
  | 'connection_test'
  | 'oauth_authorization'
  | 'oauth_token_refresh'
  | 'api_request'
  | 'sync_started'
  | 'sync_completed'
  | 'sync_failed'
  | 'configuration_updated'
  | 'integration_activated'
  | 'integration_deactivated'
  | 'error_occurred'
  | 'webhook_received'
  | 'data_imported'
  | 'data_exported';

/**
 * Dados para criação de integração
 */
export interface CreateWordPressIntegrationData {
  name: string;
  site_url: string;
  oauth_client_id: string;
  oauth_client_secret: string;
  auto_sync_enabled?: boolean;
  sync_frequency?: 'manual' | 'hourly' | 'daily' | 'weekly';
}

/**
 * Dados para atualização de integração
 */
export interface UpdateWordPressIntegrationData {
  name?: string;
  config?: {
    site_url?: string;
    oauth_client_id?: string;
    oauth_client_secret?: string;
    auto_sync_enabled?: boolean;
    sync_frequency?: 'manual' | 'hourly' | 'daily' | 'weekly';
  };
  active?: boolean;
}

/**
 * Parâmetros para teste de conectividade
 */
export interface WordPressTestParams {
  site_url: string;
  access_token?: string;
  test_woocommerce?: boolean;
  test_permissions?: boolean;
  timeout_ms?: number;
}

/**
 * Parâmetros para busca de logs
 */
export interface WordPressLogParams {
  page?: number;
  limit?: number;
  level?: 'info' | 'warn' | 'error';
  event_type?: WordPressEventType;
  start_date?: string;
  end_date?: string;
  search?: string;
}

/**
 * Resposta de logs paginada
 */
export interface WordPressLogsResponse {
  logs: WordPressIntegrationLog[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

/**
 * Dados do callback OAuth
 */
export interface WordPressOAuthCallbackData {
  code: string;
  state: string;
  integration_id?: string;
  error?: string;
  error_description?: string;
}

/**
 * Configuração de sincronização
 */
export interface WordPressSyncConfig {
  auto_sync_enabled: boolean;
  sync_frequency: 'manual' | 'hourly' | 'daily' | 'weekly';
  sync_entities: ('products' | 'inventory' | 'orders' | 'customers' | 'categories')[];
  conflict_resolution: 'wordpress_wins' | 'zenb_wins' | 'manual';
  batch_size: number;
  retry_attempts: number;
  retry_delay_ms: number;
}

/**
 * Opções de sincronização
 */
export interface WordPressSyncOptions {
  entities?: string[];
  force?: boolean;
  dry_run?: boolean;
  batch_size?: number;
}

/**
 * Estado do formulário de configuração
 */
export interface WordPressFormState {
  name: string;
  site_url: string;
  oauth_client_id: string;
  oauth_client_secret: string;
  api_endpoint?: string;
  auto_sync_enabled: boolean;
  sync_frequency: 'manual' | 'hourly' | 'daily' | 'weekly';
}

/**
 * Validação de formulário
 */
export interface WordPressFormErrors {
  name?: string;
  site_url?: string;
  oauth_client_id?: string;
  oauth_client_secret?: string;
  api_endpoint?: string;
  general?: string;
}

/**
 * Estado da UI
 */
export interface WordPressUIState {
  isLoading: boolean;
  isTestingConnection: boolean;
  isLoadingLogs: boolean;
  isSyncing: boolean;
  showAdvancedSettings: boolean;
  activeTab: 'config' | 'status' | 'logs' | 'sync';
  error: string | null;
  successMessage: string | null;
}

/**
 * Métricas da integração
 */
export interface WordPressMetrics {
  total_api_calls: number;
  successful_api_calls: number;
  failed_api_calls: number;
  average_response_time: number;
  last_24h_calls: number;
  uptime_percentage: number;
  data_transferred_mb: number;
  sync_success_rate: number;
}

/**
 * Configuração de webhook
 */
export interface WordPressWebhookConfig {
  enabled: boolean;
  url: string;
  secret: string;
  events: string[];
  retry_attempts: number;
  timeout_ms: number;
}

/**
 * Dados de webhook recebido
 */
export interface WordPressWebhookData {
  event: string;
  data: Record<string, any>;
  signature: string;
  timestamp: string;
  site_url: string;
  verified: boolean;
}

// ============================================================================
// TYPE GUARDS
// ============================================================================

/**
 * Verifica se é uma integração WordPress
 */
export function isWordPressIntegration(integration: any): integration is WordPressIntegration {
  return (
    integration &&
    typeof integration === 'object' &&
    integration.type === 'WORDPRESS' &&
    typeof integration.config === 'object' &&
    typeof integration.config.site_url === 'string'
  );
}

/**
 * Verifica se é um resultado de teste válido
 */
export function isWordPressTestResult(result: any): result is WordPressTestResult {
  return (
    result &&
    typeof result === 'object' &&
    typeof result.success === 'boolean' &&
    typeof result.message === 'string'
  );
}

/**
 * Verifica se é um log de integração válido
 */
export function isWordPressLog(log: any): log is WordPressIntegrationLog {
  return (
    log &&
    typeof log === 'object' &&
    typeof log.id === 'string' &&
    typeof log.timestamp === 'string' &&
    typeof log.event === 'string' &&
    ['info', 'warn', 'error'].includes(log.level)
  );
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

/**
 * Configuração WordPress sem dados sensíveis
 */
export type WordPressConfigSafe = Omit<WordPressIntegrationConfig, 'oauth_client_secret'>;

/**
 * Dados mínimos para criação de integração
 */
export type WordPressIntegrationMinimal = Pick<CreateWordPressIntegrationData, 'name' | 'site_url'>;

/**
 * Status simplificado da integração
 */
export type WordPressIntegrationStatus = 'connected' | 'error' | 'pending' | 'inactive';

/**
 * Nível de log
 */
export type WordPressLogLevel = 'info' | 'warn' | 'error';

/**
 * Frequência de sincronização
 */
export type WordPressSyncFrequency = 'manual' | 'hourly' | 'daily' | 'weekly';

/**
 * Entidades sincronizáveis
 */
export type WordPressSyncEntity = 'products' | 'inventory' | 'orders' | 'customers' | 'categories';

/**
 * Estratégia de resolução de conflitos
 */
export type WordPressConflictResolution = 'wordpress_wins' | 'zenb_wins' | 'manual';

export default {
  isWordPressIntegration,
  isWordPressTestResult,
  isWordPressLog
};
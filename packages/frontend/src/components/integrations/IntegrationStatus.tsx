import React from 'react';
import { 
  CheckCircle, 
  AlertCircle, 
  XCircle, 
  Clock, 
  Globe, 
  Shield, 
  Zap,
  Activity,
  Calendar,
  Users,
  ShoppingCart
} from 'lucide-react';

interface Integration {
  id: string;
  name: string;
  type: string;
  active: boolean;
  last_sync: string | null;
  config: {
    site_url: string;
    is_wordpress_com: boolean;
    woocommerce_detected: boolean;
    permissions: string[];
    last_test?: string;
    test_status?: 'success' | 'error' | 'pending';
    api_version?: string;
  };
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
  };
}

interface IntegrationStatusProps {
  integration: Integration;
  testResult?: TestResult | null;
  detailed?: boolean;
  className?: string;
}

export const IntegrationStatus: React.FC<IntegrationStatusProps> = ({
  integration,
  testResult,
  detailed = false,
  className = ''
}) => {
  const getOverallStatus = () => {
    if (!integration.active) {
      return { status: 'inactive', label: 'Inativa', color: 'gray' };
    }
    
    if (testResult) {
      return testResult.success 
        ? { status: 'connected', label: 'Conectada', color: 'green' }
        : { status: 'error', label: 'Erro de Conexão', color: 'red' };
    }
    
    if (integration.config.test_status === 'success') {
      return { status: 'connected', label: 'Conectada', color: 'green' };
    }
    
    if (integration.config.test_status === 'error') {
      return { status: 'error', label: 'Erro de Conexão', color: 'red' };
    }
    
    return { status: 'pending', label: 'Pendente', color: 'yellow' };
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'inactive':
        return <AlertCircle className="h-5 w-5 text-gray-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string, label: string, color: string) => {
    const colorClasses = {
      green: 'bg-green-100 text-green-800 border-green-200',
      red: 'bg-red-100 text-red-800 border-red-200',
      yellow: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      gray: 'bg-gray-100 text-gray-800 border-gray-200'
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorClasses[color as keyof typeof colorClasses]}`}>
        {getStatusIcon(status)}
        <span className="ml-1">{label}</span>
      </span>
    );
  };

  const formatLastSync = (lastSync: string | null) => {
    if (!lastSync) return 'Nunca';
    
    const date = new Date(lastSync);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffDays > 0) {
      return `${diffDays} dia${diffDays > 1 ? 's' : ''} atrás`;
    } else if (diffHours > 0) {
      return `${diffHours} hora${diffHours > 1 ? 's' : ''} atrás`;
    } else {
      return 'Há poucos minutos';
    }
  };

  const overallStatus = getOverallStatus();

  if (!detailed) {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        {getStatusBadge(overallStatus.status, overallStatus.label, overallStatus.color)}
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Status Geral */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900">
            {integration.name}
          </h3>
          <div className="flex items-center space-x-2 mt-1">
            {getStatusBadge(overallStatus.status, overallStatus.label, overallStatus.color)}
            <span className="text-sm text-gray-500">
              {integration.config.is_wordpress_com ? 'WordPress.com' : 'Self-hosted'}
            </span>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-sm text-gray-500">Última sincronização</div>
          <div className="text-sm font-medium text-gray-900">
            {formatLastSync(integration.last_sync)}
          </div>
        </div>
      </div>

      {/* Informações do Site */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Globe className="h-4 w-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Site</span>
          </div>
          <div className="pl-6">
            <a 
              href={integration.config.site_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-600 hover:text-blue-800 underline"
            >
              {integration.config.site_url}
            </a>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Shield className="h-4 w-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Permissões</span>
          </div>
          <div className="pl-6">
            <div className="flex flex-wrap gap-1">
              {integration.config.permissions.map((permission, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                >
                  {permission}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recursos Detectados */}
      <div>
        <div className="flex items-center space-x-2 mb-3">
          <Zap className="h-4 w-4 text-gray-400" />
          <span className="text-sm font-medium text-gray-700">Recursos Detectados</span>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className={`p-3 rounded-lg border ${
            integration.config.woocommerce_detected 
              ? 'bg-green-50 border-green-200' 
              : 'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex items-center space-x-2">
              <ShoppingCart className={`h-4 w-4 ${
                integration.config.woocommerce_detected ? 'text-green-500' : 'text-gray-400'
              }`} />
              <span className="text-sm font-medium">WooCommerce</span>
            </div>
            <div className="text-xs text-gray-600 mt-1">
              {integration.config.woocommerce_detected ? 'Detectado' : 'Não detectado'}
            </div>
          </div>

          <div className="p-3 rounded-lg border bg-blue-50 border-blue-200">
            <div className="flex items-center space-x-2">
              <Activity className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">REST API</span>
            </div>
            <div className="text-xs text-gray-600 mt-1">
              {integration.config.api_version || 'v2'}
            </div>
          </div>

          <div className="p-3 rounded-lg border bg-purple-50 border-purple-200">
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4 text-purple-500" />
              <span className="text-sm font-medium">OAuth</span>
            </div>
            <div className="text-xs text-gray-600 mt-1">
              Configurado
            </div>
          </div>

          <div className="p-3 rounded-lg border bg-orange-50 border-orange-200">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-orange-500" />
              <span className="text-sm font-medium">Sync</span>
            </div>
            <div className="text-xs text-gray-600 mt-1">
              Manual
            </div>
          </div>
        </div>
      </div>

      {/* Detalhes do Último Teste */}
      {(testResult || integration.config.last_test) && (
        <div>
          <div className="flex items-center space-x-2 mb-3">
            <Activity className="h-4 w-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Último Teste de Conectividade</span>
          </div>
          
          <div className={`p-4 rounded-lg border ${
            (testResult?.success || integration.config.test_status === 'success')
              ? 'bg-green-50 border-green-200'
              : 'bg-red-50 border-red-200'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {(testResult?.success || integration.config.test_status === 'success') ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-500" />
                )}
                <span className={`font-medium ${
                  (testResult?.success || integration.config.test_status === 'success')
                    ? 'text-green-800'
                    : 'text-red-800'
                }`}>
                  {testResult?.message || 
                   (integration.config.test_status === 'success' ? 'Conexão bem-sucedida' : 'Falha na conexão')}
                </span>
              </div>
              
              <span className="text-xs text-gray-500">
                {integration.config.last_test 
                  ? new Date(integration.config.last_test).toLocaleString('pt-BR')
                  : 'Agora'
                }
              </span>
            </div>

            {testResult?.details && (
              <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                <div className="flex items-center space-x-1">
                  <div className={`w-2 h-2 rounded-full ${
                    testResult.details.api_reachable ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                  <span>API</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className={`w-2 h-2 rounded-full ${
                    testResult.details.authentication_valid ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                  <span>Auth</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className={`w-2 h-2 rounded-full ${
                    testResult.details.ssl_valid ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                  <span>SSL</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock className="h-3 w-3 text-gray-400" />
                  <span>{testResult.details.response_time_ms}ms</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default IntegrationStatus;
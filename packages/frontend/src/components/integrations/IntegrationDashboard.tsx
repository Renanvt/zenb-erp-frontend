import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  TrendingUp, 
  TrendingDown,
  Zap,
  Globe,
  Database,
  RefreshCw
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { LoadingSpinner } from '../ui/LoadingSpinner';

interface IntegrationMetrics {
  total_events: number;
  events_by_type: Record<string, number>;
  events_by_level: Record<'info' | 'warn' | 'error', number>;
  average_response_time: number;
  error_rate: number;
  most_common_errors: Array<{ message: string; count: number }>;
  uptime_percentage: number;
  last_24h_events: number;
  sync_success_rate: number;
}

interface IntegrationHealth {
  status: 'healthy' | 'warning' | 'critical';
  last_check: string;
  response_time: number;
  issues: string[];
  recommendations: string[];
}

interface IntegrationDashboardProps {
  integrationId: string;
  className?: string;
}

export const IntegrationDashboard: React.FC<IntegrationDashboardProps> = ({
  integrationId,
  className = ''
}) => {
  const [metrics, setMetrics] = useState<IntegrationMetrics | null>(null);
  const [health, setHealth] = useState<IntegrationHealth | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Simula carregamento de métricas
  useEffect(() => {
    loadMetrics();
    loadHealth();
    
    // Atualiza a cada 30 segundos
    const interval = setInterval(() => {
      loadMetrics();
      loadHealth();
    }, 30000);

    return () => clearInterval(interval);
  }, [integrationId]);

  const loadMetrics = async () => {
    try {
      // Em uma implementação real, isso seria uma chamada à API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMetrics({
        total_events: 1247,
        events_by_type: {
          'connection_test': 45,
          'oauth_authorization': 8,
          'oauth_token_refresh': 12,
          'api_request': 980,
          'sync_started': 25,
          'sync_completed': 23,
          'sync_failed': 2,
          'configuration_updated': 6,
          'error_occurred': 8
        },
        events_by_level: {
          info: 1180,
          warn: 52,
          error: 15
        },
        average_response_time: 285,
        error_rate: 0.012,
        most_common_errors: [
          { message: 'Connection timeout', count: 5 },
          { message: 'Rate limit exceeded', count: 3 },
          { message: 'Invalid token', count: 2 }
        ],
        uptime_percentage: 99.2,
        last_24h_events: 156,
        sync_success_rate: 0.92
      });
      
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Erro ao carregar métricas:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadHealth = async () => {
    try {
      // Em uma implementação real, isso seria uma chamada à API
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setHealth({
        status: 'healthy',
        last_check: new Date().toISOString(),
        response_time: 245,
        issues: [],
        recommendations: [
          'Considere habilitar cache para melhorar performance',
          'Configure webhooks para sincronização em tempo real'
        ]
      });
    } catch (error) {
      console.error('Erro ao carregar saúde:', error);
    }
  };

  const getHealthStatus = () => {
    if (!health) return { color: 'gray', label: 'Carregando...' };
    
    switch (health.status) {
      case 'healthy':
        return { color: 'green', label: 'Saudável' };
      case 'warning':
        return { color: 'yellow', label: 'Atenção' };
      case 'critical':
        return { color: 'red', label: 'Crítico' };
      default:
        return { color: 'gray', label: 'Desconhecido' };
    }
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const formatPercentage = (value: number): string => {
    return (value * 100).toFixed(1) + '%';
  };

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center p-8 ${className}`}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const healthStatus = getHealthStatus();

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header com Status Geral */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            Dashboard de Monitoramento
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Última atualização: {lastUpdate.toLocaleTimeString('pt-BR')}
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${
            healthStatus.color === 'green' ? 'bg-green-100 text-green-800' :
            healthStatus.color === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
            healthStatus.color === 'red' ? 'bg-red-100 text-red-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            <div className={`w-2 h-2 rounded-full ${
              healthStatus.color === 'green' ? 'bg-green-500' :
              healthStatus.color === 'yellow' ? 'bg-yellow-500' :
              healthStatus.color === 'red' ? 'bg-red-500' :
              'bg-gray-500'
            }`} />
            <span>{healthStatus.label}</span>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              loadMetrics();
              loadHealth();
            }}
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Métricas Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Eventos Totais</p>
              <p className="text-2xl font-bold text-gray-900">
                {metrics ? formatNumber(metrics.total_events) : '0'}
              </p>
            </div>
            <Activity className="h-8 w-8 text-blue-500" />
          </div>
          <div className="mt-2 flex items-center text-sm">
            <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-green-600">
              {metrics ? metrics.last_24h_events : 0} nas últimas 24h
            </span>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Taxa de Erro</p>
              <p className="text-2xl font-bold text-gray-900">
                {metrics ? formatPercentage(metrics.error_rate) : '0%'}
              </p>
            </div>
            <AlertTriangle className="h-8 w-8 text-yellow-500" />
          </div>
          <div className="mt-2 flex items-center text-sm">
            <span className="text-gray-600">
              {metrics ? metrics.events_by_level.error : 0} erros registrados
            </span>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tempo de Resposta</p>
              <p className="text-2xl font-bold text-gray-900">
                {metrics ? metrics.average_response_time : 0}ms
              </p>
            </div>
            <Clock className="h-8 w-8 text-purple-500" />
          </div>
          <div className="mt-2 flex items-center text-sm">
            <span className={`${
              metrics && metrics.average_response_time < 500 ? 'text-green-600' : 'text-yellow-600'
            }`}>
              {metrics && metrics.average_response_time < 500 ? 'Rápido' : 'Moderado'}
            </span>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Uptime</p>
              <p className="text-2xl font-bold text-gray-900">
                {metrics ? formatPercentage(metrics.uptime_percentage / 100) : '0%'}
              </p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-500" />
          </div>
          <div className="mt-2 flex items-center text-sm">
            <span className="text-green-600">Últimos 30 dias</span>
          </div>
        </Card>
      </div>

      {/* Gráficos e Detalhes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Eventos por Tipo */}
        <Card className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Eventos por Tipo
          </h3>
          <div className="space-y-3">
            {metrics && Object.entries(metrics.events_by_type)
              .sort(([,a], [,b]) => b - a)
              .slice(0, 6)
              .map(([type, count]) => {
                const percentage = (count / metrics.total_events) * 100;
                return (
                  <div key={type} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-blue-500 rounded-full" />
                      <span className="text-sm text-gray-700 capitalize">
                        {type.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gray-900 w-8">
                        {count}
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>
        </Card>

        {/* Erros Mais Comuns */}
        <Card className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Erros Mais Comuns
          </h3>
          <div className="space-y-3">
            {metrics && metrics.most_common_errors.length > 0 ? (
              metrics.most_common_errors.map((error, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    <span className="text-sm text-red-800">
                      {error.message}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-red-900">
                    {error.count}x
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-4">
                <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                <p className="text-sm text-gray-600">
                  Nenhum erro recente registrado
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Recomendações */}
      {health && health.recommendations.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Recomendações de Otimização
          </h3>
          <div className="space-y-2">
            {health.recommendations.map((recommendation, index) => (
              <div key={index} className="flex items-start space-x-2 p-3 bg-blue-50 rounded-lg">
                <Zap className="h-4 w-4 text-blue-500 mt-0.5" />
                <span className="text-sm text-blue-800">
                  {recommendation}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Status de Sincronização */}
      <Card className="p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Status de Sincronização
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <Database className="h-8 w-8 text-green-500 mx-auto mb-2" />
            <p className="text-sm font-medium text-green-900">Taxa de Sucesso</p>
            <p className="text-2xl font-bold text-green-600">
              {metrics ? formatPercentage(metrics.sync_success_rate) : '0%'}
            </p>
          </div>
          
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <Globe className="h-8 w-8 text-blue-500 mx-auto mb-2" />
            <p className="text-sm font-medium text-blue-900">Última Sincronização</p>
            <p className="text-sm text-blue-600">
              Há 2 horas
            </p>
          </div>
          
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Activity className="h-8 w-8 text-purple-500 mx-auto mb-2" />
            <p className="text-sm font-medium text-purple-900">Próxima Sincronização</p>
            <p className="text-sm text-purple-600">
              Em 1 hora
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default IntegrationDashboard;
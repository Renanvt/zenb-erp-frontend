import React, { useState, useEffect } from 'react';
import { 
  AlertCircle, 
  Info, 
  CheckCircle, 
  XCircle, 
  Clock,
  Filter,
  Search,
  Download,
  RefreshCw
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { LoadingSpinner } from '../ui/LoadingSpinner';

interface IntegrationLog {
  id: string;
  timestamp: string;
  event: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  data?: Record<string, any>;
}

interface IntegrationLogsProps {
  logs: IntegrationLog[];
  isLoading?: boolean;
  integrationId?: string;
  onRefresh?: () => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  className?: string;
}

export const IntegrationLogs: React.FC<IntegrationLogsProps> = ({
  logs,
  isLoading = false,
  integrationId,
  onRefresh,
  onLoadMore,
  hasMore = false,
  className = ''
}) => {
  const [filteredLogs, setFilteredLogs] = useState<IntegrationLog[]>(logs);
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState<'all' | 'info' | 'warn' | 'error'>('all');
  const [eventFilter, setEventFilter] = useState<string>('all');

  // Atualiza logs filtrados quando logs ou filtros mudam
  useEffect(() => {
    let filtered = logs;

    // Filtro por nível
    if (levelFilter !== 'all') {
      filtered = filtered.filter(log => log.level === levelFilter);
    }

    // Filtro por evento
    if (eventFilter !== 'all') {
      filtered = filtered.filter(log => log.event === eventFilter);
    }

    // Filtro por busca
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(log => 
        log.message.toLowerCase().includes(term) ||
        log.event.toLowerCase().includes(term) ||
        (log.data && JSON.stringify(log.data).toLowerCase().includes(term))
      );
    }

    setFilteredLogs(filtered);
  }, [logs, searchTerm, levelFilter, eventFilter]);

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'info':
        return <Info className="h-4 w-4 text-blue-500" />;
      case 'warn':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Info className="h-4 w-4 text-gray-500" />;
    }
  };

  const getLevelBadge = (level: string) => {
    const classes = {
      info: 'bg-blue-100 text-blue-800 border-blue-200',
      warn: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      error: 'bg-red-100 text-red-800 border-red-200'
    };

    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${classes[level as keyof typeof classes] || 'bg-gray-100 text-gray-800 border-gray-200'}`}>
        {level.toUpperCase()}
      </span>
    );
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString('pt-BR'),
      time: date.toLocaleTimeString('pt-BR')
    };
  };

  const getEventDisplayName = (event: string) => {
    const eventNames: Record<string, string> = {
      'connection_test': 'Teste de Conexão',
      'oauth_authorization': 'Autorização OAuth',
      'oauth_token_refresh': 'Renovação de Token',
      'api_request': 'Requisição API',
      'sync_started': 'Sincronização Iniciada',
      'sync_completed': 'Sincronização Concluída',
      'sync_failed': 'Sincronização Falhou',
      'configuration_updated': 'Configuração Atualizada',
      'integration_activated': 'Integração Ativada',
      'integration_deactivated': 'Integração Desativada',
      'error_occurred': 'Erro Ocorrido'
    };

    return eventNames[event] || event;
  };

  const getUniqueEvents = () => {
    const events = [...new Set(logs.map(log => log.event))];
    return events.sort();
  };

  const exportLogs = () => {
    const csvContent = [
      ['Timestamp', 'Level', 'Event', 'Message', 'Data'].join(','),
      ...filteredLogs.map(log => [
        log.timestamp,
        log.level,
        log.event,
        `"${log.message.replace(/"/g, '""')}"`,
        log.data ? `"${JSON.stringify(log.data).replace(/"/g, '""')}"` : ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `integration-logs-${integrationId || 'export'}-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Controles de Filtro */}
      <div className="flex flex-col sm:flex-row gap-4 p-4 bg-gray-50 rounded-lg">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar nos logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Todos os níveis</option>
            <option value="info">Info</option>
            <option value="warn">Aviso</option>
            <option value="error">Erro</option>
          </select>

          <select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Todos os eventos</option>
            {getUniqueEvents().map(event => (
              <option key={event} value={event}>
                {getEventDisplayName(event)}
              </option>
            ))}
          </select>

          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={exportLogs}
            disabled={filteredLogs.length === 0}
          >
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-3 bg-blue-50 rounded-lg">
          <div className="text-sm font-medium text-blue-900">Total</div>
          <div className="text-2xl font-bold text-blue-600">{logs.length}</div>
        </div>
        <div className="p-3 bg-green-50 rounded-lg">
          <div className="text-sm font-medium text-green-900">Info</div>
          <div className="text-2xl font-bold text-green-600">
            {logs.filter(log => log.level === 'info').length}
          </div>
        </div>
        <div className="p-3 bg-yellow-50 rounded-lg">
          <div className="text-sm font-medium text-yellow-900">Avisos</div>
          <div className="text-2xl font-bold text-yellow-600">
            {logs.filter(log => log.level === 'warn').length}
          </div>
        </div>
        <div className="p-3 bg-red-50 rounded-lg">
          <div className="text-sm font-medium text-red-900">Erros</div>
          <div className="text-2xl font-bold text-red-600">
            {logs.filter(log => log.level === 'error').length}
          </div>
        </div>
      </div>

      {/* Lista de Logs */}
      <div className="space-y-2">
        {isLoading && filteredLogs.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner size="lg" />
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">
              {logs.length === 0 ? 'Nenhum log encontrado' : 'Nenhum log corresponde aos filtros'}
            </p>
          </div>
        ) : (
          filteredLogs.map((log) => {
            const { date, time } = formatTimestamp(log.timestamp);
            
            return (
              <div
                key={log.id}
                className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    {getLevelIcon(log.level)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        {getLevelBadge(log.level)}
                        <span className="text-sm font-medium text-gray-900">
                          {getEventDisplayName(log.event)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 mb-2">
                        {log.message}
                      </p>
                      {log.data && Object.keys(log.data).length > 0 && (
                        <details className="mt-2">
                          <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700">
                            Ver detalhes
                          </summary>
                          <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-x-auto">
                            {JSON.stringify(log.data, null, 2)}
                          </pre>
                        </details>
                      )}
                    </div>
                  </div>
                  <div className="text-right text-xs text-gray-500 ml-4">
                    <div>{date}</div>
                    <div>{time}</div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Carregar Mais */}
      {hasMore && (
        <div className="text-center">
          <Button
            variant="outline"
            onClick={onLoadMore}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Carregando...
              </>
            ) : (
              'Carregar Mais'
            )}
          </Button>
        </div>
      )}
    </div>
  );
};

export default IntegrationLogs;
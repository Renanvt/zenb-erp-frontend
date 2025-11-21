import React, { useState, useEffect } from 'react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { LoadingSpinner } from '../../../components/ui/LoadingSpinner';
import { WordPressIntegrationForm } from '../../../components/integrations/WordPressForm';
import { ConnectionTestButton } from '../../../components/integrations/ConnectionTestButton';
import { IntegrationStatus } from '../../../components/integrations/IntegrationStatus';
import { IntegrationLogs } from '../../../components/integrations/IntegrationLogs';
import { useWordPressIntegration } from '../../../hooks/useWordPressIntegration';
import { AlertCircle, CheckCircle, Settings, Globe, Key, Activity } from 'lucide-react';

interface WordPressIntegrationPageProps {}

export const WordPressIntegrationPage: React.FC<WordPressIntegrationPageProps> = () => {
  const [activeTab, setActiveTab] = useState<'config' | 'status' | 'logs'>('config');
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const {
    integration,
    isLoading,
    error,
    testResult,
    isTestingConnection,
    createIntegration,
    updateIntegration,
    testConnection,
    refreshStatus,
    logs,
    isLoadingLogs
  } = useWordPressIntegration();

  useEffect(() => {
    // Carrega status da integração ao montar o componente
    refreshStatus();
  }, [refreshStatus]);

  const handleFormSubmit = async (formData: any) => {
    try {
      if (integration) {
        await updateIntegration(integration.id, formData);
      } else {
        await createIntegration(formData);
      }
    } catch (error) {
      console.error('Erro ao salvar integração:', error);
    }
  };

  const handleTestConnection = async (testData: any) => {
    try {
      await testConnection(testData);
    } catch (error) {
      console.error('Erro no teste de conectividade:', error);
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'config':
        return (
          <div className="space-y-6">
            {/* Status da Integração */}
            {integration && (
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Status da Integração
                  </h3>
                  <IntegrationStatus 
                    integration={integration}
                    testResult={testResult}
                  />
                </div>
                
                {integration.config.site_url && (
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Globe className="h-4 w-4" />
                    <span>{integration.config.site_url}</span>
                    {integration.config.woocommerce_detected && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        WooCommerce
                      </span>
                    )}
                  </div>
                )}
              </Card>
            )}

            {/* Formulário de Configuração */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Configuração WordPress
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Configure a conexão com seu site WordPress
                  </p>
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  {showAdvanced ? 'Ocultar' : 'Avançado'}
                </Button>
              </div>

              <WordPressIntegrationForm
                initialData={integration?.config}
                onSubmit={handleFormSubmit}
                showAdvanced={showAdvanced}
                isLoading={isLoading}
              />
            </Card>

            {/* Teste de Conectividade */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Teste de Conectividade
              </h3>
              
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  Teste a conexão com seu site WordPress para verificar se as configurações estão corretas.
                </p>
                
                <ConnectionTestButton
                  onTest={handleTestConnection}
                  isLoading={isTestingConnection}
                  testResult={testResult}
                  siteUrl={integration?.config.site_url}
                />
                
                {testResult && (
                  <div className={`p-4 rounded-lg border ${
                    testResult.success 
                      ? 'bg-green-50 border-green-200' 
                      : 'bg-red-50 border-red-200'
                  }`}>
                    <div className="flex items-start space-x-3">
                      {testResult.success ? (
                        <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                      ) : (
                        <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <p className={`font-medium ${
                          testResult.success ? 'text-green-800' : 'text-red-800'
                        }`}>
                          {testResult.message}
                        </p>
                        
                        {testResult.details && (
                          <div className="mt-2 space-y-1">
                            <div className="text-sm text-gray-600">
                              <strong>Detalhes:</strong>
                            </div>
                            <ul className="text-sm space-y-1">
                              <li className="flex items-center space-x-2">
                                <span className={`w-2 h-2 rounded-full ${
                                  testResult.details.api_reachable ? 'bg-green-500' : 'bg-red-500'
                                }`} />
                                <span>API acessível</span>
                              </li>
                              <li className="flex items-center space-x-2">
                                <span className={`w-2 h-2 rounded-full ${
                                  testResult.details.authentication_valid ? 'bg-green-500' : 'bg-red-500'
                                }`} />
                                <span>Autenticação válida</span>
                              </li>
                              <li className="flex items-center space-x-2">
                                <span className={`w-2 h-2 rounded-full ${
                                  testResult.details.woocommerce_detected ? 'bg-green-500' : 'bg-yellow-500'
                                }`} />
                                <span>WooCommerce detectado</span>
                              </li>
                              <li className="flex items-center space-x-2">
                                <span className={`w-2 h-2 rounded-full ${
                                  testResult.details.ssl_valid ? 'bg-green-500' : 'bg-red-500'
                                }`} />
                                <span>SSL válido</span>
                              </li>
                            </ul>
                            
                            {testResult.details.permissions_verified.length > 0 && (
                              <div className="mt-2">
                                <span className="text-sm font-medium text-gray-700">
                                  Permissões: 
                                </span>
                                <span className="text-sm text-gray-600 ml-1">
                                  {testResult.details.permissions_verified.join(', ')}
                                </span>
                              </div>
                            )}
                            
                            <div className="text-xs text-gray-500 mt-2">
                              Tempo de resposta: {testResult.details.response_time_ms}ms
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        );

      case 'status':
        return (
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Status da Integração
              </h3>
              
              {integration ? (
                <IntegrationStatus 
                  integration={integration}
                  testResult={testResult}
                  detailed={true}
                />
              ) : (
                <div className="text-center py-8">
                  <Globe className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">
                    Nenhuma integração WordPress configurada
                  </p>
                  <Button
                    onClick={() => setActiveTab('config')}
                    className="mt-4"
                  >
                    Configurar Integração
                  </Button>
                </div>
              )}
            </Card>
          </div>
        );

      case 'logs':
        return (
          <div className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Logs de Integração
                </h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={refreshStatus}
                  disabled={isLoadingLogs}
                >
                  <Activity className="h-4 w-4 mr-2" />
                  Atualizar
                </Button>
              </div>
              
              <IntegrationLogs
                logs={logs}
                isLoading={isLoadingLogs}
                integrationId={integration?.id}
              />
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Integração WordPress
        </h1>
        <p className="text-gray-600 mt-2">
          Configure e gerencie a integração com seu site WordPress
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
            <div>
              <h3 className="font-medium text-red-800">
                Erro na Integração
              </h3>
              <p className="text-red-700 mt-1">
                {error}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'config', label: 'Configuração', icon: Settings },
            { id: 'status', label: 'Status', icon: Globe },
            { id: 'logs', label: 'Logs', icon: Activity }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {renderTabContent()}
    </div>
  );
};

export default WordPressIntegrationPage;
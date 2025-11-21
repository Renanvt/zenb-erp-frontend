import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { CheckCircle, AlertCircle, Wifi, WifiOff, Clock } from 'lucide-react';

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

interface ConnectionTestButtonProps {
  onTest: (testData: { site_url: string; access_token?: string }) => Promise<void>;
  isLoading?: boolean;
  testResult?: TestResult | null;
  siteUrl?: string;
  accessToken?: string;
  disabled?: boolean;
  className?: string;
}

export const ConnectionTestButton: React.FC<ConnectionTestButtonProps> = ({
  onTest,
  isLoading = false,
  testResult,
  siteUrl,
  accessToken,
  disabled = false,
  className = ''
}) => {
  const [isTestingLocal, setIsTestingLocal] = useState(false);

  const handleTest = async () => {
    if (!siteUrl) {
      alert('Por favor, insira a URL do site WordPress primeiro');
      return;
    }

    setIsTestingLocal(true);
    try {
      await onTest({
        site_url: siteUrl,
        access_token: accessToken
      });
    } catch (error) {
      console.error('Erro no teste:', error);
    } finally {
      setIsTestingLocal(false);
    }
  };

  const isTestLoading = isLoading || isTestingLocal;

  const getStatusIcon = () => {
    if (isTestLoading) {
      return <LoadingSpinner size="sm" />;
    }
    
    if (!testResult) {
      return <Wifi className="h-4 w-4" />;
    }
    
    return testResult.success ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <WifiOff className="h-4 w-4 text-red-500" />
    );
  };

  const getButtonText = () => {
    if (isTestLoading) {
      return 'Testando...';
    }
    
    if (!testResult) {
      return 'Testar Conexão';
    }
    
    return testResult.success ? 'Testar Novamente' : 'Tentar Novamente';
  };

  const getButtonVariant = () => {
    if (!testResult) {
      return 'primary';
    }
    
    return testResult.success ? 'outline' : 'primary';
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center space-x-3">
        <Button
          onClick={handleTest}
          disabled={disabled || isTestLoading || !siteUrl}
          variant={getButtonVariant()}
          size="sm"
        >
          {getStatusIcon()}
          <span className="ml-2">{getButtonText()}</span>
        </Button>
        
        {testResult && (
          <div className="flex items-center space-x-2 text-sm">
            <Clock className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">
              Último teste: {new Date().toLocaleTimeString('pt-BR')}
            </span>
          </div>
        )}
      </div>

      {/* Resultado Detalhado */}
      {testResult && testResult.details && (
        <div className={`p-4 rounded-lg border ${
          testResult.success 
            ? 'bg-green-50 border-green-200' 
            : 'bg-red-50 border-red-200'
        }`}>
          <div className="space-y-3">
            {/* Status Principal */}
            <div className="flex items-center space-x-2">
              {testResult.success ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-500" />
              )}
              <span className={`font-medium ${
                testResult.success ? 'text-green-800' : 'text-red-800'
              }`}>
                {testResult.message}
              </span>
            </div>

            {/* Detalhes do Teste */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${
                    testResult.details.api_reachable ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                  <span className="text-gray-700">API Acessível</span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${
                    testResult.details.ssl_valid ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                  <span className="text-gray-700">SSL Válido</span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${
                    testResult.details.woocommerce_detected ? 'bg-green-500' : 'bg-yellow-500'
                  }`} />
                  <span className="text-gray-700">WooCommerce</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${
                    testResult.details.authentication_valid ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                  <span className="text-gray-700">Autenticação</span>
                </div>
                
                <div className="text-gray-600">
                  <span className="font-medium">Versão API:</span> {testResult.details.api_version}
                </div>
                
                {testResult.details.wp_version && (
                  <div className="text-gray-600">
                    <span className="font-medium">WordPress:</span> {testResult.details.wp_version}
                  </div>
                )}
              </div>
            </div>

            {/* Permissões */}
            {testResult.details.permissions_verified.length > 0 && (
              <div>
                <span className="text-sm font-medium text-gray-700">
                  Permissões Verificadas:
                </span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {testResult.details.permissions_verified.map((permission, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                    >
                      {permission}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Tempo de Resposta */}
            <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-200">
              <span>
                Tempo de resposta: {testResult.details.response_time_ms}ms
              </span>
              <span>
                {testResult.details.response_time_ms < 1000 ? 'Rápido' : 
                 testResult.details.response_time_ms < 3000 ? 'Normal' : 'Lento'}
              </span>
            </div>

            {/* Erros */}
            {testResult.details.errors && testResult.details.errors.length > 0 && (
              <div className="mt-3 p-3 bg-red-100 rounded-md">
                <h4 className="text-sm font-medium text-red-800 mb-2">Erros:</h4>
                <ul className="text-sm text-red-700 space-y-1">
                  {testResult.details.errors.map((error, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <span className="text-red-500 mt-0.5">•</span>
                      <span>{error}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Avisos */}
            {testResult.details.warnings && testResult.details.warnings.length > 0 && (
              <div className="mt-3 p-3 bg-yellow-100 rounded-md">
                <h4 className="text-sm font-medium text-yellow-800 mb-2">Avisos:</h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  {testResult.details.warnings.map((warning, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <span className="text-yellow-500 mt-0.5">•</span>
                      <span>{warning}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Erro Simples */}
      {testResult && !testResult.success && !testResult.details && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
            <div>
              <p className="font-medium text-red-800">
                Falha no Teste de Conectividade
              </p>
              <p className="text-red-700 mt-1">
                {testResult.message}
              </p>
              {testResult.error && (
                <p className="text-red-600 text-sm mt-2">
                  Erro técnico: {testResult.error}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Dicas */}
      {!siteUrl && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start space-x-2">
            <AlertCircle className="h-4 w-4 text-blue-500 mt-0.5" />
            <div className="text-sm text-blue-700">
              <p className="font-medium">Dica:</p>
              <p>Insira a URL do seu site WordPress para testar a conectividade.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConnectionTestButton;
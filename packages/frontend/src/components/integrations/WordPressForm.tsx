import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { Card } from '../ui/Card';
import { Globe, Key, Shield, AlertCircle, Info, ExternalLink } from 'lucide-react';

// Schema de validação
const wordpressFormSchema = z.object({
  name: z.string()
    .min(3, 'Nome deve ter pelo menos 3 caracteres')
    .max(100, 'Nome não pode ter mais de 100 caracteres'),
  site_url: z.string()
    .url('URL inválida')
    .refine((url) => {
      try {
        const parsed = new URL(url);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
      } catch {
        return false;
      }
    }, 'URL deve ser válida'),
  oauth_client_id: z.string()
    .min(8, 'Client ID deve ter pelo menos 8 caracteres')
    .max(128, 'Client ID muito longo'),
  oauth_client_secret: z.string()
    .min(16, 'Client Secret deve ter pelo menos 16 caracteres')
    .max(256, 'Client Secret muito longo'),
  api_endpoint: z.string().url().optional(),
  auto_sync_enabled: z.boolean().default(false),
  sync_frequency: z.enum(['manual', 'hourly', 'daily', 'weekly']).default('manual')
});

type WordPressFormData = z.infer<typeof wordpressFormSchema>;

interface WordPressIntegrationFormProps {
  initialData?: Partial<WordPressFormData>;
  onSubmit: (data: WordPressFormData) => Promise<void>;
  showAdvanced?: boolean;
  isLoading?: boolean;
}

export const WordPressIntegrationForm: React.FC<WordPressIntegrationFormProps> = ({
  initialData,
  onSubmit,
  showAdvanced = false,
  isLoading = false
}) => {
  const [isWordPressCom, setIsWordPressCom] = useState(false);
  const [showClientSecret, setShowClientSecret] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<WordPressFormData>({
    resolver: zodResolver(wordpressFormSchema),
    defaultValues: {
      name: initialData?.name || '',
      site_url: initialData?.site_url || '',
      oauth_client_id: initialData?.oauth_client_id || '',
      oauth_client_secret: initialData?.oauth_client_secret || '',
      api_endpoint: initialData?.api_endpoint || '',
      auto_sync_enabled: initialData?.auto_sync_enabled || false,
      sync_frequency: initialData?.sync_frequency || 'manual'
    }
  });

  const siteUrl = watch('site_url');

  // Detecta se é WordPress.com
  useEffect(() => {
    if (siteUrl) {
      try {
        const url = new URL(siteUrl);
        const isWpCom = url.hostname.endsWith('.wordpress.com') || 
                       url.hostname.endsWith('.wp.com') ||
                       url.hostname === 'wordpress.com';
        setIsWordPressCom(isWpCom);
        
        // Auto-preenche endpoint da API
        if (!showAdvanced) {
          const apiEndpoint = `${url.origin}/wp-json/wp/v2/`;
          setValue('api_endpoint', apiEndpoint);
        }
      } catch {
        setIsWordPressCom(false);
      }
    }
  }, [siteUrl, setValue, showAdvanced]);

  const handleFormSubmit = async (data: WordPressFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Erro ao submeter formulário:', error);
    }
  };

  const openOAuthSetupGuide = () => {
    const guideUrl = isWordPressCom 
      ? 'https://developer.wordpress.com/docs/oauth2/'
      : 'https://developer.wordpress.org/rest-api/using-the-rest-api/authentication/';
    window.open(guideUrl, '_blank');
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Informações Básicas */}
      <div className="space-y-4">
        <h4 className="text-md font-medium text-gray-900 flex items-center">
          <Globe className="h-5 w-5 mr-2" />
          Informações Básicas
        </h4>

        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Nome da Integração
          </label>
          <Input
            id="name"
            {...register('name')}
            placeholder="Ex: Meu Site WordPress"
            error={errors.name?.message}
          />
          <p className="text-xs text-gray-500 mt-1">
            Nome para identificar esta integração
          </p>
        </div>

        <div>
          <label htmlFor="site_url" className="block text-sm font-medium text-gray-700 mb-1">
            URL do Site WordPress
          </label>
          <Input
            id="site_url"
            {...register('site_url')}
            placeholder="https://meusite.com"
            error={errors.site_url?.message}
          />
          {isWordPressCom && (
            <div className="flex items-center space-x-2 mt-2 p-2 bg-blue-50 rounded-md">
              <Info className="h-4 w-4 text-blue-500" />
              <span className="text-sm text-blue-700">
                Site WordPress.com detectado
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Configuração OAuth */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-md font-medium text-gray-900 flex items-center">
            <Key className="h-5 w-5 mr-2" />
            Configuração OAuth
          </h4>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={openOAuthSetupGuide}
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            Guia de Configuração
          </Button>
        </div>

        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-yellow-800">
                Configuração OAuth Necessária
              </p>
              <p className="text-yellow-700 mt-1">
                Você precisa criar uma aplicação OAuth no seu WordPress para obter o Client ID e Client Secret.
                {isWordPressCom ? (
                  <span> Para WordPress.com, acesse o Developer Console.</span>
                ) : (
                  <span> Para sites self-hosted, instale um plugin OAuth como "OAuth Server".</span>
                )}
              </p>
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="oauth_client_id" className="block text-sm font-medium text-gray-700 mb-1">
            Client ID
          </label>
          <Input
            id="oauth_client_id"
            {...register('oauth_client_id')}
            placeholder="Seu Client ID OAuth"
            error={errors.oauth_client_id?.message}
          />
        </div>

        <div>
          <label htmlFor="oauth_client_secret" className="block text-sm font-medium text-gray-700 mb-1">
            Client Secret
          </label>
          <div className="relative">
            <Input
              id="oauth_client_secret"
              type={showClientSecret ? 'text' : 'password'}
              {...register('oauth_client_secret')}
              placeholder="Seu Client Secret OAuth"
              error={errors.oauth_client_secret?.message}
            />
            <button
              type="button"
              onClick={() => setShowClientSecret(!showClientSecret)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              <Shield className={`h-4 w-4 ${showClientSecret ? 'text-gray-400' : 'text-gray-600'}`} />
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Mantenha este valor seguro e não o compartilhe
          </p>
        </div>
      </div>

      {/* Configurações Avançadas */}
      {showAdvanced && (
        <div className="space-y-4">
          <h4 className="text-md font-medium text-gray-900">
            Configurações Avançadas
          </h4>

          <div>
            <label htmlFor="api_endpoint" className="block text-sm font-medium text-gray-700 mb-1">
              Endpoint da API
            </label>
            <Input
              id="api_endpoint"
              {...register('api_endpoint')}
              placeholder="https://meusite.com/wp-json/wp/v2/"
              error={errors.api_endpoint?.message}
            />
            <p className="text-xs text-gray-500 mt-1">
              Deixe em branco para usar o padrão
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center">
              <input
                id="auto_sync_enabled"
                type="checkbox"
                {...register('auto_sync_enabled')}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="auto_sync_enabled" className="ml-2 block text-sm text-gray-900">
                Habilitar sincronização automática
              </label>
            </div>

            {watch('auto_sync_enabled') && (
              <div>
                <label htmlFor="sync_frequency" className="block text-sm font-medium text-gray-700 mb-1">
                  Frequência de Sincronização
                </label>
                <select
                  id="sync_frequency"
                  {...register('sync_frequency')}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                >
                  <option value="manual">Manual</option>
                  <option value="hourly">A cada hora</option>
                  <option value="daily">Diariamente</option>
                  <option value="weekly">Semanalmente</option>
                </select>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Botões de Ação */}
      <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting || isLoading}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting || isLoading}
        >
          {isSubmitting || isLoading ? (
            <>
              <LoadingSpinner size="sm" className="mr-2" />
              Salvando...
            </>
          ) : (
            'Salvar Configuração'
          )}
        </Button>
      </div>
    </form>
  );
};

export default WordPressIntegrationForm;
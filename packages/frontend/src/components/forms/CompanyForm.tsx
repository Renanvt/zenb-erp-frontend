import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building2, Save, X } from 'lucide-react';
import { clsx } from 'clsx';

import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardHeader, CardContent } from '../ui/Card';
import LogoUpload from '../upload/LogoUpload';

import {
  validateCNPJ,
  validateCEP,
  validatePhone,
  validateEmail,
  brazilianStates,
  brazilianConfig,
  cnpjMask,
  cepMask,
  phoneMask,
} from '../../utils/validators';

import { Company, CreateCompanyData, UpdateCompanyData } from '../../hooks/useCompanies';

// Schema de validação
const enderecoSchema = z.object({
  logradouro: z.string().min(5, 'Logradouro deve ter pelo menos 5 caracteres'),
  numero: z.string().min(1, 'Número é obrigatório'),
  complemento: z.string().optional(),
  bairro: z.string().min(2, 'Bairro deve ter pelo menos 2 caracteres'),
  cidade: z.string().min(2, 'Cidade deve ter pelo menos 2 caracteres'),
  estado: z.string().length(2, 'Selecione um estado'),
  cep: z.string().refine(validateCEP, 'CEP inválido'),
});

const companySchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  cnpj: z.string().optional().refine((val) => !val || validateCNPJ(val), 'CNPJ inválido'),
  razaoSocial: z.string().min(2, 'Razão social é obrigatória'),
  nomeFantasia: z.string().optional(),
  inscricaoEstadual: z.string().optional(),
  inscricaoMunicipal: z.string().optional(),
  email: z.string().optional().refine((val) => !val || validateEmail(val), 'Email inválido'),
  phone: z.string().optional().refine((val) => !val || validatePhone(val), 'Telefone inválido'),
  endereco: enderecoSchema.optional(),
  timezone: z.string().default('America/Sao_Paulo'),
  moeda: z.string().default('BRL'),
});

type CompanyFormData = z.infer<typeof companySchema>;

export interface CompanyFormProps {
  company?: Company;
  onSubmit: (data: CreateCompanyData | UpdateCompanyData) => Promise<void>;
  onUploadLogo?: (file: File) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
  isUploadingLogo?: boolean;
  className?: string;
}

export const CompanyForm: React.FC<CompanyFormProps> = ({
  company,
  onSubmit,
  onUploadLogo,
  onCancel,
  isLoading = false,
  isUploadingLogo = false,
  className,
}) => {
  const [activeTab, setActiveTab] = useState<'basic' | 'address' | 'config'>('basic');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CompanyFormData>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: company?.name || '',
      cnpj: company?.cnpj || '',
      razaoSocial: company?.razaoSocial || '',
      nomeFantasia: company?.nomeFantasia || '',
      inscricaoEstadual: company?.inscricaoEstadual || '',
      inscricaoMunicipal: company?.inscricaoMunicipal || '',
      email: company?.email || '',
      phone: company?.phone || '',
      endereco: company?.endereco || {
        logradouro: '',
        numero: '',
        complemento: '',
        bairro: '',
        cidade: '',
        estado: '',
        cep: '',
      },
      timezone: company?.timezone || 'America/Sao_Paulo',
      moeda: company?.moeda || 'BRL',
    },
  });

  const handleFormSubmit = async (data: CompanyFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Erro ao salvar empresa:', error);
    }
  };

  const handleLogoUpload = async (file: File) => {
    if (onUploadLogo) {
      await onUploadLogo(file);
    }
  };

  // Máscaras para inputs
  const handleCNPJChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const masked = cnpjMask(e.target.value);
    setValue('cnpj', masked);
  };

  const handleCEPChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const masked = cepMask(e.target.value);
    setValue('endereco.cep', masked);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const masked = phoneMask(e.target.value);
    setValue('phone', masked);
  };

  const tabs = [
    { id: 'basic', label: 'Dados Básicos', icon: Building2 },
    { id: 'address', label: 'Endereço', icon: Building2 },
    { id: 'config', label: 'Configurações', icon: Building2 },
  ];

  return (
    <div className={clsx('space-y-6', className)}>
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={clsx(
                'flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm',
                {
                  'border-primary-500 text-primary-600': activeTab === tab.id,
                  'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300':
                    activeTab !== tab.id,
                }
              )}
            >
              <tab.icon size={16} />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* Tab: Dados Básicos */}
        {activeTab === 'basic' && (
          <div className="space-y-6">
            {/* Upload de Logo */}
            {onUploadLogo && (
              <Card>
                <CardHeader title="Logo da Empresa" />
                <CardContent>
                  <LogoUpload
                    currentLogo={company?.logoUrl}
                    onUpload={handleLogoUpload}
                    isUploading={isUploadingLogo}
                    disabled={isLoading}
                  />
                </CardContent>
              </Card>
            )}

            {/* Informações Básicas */}
            <Card>
              <CardHeader title="Informações Básicas" />
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Nome da Empresa *"
                    {...register('name')}
                    error={errors.name?.message}
                    disabled={isLoading}
                  />

                  <Input
                    label="CNPJ"
                    {...register('cnpj')}
                    onChange={handleCNPJChange}
                    error={errors.cnpj?.message}
                    disabled={isLoading}
                    placeholder="00.000.000/0000-00"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Razão Social *"
                    {...register('razaoSocial')}
                    error={errors.razaoSocial?.message}
                    disabled={isLoading}
                  />

                  <Input
                    label="Nome Fantasia"
                    {...register('nomeFantasia')}
                    error={errors.nomeFantasia?.message}
                    disabled={isLoading}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Inscrição Estadual"
                    {...register('inscricaoEstadual')}
                    error={errors.inscricaoEstadual?.message}
                    disabled={isLoading}
                  />

                  <Input
                    label="Inscrição Municipal"
                    {...register('inscricaoMunicipal')}
                    error={errors.inscricaoMunicipal?.message}
                    disabled={isLoading}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Email"
                    type="email"
                    {...register('email')}
                    error={errors.email?.message}
                    disabled={isLoading}
                  />

                  <Input
                    label="Telefone"
                    {...register('phone')}
                    onChange={handlePhoneChange}
                    error={errors.phone?.message}
                    disabled={isLoading}
                    placeholder="(11) 99999-9999"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tab: Endereço */}
        {activeTab === 'address' && (
          <Card>
            <CardHeader title="Endereço" />
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <Input
                    label="Logradouro"
                    {...register('endereco.logradouro')}
                    error={errors.endereco?.logradouro?.message}
                    disabled={isLoading}
                  />
                </div>

                <Input
                  label="Número"
                  {...register('endereco.numero')}
                  error={errors.endereco?.numero?.message}
                  disabled={isLoading}
                />
              </div>

              <Input
                label="Complemento"
                {...register('endereco.complemento')}
                error={errors.endereco?.complemento?.message}
                disabled={isLoading}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Bairro"
                  {...register('endereco.bairro')}
                  error={errors.endereco?.bairro?.message}
                  disabled={isLoading}
                />

                <Input
                  label="CEP"
                  {...register('endereco.cep')}
                  onChange={handleCEPChange}
                  error={errors.endereco?.cep?.message}
                  disabled={isLoading}
                  placeholder="00000-000"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Cidade"
                  {...register('endereco.cidade')}
                  error={errors.endereco?.cidade?.message}
                  disabled={isLoading}
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estado
                  </label>
                  <select
                    {...register('endereco.estado')}
                    disabled={isLoading}
                    className={clsx(
                      'w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm',
                      'focus:outline-none focus:ring-primary-500 focus:border-primary-500',
                      'disabled:bg-gray-50 disabled:text-gray-500',
                      {
                        'border-red-300': errors.endereco?.estado,
                      }
                    )}
                  >
                    <option value="">Selecione um estado</option>
                    {brazilianStates.map((state) => (
                      <option key={state.code} value={state.code}>
                        {state.name}
                      </option>
                    ))}
                  </select>
                  {errors.endereco?.estado && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.endereco.estado.message}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tab: Configurações */}
        {activeTab === 'config' && (
          <Card>
            <CardHeader title="Configurações de Localização" />
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fuso Horário
                  </label>
                  <select
                    {...register('timezone')}
                    disabled={isLoading}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  >
                    {brazilianConfig.timezones.map((tz) => (
                      <option key={tz.value} value={tz.value}>
                        {tz.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Moeda
                  </label>
                  <select
                    {...register('moeda')}
                    disabled={isLoading}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  >
                    {brazilianConfig.currencies.map((currency) => (
                      <option key={currency.value} value={currency.value}>
                        {currency.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Botões de ação */}
        <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading || isSubmitting}
            >
              <X size={16} />
              Cancelar
            </Button>
          )}

          <Button
            type="submit"
            loading={isLoading || isSubmitting}
            disabled={isLoading || isSubmitting}
          >
            <Save size={16} />
            {company ? 'Atualizar' : 'Criar'} Empresa
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CompanyForm;
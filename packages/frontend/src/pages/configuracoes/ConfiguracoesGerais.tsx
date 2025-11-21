import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { 
  Settings, 
  Save, 
  Download, 
  Upload, 
  RotateCcw,
  Globe,
  DollarSign,
  Clock,
  Bell,
  Shield,
  Database
} from 'lucide-react';

import { Layout, DashboardLayout, PageHeader } from '../../components/layout';
import { Header } from '../../components/layout/Header';
import { Sidebar } from '../../components/layout/Sidebar';
import { Breadcrumbs } from '../../components/layout/Breadcrumbs';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardHeader, CardContent } from '../../components/ui/Card';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

import { useSettings, useBrazilianDefaults } from '../../hooks/useSettings';

interface LocalizationSettings {
  default_timezone: string;
  default_currency: string;
  default_locale: string;
  date_format: string;
}

interface NotificationSettings {
  email_notifications: boolean;
  push_notifications: boolean;
  sms_notifications: boolean;
  notification_frequency: 'immediate' | 'daily' | 'weekly';
}

interface SecuritySettings {
  session_timeout: number;
  password_expiry_days: number;
  max_login_attempts: number;
  two_factor_required: boolean;
}

export const ConfiguracoesGerais: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'localization' | 'notifications' | 'security' | 'backup'>('localization');
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const { 
    settings, 
    isLoading, 
    updateMultipleSettings,
    resetToBrazilian,
    restoreSettings,
    downloadBackup,
    isUpdatingMultiple,
    isResetting,
    isRestoring,
    error 
  } = useSettings();

  const { defaults } = useBrazilianDefaults();

  const breadcrumbItems = [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Configurações' },
  ];

  const tabs = [
    { id: 'localization', label: 'Localização', icon: Globe },
    { id: 'notifications', label: 'Notificações', icon: Bell },
    { id: 'security', label: 'Segurança', icon: Shield },
    { id: 'backup', label: 'Backup', icon: Database },
  ];

  const handleSaveLocalization = async (data: LocalizationSettings) => {
    try {
      await updateMultipleSettings({
        settings: Object.entries(data).map(([key, value]) => ({
          key,
          value,
          category: 'localization',
        })),
      });
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
    }
  };

  const handleSaveNotifications = async (data: NotificationSettings) => {
    try {
      await updateMultipleSettings({
        settings: Object.entries(data).map(([key, value]) => ({
          key,
          value,
          category: 'notifications',
        })),
      });
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
    }
  };

  const handleSaveSecurity = async (data: SecuritySettings) => {
    try {
      await updateMultipleSettings({
        settings: Object.entries(data).map(([key, value]) => ({
          key,
          value,
          category: 'security',
        })),
      });
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
    }
  };

  const handleResetToBrazilian = async () => {
    if (window.confirm('Tem certeza que deseja resetar todas as configurações para os padrões brasileiros?')) {
      try {
        await resetToBrazilian();
      } catch (error) {
        console.error('Erro ao resetar configurações:', error);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadFile(file);
    }
  };

  const handleRestoreBackup = async () => {
    if (!uploadFile) return;

    try {
      const text = await uploadFile.text();
      const backup = JSON.parse(text);
      
      if (backup.settings && Array.isArray(backup.settings)) {
        await restoreSettings(backup.settings);
        setUploadFile(null);
      } else {
        throw new Error('Formato de backup inválido');
      }
    } catch (error) {
      console.error('Erro ao restaurar backup:', error);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout
        header={<Header />}
        sidebar={<Sidebar />}
        breadcrumbs={<Breadcrumbs items={breadcrumbItems} />}
      >
        <div className="flex items-center justify-center min-h-[400px]">
          <LoadingSpinner size="lg" message="Carregando configurações..." />
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout
        header={<Header />}
        sidebar={<Sidebar />}
        breadcrumbs={<Breadcrumbs items={breadcrumbItems} />}
      >
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <p className="text-red-600 mb-4">Erro ao carregar configurações</p>
            <p className="text-gray-500">{error}</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      header={<Header />}
      sidebar={<Sidebar />}
      breadcrumbs={<Breadcrumbs items={breadcrumbItems} />}
    >
      <div className="space-y-6">
        {/* Header da página */}
        <PageHeader
          title="Configurações Gerais"
          subtitle="Gerencie as configurações do sistema"
        />

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon size={16} />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Conteúdo das tabs */}
        <div className="max-w-4xl">
          {activeTab === 'localization' && (
            <LocalizationTab
              settings={settings.localization || {}}
              defaults={defaults}
              onSave={handleSaveLocalization}
              isLoading={isUpdatingMultiple}
            />
          )}

          {activeTab === 'notifications' && (
            <NotificationsTab
              settings={settings.notifications || {}}
              onSave={handleSaveNotifications}
              isLoading={isUpdatingMultiple}
            />
          )}

          {activeTab === 'security' && (
            <SecurityTab
              settings={settings.security || {}}
              onSave={handleSaveSecurity}
              isLoading={isUpdatingMultiple}
            />
          )}

          {activeTab === 'backup' && (
            <BackupTab
              onDownloadBackup={downloadBackup}
              onResetToBrazilian={handleResetToBrazilian}
              onFileUpload={handleFileUpload}
              onRestoreBackup={handleRestoreBackup}
              uploadFile={uploadFile}
              isResetting={isResetting}
              isRestoring={isRestoring}
            />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

// Tab de Localização
interface LocalizationTabProps {
  settings: any;
  defaults?: any;
  onSave: (data: LocalizationSettings) => Promise<void>;
  isLoading: boolean;
}

const LocalizationTab: React.FC<LocalizationTabProps> = ({
  settings,
  defaults,
  onSave,
  isLoading,
}) => {
  const { register, handleSubmit, formState: { errors } } = useForm<LocalizationSettings>({
    defaultValues: {
      default_timezone: settings.default_timezone || 'America/Sao_Paulo',
      default_currency: settings.default_currency || 'BRL',
      default_locale: settings.default_locale || 'pt-BR',
      date_format: settings.date_format || 'dd/MM/yyyy',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-6">
      <Card>
        <CardHeader title="Configurações de Localização" />
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fuso Horário
              </label>
              <select
                {...register('default_timezone')}
                disabled={isLoading}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              >
                {defaults?.timezones?.map((tz: any) => (
                  <option key={tz.value} value={tz.value}>
                    {tz.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Moeda Padrão
              </label>
              <select
                {...register('default_currency')}
                disabled={isLoading}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              >
                {defaults?.currencies?.map((currency: any) => (
                  <option key={currency.value} value={currency.value}>
                    {currency.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Localização"
              {...register('default_locale')}
              disabled={isLoading}
              placeholder="pt-BR"
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Formato de Data
              </label>
              <select
                {...register('date_format')}
                disabled={isLoading}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="dd/MM/yyyy">DD/MM/AAAA</option>
                <option value="MM/dd/yyyy">MM/DD/AAAA</option>
                <option value="yyyy-MM-dd">AAAA-MM-DD</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" loading={isLoading}>
          <Save size={16} />
          Salvar Configurações
        </Button>
      </div>
    </form>
  );
};

// Tab de Notificações
interface NotificationsTabProps {
  settings: any;
  onSave: (data: NotificationSettings) => Promise<void>;
  isLoading: boolean;
}

const NotificationsTab: React.FC<NotificationsTabProps> = ({
  settings,
  onSave,
  isLoading,
}) => {
  const { register, handleSubmit } = useForm<NotificationSettings>({
    defaultValues: {
      email_notifications: settings.email_notifications ?? true,
      push_notifications: settings.push_notifications ?? true,
      sms_notifications: settings.sms_notifications ?? false,
      notification_frequency: settings.notification_frequency || 'immediate',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-6">
      <Card>
        <CardHeader title="Configurações de Notificações" />
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                {...register('email_notifications')}
                disabled={isLoading}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <label className="ml-2 block text-sm text-gray-900">
                Notificações por email
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                {...register('push_notifications')}
                disabled={isLoading}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <label className="ml-2 block text-sm text-gray-900">
                Notificações push
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                {...register('sms_notifications')}
                disabled={isLoading}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <label className="ml-2 block text-sm text-gray-900">
                Notificações por SMS
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Frequência das Notificações
            </label>
            <select
              {...register('notification_frequency')}
              disabled={isLoading}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="immediate">Imediata</option>
              <option value="daily">Diária</option>
              <option value="weekly">Semanal</option>
            </select>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" loading={isLoading}>
          <Save size={16} />
          Salvar Configurações
        </Button>
      </div>
    </form>
  );
};

// Tab de Segurança
interface SecurityTabProps {
  settings: any;
  onSave: (data: SecuritySettings) => Promise<void>;
  isLoading: boolean;
}

const SecurityTab: React.FC<SecurityTabProps> = ({
  settings,
  onSave,
  isLoading,
}) => {
  const { register, handleSubmit } = useForm<SecuritySettings>({
    defaultValues: {
      session_timeout: settings.session_timeout || 30,
      password_expiry_days: settings.password_expiry_days || 90,
      max_login_attempts: settings.max_login_attempts || 5,
      two_factor_required: settings.two_factor_required ?? false,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-6">
      <Card>
        <CardHeader title="Configurações de Segurança" />
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Timeout da Sessão (minutos)"
              type="number"
              {...register('session_timeout', { valueAsNumber: true })}
              disabled={isLoading}
            />

            <Input
              label="Expiração da Senha (dias)"
              type="number"
              {...register('password_expiry_days', { valueAsNumber: true })}
              disabled={isLoading}
            />
          </div>

          <Input
            label="Máximo de Tentativas de Login"
            type="number"
            {...register('max_login_attempts', { valueAsNumber: true })}
            disabled={isLoading}
          />

          <div className="flex items-center">
            <input
              type="checkbox"
              {...register('two_factor_required')}
              disabled={isLoading}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label className="ml-2 block text-sm text-gray-900">
              Exigir autenticação de dois fatores
            </label>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" loading={isLoading}>
          <Save size={16} />
          Salvar Configurações
        </Button>
      </div>
    </form>
  );
};

// Tab de Backup
interface BackupTabProps {
  onDownloadBackup: () => void;
  onResetToBrazilian: () => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRestoreBackup: () => void;
  uploadFile: File | null;
  isResetting: boolean;
  isRestoring: boolean;
}

const BackupTab: React.FC<BackupTabProps> = ({
  onDownloadBackup,
  onResetToBrazilian,
  onFileUpload,
  onRestoreBackup,
  uploadFile,
  isResetting,
  isRestoring,
}) => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="Backup das Configurações" />
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-600">
            Faça backup das suas configurações para restaurá-las posteriormente.
          </p>
          
          <Button onClick={onDownloadBackup}>
            <Download size={16} />
            Baixar Backup
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Restaurar Configurações" />
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-600">
            Restaure configurações a partir de um arquivo de backup.
          </p>
          
          <div className="space-y-4">
            <input
              type="file"
              accept=".json"
              onChange={onFileUpload}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
            />
            
            {uploadFile && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">
                  Arquivo selecionado: {uploadFile.name}
                </span>
                <Button
                  size="sm"
                  onClick={onRestoreBackup}
                  loading={isRestoring}
                >
                  <Upload size={16} />
                  Restaurar
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Configurações Padrão" />
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-600">
            Resetar todas as configurações para os padrões brasileiros.
          </p>
          
          <Button
            variant="outline"
            onClick={onResetToBrazilian}
            loading={isResetting}
          >
            <RotateCcw size={16} />
            Resetar para Padrões Brasileiros
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default ConfiguracoesGerais;
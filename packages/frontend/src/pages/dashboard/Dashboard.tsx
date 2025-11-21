import React from 'react'
import { 
  TrendingUp, 
  TrendingDown, 
  Package, 
  ShoppingCart, 
  Users, 
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { 
  Layout, 
  Header, 
  Sidebar, 
  PageHeader, 
  ContentGrid,
  Breadcrumbs 
} from '../../components/layout'
import { Card, CardHeader, CardContent } from '../../components/ui'

// Dados placeholder para demonstração
const statsData = [
  {
    title: 'Vendas do Mês',
    value: 'R$ 45.231',
    change: '+12.5%',
    trend: 'up' as const,
    icon: DollarSign,
  },
  {
    title: 'Pedidos Pendentes',
    value: '23',
    change: '-8.2%',
    trend: 'down' as const,
    icon: ShoppingCart,
  },
  {
    title: 'Produtos Ativos',
    value: '1.247',
    change: '+3.1%',
    trend: 'up' as const,
    icon: Package,
  },
  {
    title: 'Usuários Online',
    value: '12',
    change: '+5.4%',
    trend: 'up' as const,
    icon: Users,
  },
]

const systemStatusData = [
  {
    title: 'TikTok Shop',
    status: 'online' as const,
    lastSync: '2 min atrás',
    icon: Zap,
  },
  {
    title: 'WordPress',
    status: 'warning' as const,
    lastSync: '1 hora atrás',
    icon: Zap,
  },
  {
    title: 'Asaas',
    status: 'online' as const,
    lastSync: '5 min atrás',
    icon: Zap,
  },
]

const recentActivities = [
  {
    id: 1,
    type: 'order',
    message: 'Novo pedido #1234 recebido',
    time: '5 min atrás',
    icon: ShoppingCart,
  },
  {
    id: 2,
    type: 'product',
    message: 'Produto "Smartphone Galaxy" atualizado',
    time: '15 min atrás',
    icon: Package,
  },
  {
    id: 3,
    type: 'integration',
    message: 'Sincronização TikTok Shop concluída',
    time: '30 min atrás',
    icon: Zap,
  },
  {
    id: 4,
    type: 'user',
    message: 'Novo usuário cadastrado',
    time: '1 hora atrás',
    icon: Users,
  },
]

// Componente de estatística
const StatCard: React.FC<{
  title: string
  value: string
  change: string
  trend: 'up' | 'down'
  icon: React.ComponentType<{ className?: string }>
}> = ({ title, value, change, trend, icon: Icon }) => {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <div className="flex items-center mt-2">
              {trend === 'up' ? (
                <TrendingUp className="h-4 w-4 text-success-500 mr-1" />
              ) : (
                <TrendingDown className="h-4 w-4 text-error-500 mr-1" />
              )}
              <span className={`text-sm font-medium ${
                trend === 'up' ? 'text-success-600' : 'text-error-600'
              }`}>
                {change}
              </span>
              <span className="text-sm text-gray-500 ml-1">vs mês anterior</span>
            </div>
          </div>
          <div className="h-12 w-12 bg-primary-100 rounded-lg flex items-center justify-center">
            <Icon className="h-6 w-6 text-primary-600" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Componente de status do sistema
const SystemStatusCard: React.FC<{
  title: string
  status: 'online' | 'warning' | 'offline'
  lastSync: string
  icon: React.ComponentType<{ className?: string }>
}> = ({ title, status, lastSync, icon: Icon }) => {
  const statusConfig = {
    online: {
      color: 'text-success-600',
      bg: 'bg-success-100',
      icon: CheckCircle,
      label: 'Online',
    },
    warning: {
      color: 'text-warning-600',
      bg: 'bg-warning-100',
      icon: AlertTriangle,
      label: 'Atenção',
    },
    offline: {
      color: 'text-error-600',
      bg: 'bg-error-100',
      icon: AlertTriangle,
      label: 'Offline',
    },
  }

  const config = statusConfig[status]
  const StatusIcon = config.icon

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className={`h-8 w-8 ${config.bg} rounded-lg flex items-center justify-center mr-3`}>
              <Icon className={`h-4 w-4 ${config.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{title}</p>
              <p className="text-xs text-gray-500">{lastSync}</p>
            </div>
          </div>
          <div className="flex items-center">
            <StatusIcon className={`h-4 w-4 ${config.color} mr-1`} />
            <span className={`text-xs font-medium ${config.color}`}>
              {config.label}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Componente principal do Dashboard
export const Dashboard: React.FC = () => {
  const { user } = useAuth()

  const breadcrumbItems = [
    { label: 'Dashboard', current: true }
  ]

  return (
    <Layout
      sidebar={<Sidebar />}
      header={<Header />}
      breadcrumbs={<Breadcrumbs items={breadcrumbItems} showHome={false} />}
    >
      <div className="space-y-6">
        {/* Welcome Section */}
        <div>
          <PageHeader
            title={`Bem-vindo, ${user?.firstName || user?.email}!`}
            subtitle="Aqui está um resumo do seu negócio hoje."
          />
        </div>

        {/* Stats Grid */}
        <ContentGrid cols={4} gap="md">
          {statsData.map((stat, index) => (
            <StatCard
              key={index}
              title={stat.title}
              value={stat.value}
              change={stat.change}
              trend={stat.trend}
              icon={stat.icon}
            />
          ))}
        </ContentGrid>

        {/* Main Content Grid */}
        <ContentGrid cols={3} gap="md">
          {/* Recent Activities */}
          <div className="col-span-2">
            <Card>
              <CardHeader
                title="Atividades Recentes"
                subtitle="Últimas atualizações do sistema"
              />
              <CardContent>
                <div className="space-y-4">
                  {recentActivities.map((activity) => (
                    <div key={activity.id} className="flex items-center">
                      <div className="h-8 w-8 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
                        <activity.icon className="h-4 w-4 text-gray-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {activity.message}
                        </p>
                        <div className="flex items-center mt-1">
                          <Clock className="h-3 w-3 text-gray-400 mr-1" />
                          <span className="text-xs text-gray-500">
                            {activity.time}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* System Status */}
          <div>
            <Card>
              <CardHeader
                title="Status das Integrações"
                subtitle="Monitoramento em tempo real"
              />
              <CardContent>
                <div className="space-y-3">
                  {systemStatusData.map((system, index) => (
                    <SystemStatusCard
                      key={index}
                      title={system.title}
                      status={system.status}
                      lastSync={system.lastSync}
                      icon={system.icon}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </ContentGrid>

        {/* Quick Actions */}
        <Card>
          <CardHeader
            title="Ações Rápidas"
            subtitle="Acesso direto às funcionalidades mais usadas"
          />
          <CardContent>
            <ContentGrid cols={4} gap="sm">
              <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
                <Package className="h-6 w-6 text-primary-600 mb-2" />
                <p className="text-sm font-medium text-gray-900">Novo Produto</p>
                <p className="text-xs text-gray-500">Cadastrar produto</p>
              </button>
              
              <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
                <ShoppingCart className="h-6 w-6 text-primary-600 mb-2" />
                <p className="text-sm font-medium text-gray-900">Ver Pedidos</p>
                <p className="text-xs text-gray-500">Gerenciar pedidos</p>
              </button>
              
              <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
                <Zap className="h-6 w-6 text-primary-600 mb-2" />
                <p className="text-sm font-medium text-gray-900">Sincronizar</p>
                <p className="text-xs text-gray-500">Atualizar integrações</p>
              </button>
              
              <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
                <TrendingUp className="h-6 w-6 text-primary-600 mb-2" />
                <p className="text-sm font-medium text-gray-900">Relatórios</p>
                <p className="text-xs text-gray-500">Ver análises</p>
              </button>
            </ContentGrid>
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
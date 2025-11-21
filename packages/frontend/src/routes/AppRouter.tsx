import React, { Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { ProtectedRoute } from './ProtectedRoute'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'

// Lazy loading das páginas para otimização
const Dashboard = React.lazy(() => 
  import('../pages/dashboard/Dashboard').then(module => ({ default: module.Dashboard }))
)

const Login = React.lazy(() => 
  import('../pages/LoginPage').then(module => ({ default: module.LoginPage }))
)

const ResetPassword = React.lazy(() => 
  import('../pages/ResetPasswordPage').then(module => ({ default: module.ResetPasswordPage }))
)

const ForgotPassword = React.lazy(() => 
  import('../pages/ForgotPasswordPage').then(module => ({ default: module.ForgotPasswordPage }))
)

// Produtos
const ListaProdutos = React.lazy(() => import('../pages/products/ListaProdutos'))
const CadastroProduto = React.lazy(() => import('../pages/products/CadastroProduto'))

const Inventory = React.lazy(() => 
  Promise.resolve({ default: () => <div className="p-8"><h1 className="text-2xl font-bold">Estoque</h1><p>Página em desenvolvimento...</p></div> })
)

const Orders = React.lazy(() => 
  Promise.resolve({ default: () => <div className="p-8"><h1 className="text-2xl font-bold">Pedidos</h1><p>Página em desenvolvimento...</p></div> })
)

const Reports = React.lazy(() => 
  Promise.resolve({ default: () => <div className="p-8"><h1 className="text-2xl font-bold">Relatórios</h1><p>Página em desenvolvimento...</p></div> })
)

const Companies = React.lazy(() => 
  import('../pages/cadastros/empresas/ListaEmpresas')
)

const VisualizarEmpresa = React.lazy(() => 
  import('../pages/cadastros/empresas/VisualizarEmpresa').then(module => ({ default: module.default }))
)

const EditarEmpresa = React.lazy(() => 
  import('../pages/cadastros/empresas/EditarEmpresa').then(module => ({ default: module.default }))
)

const Users = React.lazy(() => 
  import('../pages/cadastros/usuarios/ListaUsuarios')
)

const Settings = React.lazy(() => 
  import('../pages/configuracoes/ConfiguracoesGerais')
)

const CadastroEmpresa = React.lazy(() => 
  import('../pages/cadastros/empresas/CadastroEmpresa')
)

const TikTokIntegration = React.lazy(() => 
  Promise.resolve({ default: () => <div className="p-8"><h1 className="text-2xl font-bold">TikTok Shop</h1><p>Página em desenvolvimento...</p></div> })
)

const WordPressIntegration = React.lazy(() => 
  import('../pages/settings/integrations/WordPress').then(module => ({ default: module.default }))
)

const AsaasIntegration = React.lazy(() => 
  Promise.resolve({ default: () => <div className="p-8"><h1 className="text-2xl font-bold">Asaas</h1><p>Página em desenvolvimento...</p></div> })
)

// Página 404
const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <h1 className="text-6xl font-bold text-gray-900">404</h1>
      <p className="text-xl text-gray-600 mt-4">Página não encontrada</p>
      <p className="text-gray-500 mt-2">A página que você está procurando não existe.</p>
      <a 
        href="/dashboard" 
        className="mt-6 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
      >
        Voltar ao Dashboard
      </a>
    </div>
  </div>
)

// Componente de loading para Suspense
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <LoadingSpinner size="lg" />
  </div>
)

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Rota raiz - exibe Login; se autenticado, Login redireciona para dashboard */}
          <Route path="/" element={<LoginRoute />} />

          {/* Rotas de autenticação (públicas) */}
          <Route path="/login" element={<LoginRoute />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Rotas protegidas */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />

          {/* Produtos e Estoque */}
          <Route 
            path="/produtos" 
            element={
              <ProtectedRoute>
                <ListaProdutos />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/produtos/novo" 
            element={
              <ProtectedRoute>
                <CadastroProduto />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/produtos/:id" 
            element={
              <ProtectedRoute>
                <CadastroProduto />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/estoque" 
            element={
              <ProtectedRoute>
                <Inventory />
              </ProtectedRoute>
            } 
          />

          {/* Pedidos */}
          <Route 
            path="/pedidos" 
            element={
              <ProtectedRoute>
                <Orders />
              </ProtectedRoute>
            } 
          />

          {/* Relatórios */}
          <Route 
            path="/relatorios" 
            element={
              <ProtectedRoute requiredRole="manager">
                <Reports />
              </ProtectedRoute>
            } 
          />

          {/* Cadastros */}
          <Route 
            path="/cadastros/empresas" 
            element={
              <ProtectedRoute requiredRole="admin">
                <Companies />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/cadastros/empresas/:id" 
            element={
              <ProtectedRoute requiredRole="admin">
                <VisualizarEmpresa />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/cadastros/empresas/:id/editar" 
            element={
              <ProtectedRoute requiredRole="admin">
                <EditarEmpresa />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/cadastros/empresas/nova" 
            element={
              <ProtectedRoute requiredRole="admin">
                <CadastroEmpresa />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/cadastros/usuarios" 
            element={
              <ProtectedRoute requiredRole="manager">
                <Users />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/cadastros/configuracoes" 
            element={
              <ProtectedRoute requiredRole="manager">
                <Settings />
              </ProtectedRoute>
            } 
          />

          {/* Integrações */}
          <Route 
            path="/integracoes/tiktok" 
            element={
              <ProtectedRoute requiredRole="manager">
                <TikTokIntegration />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/integracoes/wordpress" 
            element={
              <ProtectedRoute requiredRole="manager">
                <WordPressIntegration />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/integracoes/asaas" 
            element={
              <ProtectedRoute requiredRole="manager">
                <AsaasIntegration />
              </ProtectedRoute>
            } 
          />

          {/* Configurações gerais */}
          <Route 
            path="/configuracoes" 
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            } 
          />

          {/* Rota 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

// Hook para navegação programática
export const useNavigation = () => {
  const navigate = (path: string) => {
    window.location.href = path
  }

  const goBack = () => {
    window.history.back()
  }

  const goForward = () => {
    window.history.forward()
  }

  const reload = () => {
    window.location.reload()
  }

  return {
    navigate,
    goBack,
    goForward,
    reload,
  }
}
const LoginRoute: React.FC = () => {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }
  return <Login />
}

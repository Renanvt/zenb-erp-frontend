import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth, useHasRole } from '../../hooks/useAuth'
import { AuthLoading } from './LoadingSpinner'
import { User } from '../../types/auth'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRoles?: User['role'][]
  fallback?: React.ReactNode
  redirectTo?: string
}

export function ProtectedRoute({
  children,
  requiredRoles = [],
  fallback,
  redirectTo = '/login'
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth()
  const hasRequiredRole = useHasRole(requiredRoles)
  const location = useLocation()

  // Mostrar loading enquanto verifica autenticação
  if (isLoading) {
    return <AuthLoading message="Verificando permissões..." />
  }

  // Redirecionar para login se não estiver autenticado
  if (!isAuthenticated) {
      if (location.pathname === redirectTo) {
        return <></>
      }
      return (
        <Navigate 
          to={redirectTo} 
          state={{ from: location }} 
          replace 
        />
      )
  }

  // Verificar se tem as roles necessárias
  if (requiredRoles.length > 0 && !hasRequiredRole) {
    // Se forneceu um fallback customizado, usar ele
    if (fallback) {
      return <>{fallback}</>
    }

    // Senão, mostrar página de acesso negado
    return <AccessDenied userRole={user?.role} requiredRoles={requiredRoles} />
  }

  // Se passou por todas as verificações, renderizar o conteúdo
  return <>{children}</>
}

interface AccessDeniedProps {
  userRole?: User['role']
  requiredRoles: User['role'][]
}

function AccessDenied({ userRole, requiredRoles }: AccessDeniedProps) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-6 text-center">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
          <svg
            className="h-6 w-6 text-red-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
        </div>
        
        <h3 className="mt-4 text-lg font-medium text-gray-900">
          Acesso Negado
        </h3>
        
        <p className="mt-2 text-sm text-gray-500">
          Você não tem permissão para acessar esta página.
        </p>
        
        <div className="mt-4 text-xs text-gray-400">
          <p>Seu nível: <span className="font-medium">{userRole}</span></p>
          <p>Necessário: <span className="font-medium">{requiredRoles.join(', ')}</span></p>
        </div>
        
        <div className="mt-6">
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Voltar
          </button>
        </div>
      </div>
    </div>
  )
}

// Componentes específicos para diferentes níveis de acesso
export function AdminRoute({ children, fallback }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  return (
    <ProtectedRoute requiredRoles={['ADMIN']} fallback={fallback}>
      {children}
    </ProtectedRoute>
  )
}

export function ManagerRoute({ children, fallback }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  return (
    <ProtectedRoute requiredRoles={['ADMIN', 'MANAGER']} fallback={fallback}>
      {children}
    </ProtectedRoute>
  )
}

export function UserRoute({ children, fallback }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  return (
    <ProtectedRoute requiredRoles={['ADMIN', 'MANAGER', 'USER']} fallback={fallback}>
      {children}
    </ProtectedRoute>
  )
}

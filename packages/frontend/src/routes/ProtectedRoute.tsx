import React, { useRef } from 'react'
import Cookies from 'js-cookie'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: 'admin' | 'manager' | 'user'
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredRole 
}) => {
  const { isAuthenticated, user, isLoading } = useAuth()
  const location = useLocation()
  const redirectedLoginRef = useRef(false)
  const redirectedRoleRef = useRef(false)

  // Mostrar loading enquanto verifica autenticação
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  // Redirecionar para login se não autenticado
  if (!isAuthenticated) {
    // Evitar loop: não navegar se já estamos na página de login
    if (location.pathname !== '/login' && !redirectedLoginRef.current) {
      redirectedLoginRef.current = true
      return <Navigate to="/login" state={{ from: location }} replace />
    }
    return <></>
  }

  // Verificar role se especificado
  if (requiredRole && user?.role?.toLowerCase() !== requiredRole) {
    // Verificar hierarquia de roles
    const roleHierarchy = {
      'admin': 3,
      'manager': 2,
      'user': 1
    }

    const userRoleLevel = roleHierarchy[user?.role?.toLowerCase() as keyof typeof roleHierarchy] || 0
    const requiredRoleLevel = roleHierarchy[requiredRole]

    if (userRoleLevel < requiredRoleLevel) {
      // Evitar loop: não navegar se já estamos no destino
      if (location.pathname !== '/dashboard' && !redirectedRoleRef.current) {
        redirectedRoleRef.current = true
        return <Navigate to="/dashboard" replace />
      }
      return <></>
    }
  }

  return <>{children}</>
}

// Hook para verificar permissões
export const usePermissions = () => {
  const { user } = useAuth()

  const hasRole = (role: 'admin' | 'manager' | 'user') => {
    if (!user?.role) return false

    const roleHierarchy = {
      'admin': 3,
      'manager': 2,
      'user': 1
    }

    const userRoleLevel = roleHierarchy[user.role.toLowerCase() as keyof typeof roleHierarchy] || 0
    const requiredRoleLevel = roleHierarchy[role]

    return userRoleLevel >= requiredRoleLevel
  }

  const canAccess = (resource: string) => {
    // Definir permissões por recurso
    const permissions = {
      'users': ['admin', 'manager'],
      'companies': ['admin'],
      'settings': ['admin', 'manager'],
      'products': ['admin', 'manager', 'user'],
      'orders': ['admin', 'manager', 'user'],
      'reports': ['admin', 'manager'],
      'integrations': ['admin', 'manager'],
    }

    const allowedRoles = permissions[resource as keyof typeof permissions] || []
    return allowedRoles.includes(user?.role?.toLowerCase() as string)
  }

  return {
    hasRole,
    canAccess,
    isAdmin: hasRole('admin'),
    isManager: hasRole('manager'),
    isUser: hasRole('user'),
  }
}

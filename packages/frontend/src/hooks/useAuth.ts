import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '../services/auth'
import { supabaseAuthService } from '../services/supabase-auth'
import {
  LoginCredentials,
  User,
  AuthContextType
} from '../types/auth'

// Chaves para React Query
export const AUTH_QUERY_KEYS = {
  user: ['auth', 'user'] as const,
  me: ['auth', 'me'] as const,
}

/**
 * Hook principal de autenticação
 */
export function useAuth(): AuthContextType {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const USE_SUPABASE = (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_USE_SUPABASE_AUTH === 'true')

  // Query para verificar se o usuário está autenticado
  const { data, isLoading: isLoadingUser, error: meError } = useQuery({
    queryKey: AUTH_QUERY_KEYS.me,
    queryFn: USE_SUPABASE ? supabaseAuthService.me : authService.me,
    enabled: !isRefreshing,
    retry: false,
    staleTime: 5 * 60 * 1000,
  })

  // Mutation para login
  const loginMutation = useMutation({
    mutationFn: USE_SUPABASE ? supabaseAuthService.login : authService.login,
    onSuccess: (resp: any) => {
      setError(null)
      const userData = USE_SUPABASE ? resp : resp.user
      queryClient.setQueryData(AUTH_QUERY_KEYS.me, { user: userData })
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.user })
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Erro no login'
      setError(errorMessage)
    }
  })

  // Mutation para logout
  const logoutMutation = useMutation({
    mutationFn: USE_SUPABASE ? supabaseAuthService.logout : authService.logout,
    onSuccess: () => {
      setError(null)
      queryClient.clear()
      navigate('/login', { replace: true })
    },
    onError: () => {
      queryClient.clear()
      navigate('/login', { replace: true })
    }
  })

  // Função para login
  const login = useCallback(async (credentials: LoginCredentials) => {
    setError(null)
    const resp = await loginMutation.mutateAsync(credentials)
    return resp
  }, [loginMutation])

  // Função para logout
  const logout = useCallback(() => {
    queryClient.clear()
    navigate('/login', { replace: true })
    logoutMutation.mutate()
  }, [queryClient, navigate, logoutMutation])

  // Função para refresh token (chamada automaticamente pelos interceptors)
  const refreshToken = useCallback(async () => {
    try {
      if (USE_SUPABASE) {
        const userData = await supabaseAuthService.me()
        queryClient.setQueryData(AUTH_QUERY_KEYS.me, userData)
      } else {
        const refreshed = await authService.status().catch(() => null)
        if (!refreshed) {}
        const userData = await authService.me()
        queryClient.setQueryData(AUTH_QUERY_KEYS.me, userData)
      }
    } catch {}
  }, [queryClient])

  // Função para limpar erro
  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // Verificar se está autenticado
  const isAuthenticated = !!data?.user

  // Loading state
  const isLoading = loginMutation.isPending || logoutMutation.isPending || isLoadingUser || isRefreshing

  // Sincronizar com mudanças nos cookies (ex: logout em outra aba)
  useEffect(() => {
    const interval = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.me })
    }, 30000)
    return () => {
      clearInterval(interval)
    }
  }, [queryClient])

  return {
    user: data?.user ?? null,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    refreshToken,
    clearError,
  }
}

/**
 * Hook para forgot password
 */
export function useForgotPassword() {
  return useMutation({
    mutationFn: authService.forgotPassword,
  })
}

/**
 * Hook para reset password
 */
export function useResetPassword() {
  return useMutation({
    mutationFn: authService.resetPassword,
  })
}

/**
 * Hook para verificar se o usuário tem uma role específica
 */
export function useHasRole(requiredRoles: User['role'][] = []) {
  const { user } = useAuth()
  
  if (!user || requiredRoles.length === 0) {
    return true
  }
  
  const required = requiredRoles.map((r) => r.toUpperCase()) as User['role'][]
  return required.includes(user.role)
}

/**
 * Hook para verificar se o usuário é admin
 */
export function useIsAdmin() {
  const { user } = useAuth()
  return user?.role === 'ADMIN'
}

/**
 * Hook para verificar se o usuário é manager ou admin
 */
export function useIsManager() {
  const { user } = useAuth()
  return user?.role === 'ADMIN' || user?.role === 'MANAGER'
}

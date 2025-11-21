import axios, { AxiosResponse } from 'axios'
import Cookies from 'js-cookie'
import {
  LoginCredentials,
  AuthResponse,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  User,
  AuthTokens
} from '../types/auth'

// Configuração base da API
// Em desenvolvimento, usar proxy do Vite. Em produção, usar VITE_API_URL
const API_BASE_URL = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_URL || 'http://localhost:3001')

// Instância do axios para autenticação
const authApi = axios.create({
  baseURL: `${API_BASE_URL}/api/auth`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
  withCredentials: true,
})

// Interceptor para adicionar token automaticamente
authApi.interceptors.request.use((config) => config, (error) => Promise.reject(error))

// Interceptor para lidar com respostas e refresh token
authApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

  if (error.response?.status === 401 && !originalRequest._retry) {
    originalRequest._retry = true

    try {
      await refreshAccessToken()
      return authApi(originalRequest)
    } catch (refreshError) {
      // Não limpar cookies aqui; deixar o hook de autenticação decidir.
      // Apenas propagar o erro para que a UI/he hook possam tratar.
      return Promise.reject(refreshError)
    }
  }

    return Promise.reject(error)
  }
)

// Funções de gerenciamento de cookies
export const setAuthCookies = (_tokens: AuthTokens, user: User) => {
  Cookies.set('user', JSON.stringify(user), { expires: 7, secure: true, sameSite: 'Lax' })
}

export const clearAuthCookies = () => {
  Cookies.remove('user')
}

export const getStoredUser = (): User | null => {
  try {
    const userStr = Cookies.get('user')
    return userStr ? JSON.parse(userStr) : null
  } catch {
    return null
  }
}

export const getStoredTokens = () => {
  return {
    accessToken: undefined,
    refreshToken: undefined,
  }
}

// Serviços de autenticação
export const authService = {
  /**
   * Login do usuário
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await authApi.post('/login', credentials)
    const raw = response.data as any
    const payload = raw && raw.data ? raw.data : raw
    const user: User = payload.user
    const tokens: AuthTokens = payload.tokens || { accessToken: '', refreshToken: '', expiresIn: 0 }
    setAuthCookies(tokens, user)
    return { message: raw.message || 'Login realizado com sucesso', user, tokens }
  },

  /**
   * Logout do usuário
   */
  async logout(): Promise<void> {
    try {
      await authApi.post('/logout')
    } catch (error) {
      // Mesmo se a API falhar, limpar cookies localmente
      console.warn('Erro no logout da API:', error)
    } finally {
      clearAuthCookies()
    }
  },

  /**
   * Obter dados do usuário autenticado
   */
  async me(): Promise<{ user: User }> {
    const response = await authApi.get('/me')
    const raw = response.data as any
    const payload = raw && raw.data ? raw.data : raw
    return { user: payload.user }
  },

  /**
   * Solicitar reset de senha
   */
  async forgotPassword(data: ForgotPasswordRequest): Promise<{ message: string }> {
    const response: AxiosResponse<{ message: string }> = await authApi.post('/forgot-password', data)
    return response.data
  },

  /**
   * Resetar senha
   */
  async resetPassword(data: ResetPasswordRequest): Promise<{ message: string }> {
    const response: AxiosResponse<{ message: string }> = await authApi.post('/reset-password', data)
    return response.data
  },

  /**
   * Verificar status da autenticação
   */
  async status(): Promise<any> {
    const response = await authApi.get('/status')
    return response.data
  }
}

/**
 * Renovar token de acesso (função separada para uso nos interceptors)
 */
async function refreshAccessToken(): Promise<{ tokens: AuthTokens }> {
  const response: AxiosResponse<{ tokens: AuthTokens }> = await axios.post(
    `${API_BASE_URL}/api/auth/refresh`,
    {},
    {
      headers: { 'Content-Type': 'application/json' },
      timeout: 5000,
      withCredentials: true,
    }
  )
  return response.data
}

export { refreshAccessToken }

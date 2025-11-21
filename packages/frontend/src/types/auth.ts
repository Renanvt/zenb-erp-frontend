// Tipos de autenticação para o frontend

export interface User {
  id: string
  email: string
  firstName?: string | null
  lastName?: string | null
  role: 'ADMIN' | 'MANAGER' | 'USER'
  companyId?: string
  active: boolean
  createdAt: string
  updatedAt: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export interface AuthResponse {
  message: string
  user: User
  tokens: AuthTokens
}

export interface AuthError {
  error: string
  code: string
  details?: any[]
}

export interface ForgotPasswordRequest {
  email: string
}

export interface ResetPasswordRequest {
  token: string
  password: string
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

// Tipos para React Query
export interface LoginMutationData {
  credentials: LoginCredentials
}

export interface RefreshTokenData {
  refreshToken: string
}

// Tipos para formulários
export interface LoginFormData {
  email: string
  password: string
  rememberMe?: boolean
}

export interface ForgotPasswordFormData {
  email: string
}

export interface ResetPasswordFormData {
  password: string
  confirmPassword: string
}

// Tipos para API responses
export interface ApiResponse<T = any> {
  data?: T
  error?: string
  code?: string
  message?: string
}

// Tipos para cookies
export interface AuthCookies {
  accessToken?: string
  refreshToken?: string
  user?: string
}

// Tipos para proteção de rotas
export interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRoles?: User['role'][]
  fallback?: React.ReactNode
}

// Tipos para contexto de autenticação
export interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  login: (credentials: LoginCredentials) => Promise<AuthResponse>
  logout: () => void
  refreshToken: () => Promise<void>
  clearError: () => void
}
import { z } from 'zod'

// Schema para login
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email é obrigatório')
    .email('Email deve ser válido')
    .max(255, 'Email muito longo'),
  password: z
    .string()
    .min(1, 'Senha é obrigatória')
    .min(6, 'Senha deve ter pelo menos 6 caracteres')
    .max(255, 'Senha muito longa'),
  rememberMe: z.boolean().optional()
})

// Schema para forgot password
export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, 'Email é obrigatório')
    .email('Email deve ser válido')
    .max(255, 'Email muito longo')
})

// Schema para reset password
export const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(8, 'Senha deve ter pelo menos 8 caracteres')
    .max(255, 'Senha muito longa')
    .regex(/[A-Z]/, 'Senha deve conter pelo menos uma letra maiúscula')
    .regex(/[a-z]/, 'Senha deve conter pelo menos uma letra minúscula')
    .regex(/[0-9]/, 'Senha deve conter pelo menos um número')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Senha deve conter pelo menos um caractere especial'),
  confirmPassword: z
    .string()
    .min(1, 'Confirmação de senha é obrigatória')
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Senhas não coincidem',
  path: ['confirmPassword']
})

// Schema para mudança de senha (futuro)
export const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, 'Senha atual é obrigatória'),
  newPassword: z
    .string()
    .min(8, 'Nova senha deve ter pelo menos 8 caracteres')
    .max(255, 'Nova senha muito longa')
    .regex(/[A-Z]/, 'Nova senha deve conter pelo menos uma letra maiúscula')
    .regex(/[a-z]/, 'Nova senha deve conter pelo menos uma letra minúscula')
    .regex(/[0-9]/, 'Nova senha deve conter pelo menos um número')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Nova senha deve conter pelo menos um caractere especial'),
  confirmNewPassword: z
    .string()
    .min(1, 'Confirmação da nova senha é obrigatória')
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: 'Novas senhas não coincidem',
  path: ['confirmNewPassword']
})

// Tipos inferidos dos schemas
export type LoginFormData = z.infer<typeof loginSchema>
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>

// Validadores customizados
export const validateEmail = (email: string): boolean => {
  return loginSchema.shape.email.safeParse(email).success
}

export const validatePassword = (password: string): { isValid: boolean; errors: string[] } => {
  const passwordSchema = z
    .string()
    .min(8, 'Senha deve ter pelo menos 8 caracteres')
    .regex(/[A-Z]/, 'Senha deve conter pelo menos uma letra maiúscula')
    .regex(/[a-z]/, 'Senha deve conter pelo menos uma letra minúscula')
    .regex(/[0-9]/, 'Senha deve conter pelo menos um número')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Senha deve conter pelo menos um caractere especial')

  const result = passwordSchema.safeParse(password)
  
  if (result.success) {
    return { isValid: true, errors: [] }
  }
  
  return {
    isValid: false,
    errors: result.error.errors.map((err: any) => err.message)
  }
}

// Mensagens de erro customizadas em português
export const authErrorMessages = {
  required: 'Este campo é obrigatório',
  email: {
    invalid: 'Email deve ser válido',
    required: 'Email é obrigatório',
    tooLong: 'Email muito longo'
  },
  password: {
    required: 'Senha é obrigatória',
    tooShort: 'Senha deve ter pelo menos 8 caracteres',
    tooLong: 'Senha muito longa',
    missingUppercase: 'Senha deve conter pelo menos uma letra maiúscula',
    missingLowercase: 'Senha deve conter pelo menos uma letra minúscula',
    missingNumber: 'Senha deve conter pelo menos um número',
    missingSpecial: 'Senha deve conter pelo menos um caractere especial',
    noMatch: 'Senhas não coincidem'
  },
  login: {
    invalidCredentials: 'Email ou senha incorretos',
    accountLocked: 'Conta bloqueada temporariamente',
    tooManyAttempts: 'Muitas tentativas. Tente novamente em alguns minutos'
  },
  general: {
    networkError: 'Erro de conexão. Verifique sua internet',
    serverError: 'Erro interno do servidor. Tente novamente',
    unknownError: 'Erro desconhecido. Tente novamente'
  }
}
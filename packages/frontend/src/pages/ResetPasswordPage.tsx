import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { Lock, Eye, EyeOff, AlertCircle, CheckCircle, Loader2 } from 'lucide-react'
import { useResetPassword } from '../hooks/useAuth'
import { resetPasswordSchema, type ResetPasswordFormData } from '../schemas/auth'

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  
  const token = searchParams.get('token')
  const resetPasswordMutation = useResetPassword()

  // Redirecionar se não houver token
  useEffect(() => {
    if (!token) {
      navigate('/forgot-password', { replace: true })
    }
  }, [token, navigate])

  // Configurar formulário com React Hook Form + Zod
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError: setFormError,
    watch
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: ''
    }
  })

  const password = watch('password')

  // Limpar erro quando usuário começar a digitar
  useEffect(() => {
    if (resetPasswordMutation.error) {
      const timer = setTimeout(() => {
        resetPasswordMutation.reset()
      }, 5000)
      
      return () => clearTimeout(timer)
    }
  }, [resetPasswordMutation.error, resetPasswordMutation.reset])

  // Submeter formulário
  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!token) {
      setFormError('root', {
        message: 'Token de reset inválido ou expirado.'
      })
      return
    }

    try {
      await resetPasswordMutation.mutateAsync({
        token,
        password: data.password
      })
      setIsSuccess(true)
    } catch (err: any) {
      // Tratar erros específicos
      if (err.response?.status === 400) {
        const errorCode = err.response?.data?.code
        if (errorCode === 'INVALID_RESET_TOKEN') {
          setFormError('root', {
            message: 'Token de reset inválido ou expirado. Solicite um novo link.'
          })
        } else if (errorCode === 'WEAK_PASSWORD') {
          setFormError('password', {
            message: 'Senha não atende aos critérios de segurança.'
          })
        } else {
          setFormError('root', {
            message: err.response?.data?.error || 'Erro ao resetar senha.'
          })
        }
      } else {
        setFormError('root', {
          message: 'Erro interno. Tente novamente.'
        })
      }
    }
  }

  const isFormLoading = resetPasswordMutation.isPending || isSubmitting

  // Se não houver token, não renderizar nada (será redirecionado)
  if (!token) {
    return null
  }

  // Se foi resetado com sucesso, mostrar tela de confirmação
  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full space-y-8">
          {/* Header */}
          <div className="text-center">
            <div className="mx-auto h-12 w-12 bg-green-600 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-white" />
            </div>
            <h2 className="mt-6 text-3xl font-bold text-gray-900">
              Senha Redefinida!
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Sua senha foi alterada com sucesso
            </p>
          </div>

          {/* Conteúdo */}
          <div className="bg-white py-8 px-6 shadow-lg rounded-lg">
            <div className="text-center space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-md p-4">
                <div className="flex">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                  <div className="ml-3">
                    <p className="text-sm text-green-800">
                      Sua senha foi redefinida com sucesso. Agora você pode fazer login com sua nova senha.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <Link
                  to="/login"
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Fazer Login
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-blue-600 rounded-lg flex items-center justify-center">
            <Lock className="h-6 w-6 text-white" />
          </div>
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            Redefinir Senha
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Digite sua nova senha
          </p>
        </div>

        {/* Formulário */}
        <div className="bg-white py-8 px-6 shadow-lg rounded-lg">
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            {/* Nova Senha */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Nova Senha
              </label>
              <div className="mt-1 relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`appearance-none block w-full px-3 py-2 pr-10 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                    errors.password ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Sua nova senha"
                  disabled={isFormLoading}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isFormLoading}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle className="h-4 w-4 mr-1" />
                  {errors.password.message}
                </p>
              )}
              
              {/* Indicador de força da senha */}
              {password && (
                <div className="mt-2">
                  <div className="text-xs text-gray-600 space-y-1">
                    <p className="font-medium">Critérios da senha:</p>
                    <div className="grid grid-cols-2 gap-1 text-xs">
                      <span className={password.length >= 8 ? 'text-green-600' : 'text-gray-400'}>
                        ✓ 8+ caracteres
                      </span>
                      <span className={/[A-Z]/.test(password) ? 'text-green-600' : 'text-gray-400'}>
                        ✓ Maiúscula
                      </span>
                      <span className={/[a-z]/.test(password) ? 'text-green-600' : 'text-gray-400'}>
                        ✓ Minúscula
                      </span>
                      <span className={/[0-9]/.test(password) ? 'text-green-600' : 'text-gray-400'}>
                        ✓ Número
                      </span>
                      <span className={/[!@#$%^&*(),.?":{}|<>]/.test(password) ? 'text-green-600' : 'text-gray-400'}>
                        ✓ Especial
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Confirmar Senha */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                Confirmar Nova Senha
              </label>
              <div className="mt-1 relative">
                <input
                  {...register('confirmPassword')}
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`appearance-none block w-full px-3 py-2 pr-10 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                    errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Confirme sua nova senha"
                  disabled={isFormLoading}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={isFormLoading}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle className="h-4 w-4 mr-1" />
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {/* Erro geral */}
            {(resetPasswordMutation.error || errors.root) && (
              <div className="bg-red-50 border border-red-200 rounded-md p-3">
                <div className="flex">
                  <AlertCircle className="h-5 w-5 text-red-400" />
                  <div className="ml-3">
                    <p className="text-sm text-red-800">
                      {(resetPasswordMutation.error as any)?.response?.data?.error || errors.root?.message}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Botão de submit */}
            <div>
              <button
                type="submit"
                disabled={isFormLoading}
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isFormLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Redefinindo...
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4 mr-2" />
                    Redefinir Senha
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Link para voltar */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">ou</span>
              </div>
            </div>

            <div className="mt-6 text-center">
              <Link
                to="/login"
                className="text-sm text-blue-600 hover:text-blue-500"
              >
                Voltar ao Login
              </Link>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-500">
          <p>© 2025 Zenb ERP. Todos os direitos reservados.</p>
        </div>
      </div>
    </div>
  )
}
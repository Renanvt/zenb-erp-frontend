import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Save, X, Eye, EyeOff } from 'lucide-react';
import { clsx } from 'clsx';

import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardHeader, CardContent } from '../ui/Card';

import {
  validateCPF,
  validatePhone,
  validateEmail,
  cpfMask,
  phoneMask,
} from '../../utils/validators';

import { 
  User as UserType, 
  CreateUserData, 
  UpdateUserData,
  roleLabels 
} from '../../hooks/useUsers';

// Schema de validação
const createUserSchema = z.object({
  email: z.string().min(1, 'Email é obrigatório').refine(validateEmail, 'Email inválido'),
  firstName: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  lastName: z.string().min(2, 'Sobrenome deve ter pelo menos 2 caracteres'),
  cpf: z.string().optional().refine((val) => !val || validateCPF(val), 'CPF inválido'),
  phone: z.string().optional().refine((val) => !val || validatePhone(val), 'Telefone inválido'),
  role: z.enum(['ADMIN', 'MANAGER', 'USER']),
  password: z.string().min(8, 'Senha deve ter pelo menos 8 caracteres'),
  confirmPassword: z.string().min(1, 'Confirmação de senha é obrigatória'),
  active: z.boolean().default(true),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Senhas não coincidem',
  path: ['confirmPassword'],
});

const updateUserSchema = z.object({
  email: z.string().min(1, 'Email é obrigatório').refine(validateEmail, 'Email inválido'),
  firstName: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  lastName: z.string().min(2, 'Sobrenome deve ter pelo menos 2 caracteres'),
  cpf: z.string().optional().refine((val) => !val || validateCPF(val), 'CPF inválido'),
  phone: z.string().optional().refine((val) => !val || validatePhone(val), 'Telefone inválido'),
  role: z.enum(['ADMIN', 'MANAGER', 'USER']),
  password: z.string().optional(),
  confirmPassword: z.string().optional(),
  active: z.boolean().default(true),
}).refine((data) => {
  if (data.password && data.confirmPassword) {
    return data.password === data.confirmPassword;
  }
  if (data.password && !data.confirmPassword) {
    return false;
  }
  return true;
}, {
  message: 'Senhas não coincidem',
  path: ['confirmPassword'],
});

type UserFormData = z.infer<typeof createUserSchema>;

export interface UserFormProps {
  user?: UserType;
  onSubmit: (data: CreateUserData | UpdateUserData) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
  className?: string;
}

export const UserForm: React.FC<UserFormProps> = ({
  user,
  onSubmit,
  onCancel,
  isLoading = false,
  className,
}) => {
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  const isEditing = !!user;
  const schema = isEditing ? updateUserSchema : createUserSchema;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<UserFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: user?.email || '',
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      cpf: user?.cpf || '',
      phone: user?.phone || '',
      role: user?.role || 'USER',
      password: '',
      confirmPassword: '',
      active: user?.active ?? true,
    },
  });

  const handleFormSubmit = async (data: UserFormData) => {
    try {
      const submitData: any = { ...data };
      
      // Se estiver editando e não forneceu senha, remover campos de senha
      if (isEditing && !data.password) {
        delete submitData.password;
        delete submitData.confirmPassword;
      }

      await onSubmit(submitData);
    } catch (error) {
      console.error('Erro ao salvar usuário:', error);
    }
  };

  // Máscaras para inputs
  const handleCPFChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const masked = cpfMask(e.target.value);
    setValue('cpf', masked);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const masked = phoneMask(e.target.value);
    setValue('phone', masked);
  };

  return (
    <div className={clsx('space-y-6', className)}>
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* Informações Pessoais */}
        <Card>
          <CardHeader title="Informações Pessoais" />
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nome *"
                {...register('firstName')}
                error={errors.firstName?.message}
                disabled={isLoading}
              />

              <Input
                label="Sobrenome *"
                {...register('lastName')}
                error={errors.lastName?.message}
                disabled={isLoading}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Email *"
                type="email"
                {...register('email')}
                error={errors.email?.message}
                disabled={isLoading}
              />

              <Input
                label="CPF"
                {...register('cpf')}
                onChange={handleCPFChange}
                error={errors.cpf?.message}
                disabled={isLoading}
                placeholder="000.000.000-00"
              />
            </div>

            <Input
              label="Telefone"
              {...register('phone')}
              onChange={handlePhoneChange}
              error={errors.phone?.message}
              disabled={isLoading}
              placeholder="(11) 99999-9999"
            />
          </CardContent>
        </Card>

        {/* Acesso e Permissões */}
        <Card>
          <CardHeader title="Acesso e Permissões" />
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Perfil de Acesso *
                </label>
                <select
                  {...register('role')}
                  disabled={isLoading}
                  className={clsx(
                    'w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm',
                    'focus:outline-none focus:ring-primary-500 focus:border-primary-500',
                    'disabled:bg-gray-50 disabled:text-gray-500',
                    {
                      'border-red-300': errors.role,
                    }
                  )}
                >
                  {Object.entries(roleLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                {errors.role && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.role.message}
                  </p>
                )}
                
                {/* Descrição dos perfis */}
                <div className="mt-2 text-xs text-gray-500">
                  <p><strong>Administrador:</strong> Acesso total ao sistema</p>
                  <p><strong>Gerente:</strong> Gestão operacional e relatórios</p>
                  <p><strong>Usuário:</strong> Operações básicas</p>
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  {...register('active')}
                  disabled={isLoading}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-sm text-gray-900">
                  Usuário ativo
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Senha */}
        <Card>
          <CardHeader 
            title={isEditing ? "Alterar Senha" : "Senha de Acesso"} 
            subtitle={isEditing ? "Deixe em branco para manter a senha atual" : undefined}
          />
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Input
                  label={isEditing ? "Nova Senha" : "Senha *"}
                  type={showPassword ? "text" : "password"}
                  {...register('password')}
                  error={errors.password?.message}
                  disabled={isLoading}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  }
                />
              </div>

              <div className="relative">
                <Input
                  label={isEditing ? "Confirmar Nova Senha" : "Confirmar Senha *"}
                  type={showConfirmPassword ? "text" : "password"}
                  {...register('confirmPassword')}
                  error={errors.confirmPassword?.message}
                  disabled={isLoading}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  }
                />
              </div>
            </div>

            {!isEditing && (
              <div className="text-xs text-gray-500">
                <p>A senha deve ter pelo menos 8 caracteres</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Botões de ação */}
        <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading || isSubmitting}
            >
              <X size={16} />
              Cancelar
            </Button>
          )}

          <Button
            type="submit"
            loading={isLoading || isSubmitting}
            disabled={isLoading || isSubmitting}
          >
            <Save size={16} />
            {isEditing ? 'Atualizar' : 'Criar'} Usuário
          </Button>
        </div>
      </form>
    </div>
  );
};

export default UserForm;
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye,
  MoreVertical,
  UserCheck,
  UserX,
  Filter,
  Download
} from 'lucide-react';

import { Layout, DashboardLayout, PageHeader, ContentGrid } from '../../../components/layout';
import { Header } from '../../../components/layout/Header';
import { Sidebar } from '../../../components/layout/Sidebar';
import { Breadcrumbs } from '../../../components/layout/Breadcrumbs';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Card, CardHeader, CardContent } from '../../../components/ui/Card';
import { LoadingSpinner } from '../../../components/ui/LoadingSpinner';

import { 
  useUsers, 
  User, 
  roleLabels, 
  getRoleLabel, 
  getRoleColor 
} from '../../../hooks/useUsers';
import { formatCPF, formatPhone } from '../../../utils/validators';

export const ListaUsuarios: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ADMIN' | 'MANAGER' | 'USER' | ''>('');
  const [activeFilter, setActiveFilter] = useState<boolean | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  
  const { 
    users, 
    pagination, 
    isLoading, 
    deleteUser, 
    bulkUpdateUsers,
    isDeleting,
    isBulkUpdating,
    error 
  } = useUsers({ 
    search: search || undefined,
    role: roleFilter || undefined,
    active: activeFilter,
    page, 
    limit: 12 
  });

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleRoleFilter = (role: string) => {
    setRoleFilter(role as any);
    setPage(1);
  };

  const handleActiveFilter = (active: string) => {
    setActiveFilter(active === '' ? undefined : active === 'true');
    setPage(1);
  };

  const handleEdit = (user: User) => {
    navigate(`/cadastros/usuarios/${user.id}/editar`);
  };

  const handleView = (user: User) => {
    navigate(`/cadastros/usuarios/${user.id}`);
  };

  const handleDelete = async (user: User) => {
    if (window.confirm(`Tem certeza que deseja deletar o usuário "${user.fullName || user.email}"?`)) {
      try {
        await deleteUser(user.id);
      } catch (error) {
        console.error('Erro ao deletar usuário:', error);
      }
    }
  };

  const handleSelectUser = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(users.map(user => user.id));
    }
  };

  const handleBulkActivate = async () => {
    if (selectedUsers.length === 0) return;
    
    try {
      await bulkUpdateUsers({
        userIds: selectedUsers,
        active: true,
      });
      setSelectedUsers([]);
    } catch (error) {
      console.error('Erro ao ativar usuários:', error);
    }
  };

  const handleBulkDeactivate = async () => {
    if (selectedUsers.length === 0) return;
    
    if (window.confirm(`Tem certeza que deseja desativar ${selectedUsers.length} usuário(s)?`)) {
      try {
        await bulkUpdateUsers({
          userIds: selectedUsers,
          active: false,
        });
        setSelectedUsers([]);
      } catch (error) {
        console.error('Erro ao desativar usuários:', error);
      }
    }
  };

  const breadcrumbItems = [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Cadastros', href: '/cadastros' },
    { label: 'Usuários' },
  ];

  if (error) {
    return (
      <DashboardLayout
        header={<Header />}
        sidebar={<Sidebar />}
        breadcrumbs={<Breadcrumbs items={breadcrumbItems} />}
      >
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <p className="text-red-600 mb-4">Erro ao carregar usuários</p>
            <p className="text-gray-500">{error}</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      header={<Header />}
      sidebar={<Sidebar />}
      breadcrumbs={<Breadcrumbs items={breadcrumbItems} />}
    >
      <div className="space-y-6">
        {/* Header da página */}
        <div className="flex items-center justify-between">
          <PageHeader
            title="Usuários"
            subtitle={`${pagination?.total || 0} usuário(s) cadastrado(s)`}
          />
          
          <Button onClick={() => navigate('/cadastros/usuarios/novo')}>
            <Plus size={16} />
            Novo Usuário
          </Button>
        </div>

        {/* Filtros */}
        <Card>
          <CardContent className="py-4">
            <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-4">
              {/* Busca */}
              <div className="flex-1 max-w-md">
                <Input
                  placeholder="Buscar por nome, email ou CPF..."
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                  leftIcon={<Search size={16} />}
                />
              </div>

              {/* Filtro por perfil */}
              <div className="min-w-[150px]">
                <select
                  value={roleFilter}
                  onChange={(e) => handleRoleFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">Todos os perfis</option>
                  {Object.entries(roleLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filtro por status */}
              <div className="min-w-[120px]">
                <select
                  value={activeFilter === undefined ? '' : activeFilter.toString()}
                  onChange={(e) => handleActiveFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">Todos</option>
                  <option value="true">Ativos</option>
                  <option value="false">Inativos</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Ações em lote */}
        {selectedUsers.length > 0 && (
          <Card>
            <CardContent className="py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  {selectedUsers.length} usuário(s) selecionado(s)
                </span>
                
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleBulkActivate}
                    disabled={isBulkUpdating}
                  >
                    <UserCheck size={16} />
                    Ativar
                  </Button>
                  
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleBulkDeactivate}
                    disabled={isBulkUpdating}
                  >
                    <UserX size={16} />
                    Desativar
                  </Button>
                  
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedUsers([])}
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Lista de usuários */}
        {isLoading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <LoadingSpinner size="lg" message="Carregando usuários..." />
          </div>
        ) : users.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Users size={48} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhum usuário encontrado
              </h3>
              <p className="text-gray-500 mb-6">
                {search || roleFilter || activeFilter !== undefined
                  ? 'Tente ajustar os filtros de busca'
                  : 'Comece cadastrando o primeiro usuário'
                }
              </p>
              {!search && !roleFilter && activeFilter === undefined && (
                <Button onClick={() => navigate('/cadastros/usuarios/novo')}>
                  <Plus size={16} />
                  Cadastrar Primeiro Usuário
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {/* Header da tabela */}
            <div className="flex items-center space-x-4 px-4 py-2 bg-gray-50 rounded-lg">
              <input
                type="checkbox"
                checked={selectedUsers.length === users.length && users.length > 0}
                onChange={handleSelectAll}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span className="text-sm font-medium text-gray-700">
                Selecionar todos
              </span>
            </div>

            {/* Cards de usuários */}
            <ContentGrid cols={1} gap="sm">
              {users.map((user) => (
                <UserCard
                  key={user.id}
                  user={user}
                  isSelected={selectedUsers.includes(user.id)}
                  onSelect={handleSelectUser}
                  onView={handleView}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  isDeleting={isDeleting}
                />
              ))}
            </ContentGrid>
          </div>
        )}

        {/* Paginação */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-700">
              Mostrando {((pagination.page - 1) * pagination.limit) + 1} a{' '}
              {Math.min(pagination.page * pagination.limit, pagination.total)} de{' '}
              {pagination.total} resultado(s)
            </p>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(page - 1)}
                disabled={!pagination.hasPrev}
              >
                Anterior
              </Button>
              
              <span className="text-sm text-gray-700">
                Página {pagination.page} de {pagination.totalPages}
              </span>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(page + 1)}
                disabled={!pagination.hasNext}
              >
                Próxima
              </Button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

// Componente do card de usuário
interface UserCardProps {
  user: User;
  isSelected: boolean;
  onSelect: (userId: string) => void;
  onView: (user: User) => void;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
  isDeleting: boolean;
}

const UserCard: React.FC<UserCardProps> = ({
  user,
  isSelected,
  onSelect,
  onView,
  onEdit,
  onDelete,
  isDeleting,
}) => {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <Card className={`hover:shadow-md transition-shadow ${isSelected ? 'ring-2 ring-primary-500' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-center space-x-4">
          {/* Checkbox */}
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onSelect(user.id)}
            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
          />

          {/* Avatar */}
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
            <Users size={24} className="text-gray-400" />
          </div>

          {/* Informações do usuário */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <h3 className="font-medium text-gray-900 truncate">
                {user.fullName || `${user.firstName} ${user.lastName}`.trim() || user.email}
              </h3>
              
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                {getRoleLabel(user.role)}
              </span>
            </div>
            
            <p className="text-sm text-gray-500 truncate">
              {user.email}
            </p>
            
            <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
              {user.cpf && (
                <span>CPF: {formatCPF(user.cpf)}</span>
              )}
              {user.phone && (
                <span>Tel: {formatPhone(user.phone)}</span>
              )}
              {user.company && (
                <span>Empresa: {user.company.name}</span>
              )}
            </div>
          </div>

          {/* Status e última atividade */}
          <div className="text-right">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                user.active
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {user.active ? 'Ativo' : 'Inativo'}
            </span>
            
            <p className="text-xs text-gray-400 mt-1">
              {user.lastLoginAt 
                ? `Último acesso: ${new Date(user.lastLoginAt).toLocaleDateString('pt-BR')}`
                : 'Nunca acessou'
              }
            </p>
          </div>

          {/* Menu de ações */}
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 rounded-full hover:bg-gray-100"
            >
              <MoreVertical size={16} className="text-gray-400" />
            </button>

            {showMenu && (
              <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg z-10 border">
                <div className="py-1">
                  <button
                    onClick={() => {
                      onView(user);
                      setShowMenu(false);
                    }}
                    className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <Eye size={16} />
                    <span>Visualizar</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      onEdit(user);
                      setShowMenu(false);
                    }}
                    className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <Edit size={16} />
                    <span>Editar</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      onDelete(user);
                      setShowMenu(false);
                    }}
                    disabled={isDeleting}
                    className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                    <span>Deletar</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ListaUsuarios;
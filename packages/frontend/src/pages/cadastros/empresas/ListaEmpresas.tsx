import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Building2, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye,
  Users,
  Package,
  Link,
  MoreVertical
} from 'lucide-react';

import { Layout, DashboardLayout, PageHeader, ContentGrid } from '../../../components/layout';
import { Header } from '../../../components/layout/Header';
import { Sidebar } from '../../../components/layout/Sidebar';
import { Breadcrumbs } from '../../../components/layout/Breadcrumbs';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Card, CardHeader, CardContent } from '../../../components/ui/Card';
import { LoadingSpinner } from '../../../components/ui/LoadingSpinner';

import { useCompanies, Company } from '../../../hooks/useCompanies';
import { formatCNPJ, formatPhone } from '../../../utils/validators';

export const ListaEmpresas: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  
  const { 
    companies, 
    pagination, 
    isLoading, 
    deleteCompany, 
    isDeleting,
    error 
  } = useCompanies({ 
    search: search || undefined, 
    page, 
    limit: 12 
  });

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1); // Reset para primeira página ao buscar
  };

  const handleEdit = (company: Company) => {
    navigate(`/cadastros/empresas/${company.id}/editar`);
  };

  const handleView = (company: Company) => {
    navigate(`/cadastros/empresas/${company.id}`);
  };

  const handleDelete = async (company: Company) => {
    if (window.confirm(`Tem certeza que deseja deletar a empresa "${company.name}"?`)) {
      try {
        await deleteCompany(company.id);
      } catch (error) {
        console.error('Erro ao deletar empresa:', error);
      }
    }
  };

  const breadcrumbItems = [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Cadastros', href: '/cadastros' },
    { label: 'Empresas' },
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
            <p className="text-red-600 mb-4">Erro ao carregar empresas</p>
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
            title="Empresas"
            subtitle={`${pagination?.total || 0} empresa(s) cadastrada(s)`}
          />
          
          <Button onClick={() => navigate('/cadastros/empresas/nova')}>
            <Plus size={16} />
            Nova Empresa
          </Button>
        </div>

        {/* Filtros */}
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center space-x-4">
              <div className="flex-1 max-w-md">
                <Input
                  placeholder="Buscar por nome, CNPJ ou email..."
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                  leftIcon={<Search size={16} />}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lista de empresas */}
        {isLoading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <LoadingSpinner size="lg" message="Carregando empresas..." />
          </div>
        ) : companies.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Building2 size={48} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhuma empresa encontrada
              </h3>
              <p className="text-gray-500 mb-6">
                {search 
                  ? 'Tente ajustar os filtros de busca'
                  : 'Comece cadastrando sua primeira empresa'
                }
              </p>
              {!search && (
                <Button onClick={() => navigate('/cadastros/empresas/nova')}>
                  <Plus size={16} />
                  Cadastrar Primeira Empresa
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <ContentGrid cols={3} gap="md">
            {companies.map((company) => (
              <CompanyCard
                key={company.id}
                company={company}
                onView={handleView}
                onEdit={handleEdit}
                onDelete={handleDelete}
                isDeleting={isDeleting}
              />
            ))}
          </ContentGrid>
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

// Componente do card de empresa
interface CompanyCardProps {
  company: Company;
  onView: (company: Company) => void;
  onEdit: (company: Company) => void;
  onDelete: (company: Company) => void;
  isDeleting: boolean;
}

const CompanyCard: React.FC<CompanyCardProps> = ({
  company,
  onView,
  onEdit,
  onDelete,
  isDeleting,
}) => {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            {company.logoUrl ? (
              <img
                src={company.logoUrl}
                alt={`Logo ${company.name}`}
                className="w-12 h-12 object-contain rounded"
              />
            ) : (
              <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                <Building2 size={24} className="text-gray-400" />
              </div>
            )}
            
            <div>
              <h3 className="font-medium text-gray-900 truncate">
                {company.name}
              </h3>
              {company.cnpj && (
                <p className="text-sm text-gray-500">
                  {formatCNPJ(company.cnpj)}
                </p>
              )}
            </div>
          </div>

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
                      onView(company);
                      setShowMenu(false);
                    }}
                    className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <Eye size={16} />
                    <span>Visualizar</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      onEdit(company);
                      setShowMenu(false);
                    }}
                    className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <Edit size={16} />
                    <span>Editar</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      onDelete(company);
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

        <div className="space-y-2">
          {company.email && (
            <p className="text-sm text-gray-600 truncate">
              📧 {company.email}
            </p>
          )}
          
          {company.phone && (
            <p className="text-sm text-gray-600">
              📞 {formatPhone(company.phone)}
            </p>
          )}
        </div>

        {/* Estatísticas */}
        {company._count && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between text-sm text-gray-500">
              <div className="flex items-center space-x-1">
                <Users size={14} />
                <span>{company._count.users} usuários</span>
              </div>
              
              <div className="flex items-center space-x-1">
                <Package size={14} />
                <span>{company._count.products} produtos</span>
              </div>
              
              <div className="flex items-center space-x-1">
                <Link size={14} />
                <span>{company._count.integrations} integrações</span>
              </div>
            </div>
          </div>
        )}

        {/* Status */}
        <div className="mt-3 flex items-center justify-between">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              company.active
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}
          >
            {company.active ? 'Ativa' : 'Inativa'}
          </span>
          
          <p className="text-xs text-gray-400">
            {new Date(company.createdAt).toLocaleDateString('pt-BR')}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default ListaEmpresas;
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, ArrowLeft } from 'lucide-react';

import { Layout, DashboardLayout, PageHeader } from '../../../components/layout';
import { Header } from '../../../components/layout/Header';
import { Sidebar } from '../../../components/layout/Sidebar';
import { Breadcrumbs } from '../../../components/layout/Breadcrumbs';
import { Button } from '../../../components/ui/Button';
import CompanyForm from '../../../components/forms/CompanyForm';

import { useCompanies, CreateCompanyData, UpdateCompanyData } from '../../../hooks/useCompanies';

export const CadastroEmpresa: React.FC = () => {
  const navigate = useNavigate();
  const { createCompany, isCreating } = useCompanies();

  const handleSubmit = async (data: CreateCompanyData | UpdateCompanyData) => {
    try {
      await createCompany(data as CreateCompanyData);
      navigate('/cadastros/empresas');
    } catch (error) {
      console.error('Erro ao criar empresa:', error);
    }
  };

  const handleCancel = () => {
    navigate('/cadastros/empresas');
  };

  const breadcrumbItems = [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Cadastros', href: '/cadastros' },
    { label: 'Empresas', href: '/cadastros/empresas' },
    { label: 'Nova Empresa' },
  ];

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
            title="Nova Empresa"
            subtitle="Cadastre uma nova empresa no sistema"
          />
          
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={isCreating}
          >
            <ArrowLeft size={16} />
            Voltar
          </Button>
        </div>

        {/* Formulário */}
        <div className="max-w-4xl">
          <CompanyForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isLoading={isCreating}
          />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CadastroEmpresa;
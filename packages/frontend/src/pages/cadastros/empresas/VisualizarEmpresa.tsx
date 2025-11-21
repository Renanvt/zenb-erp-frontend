import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Building2, ArrowLeft, Edit } from 'lucide-react'
import { Layout, DashboardLayout, PageHeader } from '../../../components/layout'
import { Header } from '../../../components/layout/Header'
import { Sidebar } from '../../../components/layout/Sidebar'
import { Breadcrumbs } from '../../../components/layout/Breadcrumbs'
import { Card, CardHeader, CardContent } from '../../../components/ui/Card'
import { Button } from '../../../components/ui/Button'
import { LoadingSpinner } from '../../../components/ui/LoadingSpinner'
import { useCompany, Company } from '../../../hooks/useCompanies'
import { formatCNPJ, formatPhone } from '../../../utils/validators'

const VisualizarEmpresa: React.FC = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { company, isLoading, error } = useCompany(id as string)

  useEffect(() => {}, [id])

  return (
    <Layout>
      <Header />
      <DashboardLayout>
        <Sidebar />
        <main className="p-6">
          <Breadcrumbs items={[
            { label: 'Dashboard', href: '/dashboard' },
            { label: 'Empresas', href: '/cadastros/empresas' },
            { label: 'Visualizar', href: `/cadastros/empresas/${id}` },
          ]} />

          <PageHeader
            title="Empresa"
            subtitle="Detalhes da empresa"
            action={
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => navigate('/cadastros/empresas')}>
                  <ArrowLeft size={16} />
                  Voltar
                </Button>
                <Button onClick={() => navigate(`/cadastros/empresas/${id}/editar`)}>
                  <Edit size={16} />
                  Editar
                </Button>
              </div>
            }
          />

          {isLoading ? (
            <div className="flex items-center justify-center min-h-[300px]">
              <LoadingSpinner size="lg" message="Carregando empresa..." />
            </div>
          ) : error ? (
            <Card>
              <CardContent className="py-8 text-center text-error-600">
                {error}
              </CardContent>
            </Card>
          ) : company ? (
            <Card>
              <CardHeader title={company.name} subtitle={company.email} />
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">CNPJ</h3>
                    <p className="text-gray-900">{company.cnpj ? formatCNPJ(company.cnpj) : '-'}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Telefone</h3>
                    <p className="text-gray-900">{company.phone ? formatPhone(company.phone) : '-'}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Nome Fantasia</h3>
                    <p className="text-gray-900">{company.nomeFantasia || '-'}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Razão Social</h3>
                    <p className="text-gray-900">{company.razaoSocial || '-'}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Endereço</h3>
                    <p className="text-gray-900">
                      {company.endereco
                        ? `${company.endereco.logradouro}, ${company.endereco.numero} - ${company.endereco.bairro}, ${company.endereco.cidade} - ${company.endereco.estado}, ${company.endereco.cep}`
                        : '-'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </main>
      </DashboardLayout>
    </Layout>
  )
}

export default VisualizarEmpresa


import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Building2, ArrowLeft } from 'lucide-react'
import { Layout, DashboardLayout, PageHeader } from '../../../components/layout'
import { Header } from '../../../components/layout/Header'
import { Sidebar } from '../../../components/layout/Sidebar'
import { Breadcrumbs } from '../../../components/layout/Breadcrumbs'
import { Card, CardContent } from '../../../components/ui/Card'
import { Button } from '../../../components/ui/Button'
import { LoadingSpinner } from '../../../components/ui/LoadingSpinner'
import { useCompany, Company, UpdateCompanyData } from '../../../hooks/useCompanies'
import CompanyForm from '../../../components/forms/CompanyForm'

const EditarEmpresa: React.FC = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { company, updateCompany, isUpdating, isLoading, error } = useCompany(id as string)

  useEffect(() => {}, [id])

  const handleSubmit = async (values: UpdateCompanyData) => {
    if (!id) return
    await updateCompany(values)
    navigate(`/cadastros/empresas/${id}`)
  }

  return (
    <Layout>
      <Header />
      <DashboardLayout>
        <Sidebar />
        <main className="p-6">
          <Breadcrumbs items={[
            { label: 'Dashboard', href: '/dashboard' },
            { label: 'Empresas', href: '/cadastros/empresas' },
            { label: 'Editar', href: `/cadastros/empresas/${id}/editar` },
          ]} />

          <PageHeader
            title="Editar Empresa"
            subtitle="Atualize os dados da empresa"
            action={
              <Button variant="ghost" onClick={() => navigate(`/cadastros/empresas/${id}`)}>
                <ArrowLeft size={16} />
                Voltar
              </Button>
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
            <CompanyForm
              company={company}
              onSubmit={handleSubmit}
            />
          ) : null}
        </main>
      </DashboardLayout>
    </Layout>
  )
}

export default EditarEmpresa

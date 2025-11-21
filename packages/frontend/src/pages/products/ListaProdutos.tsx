import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Edit, Eye, Trash2 } from 'lucide-react'

import { Layout, PageHeader, ContentGrid } from '../../components/layout'
import { Header } from '../../components/layout/Header'
import { Sidebar } from '../../components/layout/Sidebar'
import { Breadcrumbs } from '../../components/layout/Breadcrumbs'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card, CardHeader, CardContent } from '../../components/ui/Card'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'

import { useProducts, type ProductsFilters } from '../../hooks/useProducts'

export const ListaProdutos: React.FC = () => {
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [activeOnly, setActiveOnly] = useState<boolean | undefined>(true)
  const [categoryFilter, setCategoryFilter] = useState<string>('')
  const [brandFilter, setBrandFilter] = useState<string>('')
  const [tagsFilter, setTagsFilter] = useState<string>('')
  const [page, setPage] = useState(1)
  const [limit] = useState(10)

  const filters: ProductsFilters = useMemo(() => ({
    page,
    limit,
    search: search || undefined,
    active: activeOnly,
    category: categoryFilter || undefined,
    brand: brandFilter || undefined,
    tags: tagsFilter || undefined,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  }), [page, limit, search, activeOnly, categoryFilter, brandFilter, tagsFilter])

  const {
    products,
    pagination,
    isLoading,
    deleteProduct,
  } = useProducts(filters)

  const handleCreate = () => navigate('/produtos/novo')
  const handleEdit = (id: string) => navigate(`/produtos/${id}`)

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja desativar este produto?')) return
    await deleteProduct(id)
  }

  return (
    <Layout
      header={<Header />}
      sidebar={<Sidebar />}
      breadcrumbs={<Breadcrumbs items={[{ label: 'Produtos', current: true }]} />}
    >
      <PageHeader
        title="Produtos"
        subtitle="Gerencie os produtos da sua empresa"
        action={
          <Button onClick={handleCreate} variant="primary" icon={<Plus className="w-4 h-4" />} iconPosition="left">Novo produto</Button>
        }
      />

      <ContentGrid>
        <Card>
          <CardHeader title="Lista de Produtos" subtitle="Filtre e gerencie seus itens" />
          <CardContent>
            <div className="flex flex-wrap gap-3 items-center mb-4">
              <div className="flex-1 min-w-[240px]">
                <Input
                  placeholder="Buscar por nome, SKU, marca, categoria"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  leftIcon={<Search className="w-4 h-4 text-gray-500" />}
                />
              </div>
              <div className="min-w-[180px]">
                <Input
                  placeholder="Categoria"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                />
              </div>
              <div className="min-w-[180px]">
                <Input
                  placeholder="Marca"
                  value={brandFilter}
                  onChange={(e) => setBrandFilter(e.target.value)}
                />
              </div>
              <div className="min-w-[220px]">
                <Input
                  placeholder="Tags (vírgulas)"
                  value={tagsFilter}
                  onChange={(e) => setTagsFilter(e.target.value)}
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={!!activeOnly}
                  onChange={(e) => setActiveOnly(e.target.checked ? true : undefined)}
                />
                Mostrar apenas ativos
              </label>
            </div>

            {isLoading ? (
                <div className="py-12 flex justify-center"><LoadingSpinner /></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full border divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Nome</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">SKU</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Categoria</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Marca</th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Preço</th>
                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-500">Status</th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-gray-50">
                          <td className="px-4 py-2 text-sm text-gray-900">{p.name}</td>
                          <td className="px-4 py-2 text-sm text-gray-700">{p.sku || '-'}</td>
                          <td className="px-4 py-2 text-sm text-gray-700">{p.category || '-'}</td>
                          <td className="px-4 py-2 text-sm text-gray-700">{p.brand || '-'}</td>
                          <td className="px-4 py-2 text-sm text-gray-900 text-right">{p.price ?? '-'}</td>
                          <td className="px-4 py-2 text-sm text-center">
                            <span className={`inline-flex px-2 py-1 rounded text-xs ${p.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                              {p.active ? 'Ativo' : 'Inativo'}
                            </span>
                          </td>
                          <td className="px-4 py-2 text-sm">
                            <div className="flex gap-2 justify-end">
                              <Button size="sm" variant="secondary" onClick={() => handleEdit(p.id)} icon={<Eye className="w-4 h-4" />} iconPosition="left">Ver</Button>
                              <Button size="sm" variant="secondary" onClick={() => handleEdit(p.id)} icon={<Edit className="w-4 h-4" />} iconPosition="left">Editar</Button>
                              <Button size="sm" variant="danger" onClick={() => handleDelete(p.id)} icon={<Trash2 className="w-4 h-4" />} iconPosition="left">Desativar</Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {products.length === 0 && (
                        <tr>
                          <td className="px-4 py-6 text-center text-sm text-gray-600" colSpan={7}>
                            Nenhum produto encontrado.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

            {pagination && (
              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  Página {pagination.page} de {pagination.totalPages} — {pagination.total} itens
                </span>
                <div className="flex gap-2">
                  <Button
                    disabled={!pagination.hasPrev}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    variant="secondary"
                  >
                    Anterior
                  </Button>
                  <Button
                    disabled={!pagination.hasNext}
                    onClick={() => setPage((p) => p + 1)}
                    variant="secondary"
                  >
                    Próxima
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </ContentGrid>
    </Layout>
  )
}

export default ListaProdutos

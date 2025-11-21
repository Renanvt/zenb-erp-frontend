import React, { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Save, ArrowLeft } from 'lucide-react'

import { Layout, PageHeader } from '../../components/layout'
import { Header } from '../../components/layout/Header'
import { Sidebar } from '../../components/layout/Sidebar'
import { Breadcrumbs } from '../../components/layout/Breadcrumbs'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card, CardHeader, CardContent } from '../../components/ui/Card'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { ProductSyncStatus } from '../../components/products/ProductSyncStatus'
import { ProductImages } from '../../components/products/ProductImages'

import { useProducts, useProduct } from '../../hooks/useProducts'
import { productSchema, type FormValues } from '../../features/products/validation/productFiscal'

// Validações fiscais extraídas para módulo compartilhado

export const CadastroProduto: React.FC = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)

  const { register, handleSubmit, setValue, formState: { isSubmitting, errors } } = useForm<FormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: { active: true },
  })
  const { createProduct, isCreating } = useProducts()
  const { product, updateProduct, isLoading: isLoadingProduct, isUpdating } = useProduct(id || '')

  useEffect(() => {
    if (isEdit && product) {
      setValue('name', product.name)
      setValue('sku', product.sku ?? '')
      setValue('price', product.price ?? undefined)
      setValue('category', product.category ?? '')
      setValue('brand', product.brand ?? '')
      setValue('active', product.active)
      setValue('ncm', product.ncm ?? undefined)
      setValue('cest', product.cest ?? undefined)
      setValue('origin', product.origin ?? undefined)
    }
  }, [isEdit, product, setValue])

  const onSubmit = async (data: FormValues) => {
    if (isEdit && id) {
      await updateProduct({
        name: data.name,
        sku: data.sku,
        price: data.price,
        category: data.category,
        brand: data.brand,
        active: data.active,
        ncm: data.ncm,
        cest: data.cest,
        origin: data.origin,
      })
    } else {
      await createProduct({
        name: data.name,
        sku: data.sku,
        price: data.price,
        category: data.category,
        brand: data.brand,
        active: data.active ?? true,
        ncm: data.ncm,
        cest: data.cest,
        origin: data.origin,
      })
    }
    navigate('/produtos')
  }

  return (
    <Layout
      header={<Header />}
      sidebar={<Sidebar />}
      breadcrumbs={<Breadcrumbs items={[{ label: 'Produtos', href: '/produtos' }, { label: isEdit ? 'Editar' : 'Novo', current: true }]} />}
    >
      <PageHeader
        title={isEdit ? 'Editar Produto' : 'Novo Produto'}
        subtitle={isEdit ? 'Atualize os dados do produto' : 'Cadastre um novo produto'}
        action={
          <Button variant="secondary" onClick={() => navigate('/produtos')} icon={<ArrowLeft className="w-4 h-4" />} iconPosition="left">Voltar</Button>
        }
      />

        <Card>
          <CardHeader title="Informações Básicas" />
          <CardContent>
            {isEdit && isLoadingProduct ? (
              <div className="py-12 flex justify-center"><LoadingSpinner /></div>
            ) : (
              <form role="form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-700">Nome</label>
                    <Input {...register('name')} placeholder="Nome do produto" />
                    {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message as string}</p>}
                  </div>
                  <div>
                    <label className="text-sm text-gray-700">SKU</label>
                    <Input {...register('sku')} placeholder="Código SKU" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-700">Preço</label>
                    <Input type="number" step="0.01" {...register('price', { valueAsNumber: true })} placeholder="0,00" />
                    {errors.price && <p className="mt-1 text-xs text-red-600">{errors.price.message as string}</p>}
                  </div>
                  <div>
                    <label className="text-sm text-gray-700">Categoria</label>
                    <Input {...register('category')} placeholder="Ex: Eletrônicos" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-700">Marca</label>
                    <Input {...register('brand')} placeholder="Ex: Zenith" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-700">NCM</label>
                    <Input {...register('ncm')} placeholder="Ex: 12345678" />
                    {errors.ncm && <p className="mt-1 text-xs text-red-600">{errors.ncm.message as string}</p>}
                  </div>
                  <div>
                    <label className="text-sm text-gray-700">CEST</label>
                    <Input {...register('cest')} placeholder="Ex: 12.34.56" />
                    {errors.cest && <p className="mt-1 text-xs text-red-600">{errors.cest.message as string}</p>}
                  </div>
                  <div>
                    <label className="text-sm text-gray-700">Origem</label>
                    <Input type="number" {...register('origin', { valueAsNumber: true })} placeholder="0 a 8" />
                    {errors.origin && <p className="mt-1 text-xs text-red-600">{errors.origin.message as string}</p>}
                  </div>
                  <div className="flex items-center gap-2 mt-6">
                    <input type="checkbox" {...register('active')} defaultChecked />
                    <span className="text-sm text-gray-700">Produto ativo</span>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    icon={<Save className="w-4 h-4" />}
                    iconPosition="left"
                    disabled={isSubmitting || isCreating || isUpdating}
                  >
                    {isSubmitting || isCreating || isUpdating ? 'Salvando...' : 'Salvar'}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>

        {isEdit && id && (
          <div className="mt-4 space-y-4">
            <ProductSyncStatus productId={id} />
            <ProductImages productId={id} />
          </div>
        )}
    </Layout>
  )
}

export default CadastroProduto

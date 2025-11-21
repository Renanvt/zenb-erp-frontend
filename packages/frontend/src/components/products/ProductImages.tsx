import React, { useEffect, useState } from 'react'
import { Card, CardHeader, CardContent } from '../ui/Card'
import { Button } from '../ui/Button'
import { LoadingSpinner } from '../ui/LoadingSpinner'
import productsService, { ProductImage } from '../../services/products'

interface ProductImagesProps {
  productId: string
}

export const ProductImages: React.FC<ProductImagesProps> = ({ productId }) => {
  const [images, setImages] = useState<ProductImage[]>([])
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const loadImages = async () => {
    setIsLoading(true)
    try {
      const data = await productsService.listImages(productId)
      setImages(data)
    } catch (e) {
      // noop: poderia adicionar toast/alert futuro
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadImages()
  }, [productId])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    setSelectedFiles(files)
  }

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return
    setIsUploading(true)
    try {
      await productsService.uploadImages(productId, selectedFiles)
      setSelectedFiles([])
      await loadImages()
    } catch (e) {
      // noop
    } finally {
      setIsUploading(false)
    }
  }

  const handleDelete = async (imageId: string) => {
    setDeletingId(imageId)
    try {
      await productsService.deleteImage(productId, imageId)
      await loadImages()
    } catch (e) {
      // noop
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <Card>
      <CardHeader title="Imagens" subtitle="Gerencie imagens do produto" />
      <CardContent>
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-3 items-center">
            <input type="file" multiple accept="image/*" onChange={handleFileChange} />
            <Button onClick={handleUpload} variant="primary" disabled={isUploading || selectedFiles.length === 0}>
              {isUploading ? 'Enviando...' : 'Enviar'}
            </Button>
          </div>
          {isLoading ? (
            <div className="py-8 flex justify-center">
              <LoadingSpinner />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {images.map((img) => (
                <div key={img.id} className="border rounded p-2 flex flex-col gap-2">
                  <img src={img.url} alt="Produto" className="w-full h-32 object-cover rounded" />
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(img.id)}
                    disabled={deletingId === img.id}
                  >
                    {deletingId === img.id ? 'Removendo...' : 'Remover'}
                  </Button>
                </div>
              ))}
              {images.length === 0 && (
                <div className="text-sm text-gray-600">Nenhuma imagem enviada.</div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default ProductImages
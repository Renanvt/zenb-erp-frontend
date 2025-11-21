import React from 'react'
import { RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react'

import { Card, CardHeader, CardContent, CardFooter } from '../ui/Card'
import { Button } from '../ui/Button'
import { Badge } from '../ui'
import { Progress } from '../ui'

import { useProductSyncStatus, useTriggerProductSync } from '../../hooks/useProductSync'

type Props = { productId: string }

const statusLabel: Record<string, string> = {
  PENDING: 'Pendente',
  PROCESSING: 'Processando',
  SUCCESS: 'Sucesso',
  ERROR: 'Erro',
  CANCELLED: 'Cancelado',
}

const statusVariant: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  PENDING: 'secondary',
  PROCESSING: 'default',
  SUCCESS: 'default',
  ERROR: 'destructive',
  CANCELLED: 'outline',
}

export const ProductSyncStatus: React.FC<Props> = ({ productId }) => {
  const { data, isLoading, isFetching, error } = useProductSyncStatus(productId)
  const { mutateAsync: triggerSync, isPending: isTriggering } = useTriggerProductSync(productId)

  const disabled = Boolean(error) || !data?.integration?.active || isTriggering

  const onTrigger = async () => {
    try {
      await triggerSync()
    } catch (e) {
      // erro já tratado pelo interceptor / apresentação simples
    }
  }

  return (
    <Card>
      <CardHeader title="Status de Sincronização" subtitle="WooCommerce / WordPress" />
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            <div className="h-4 w-48 bg-gray-200 animate-pulse rounded" />
            <div className="h-2 w-full bg-gray-200 animate-pulse rounded" />
          </div>
        ) : error ? (
          <div className="flex items-center gap-2 text-red-600 text-sm">
            <AlertTriangle className="w-4 h-4" />
            <span>Não foi possível obter o status de sincronização.</span>
          </div>
        ) : data ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-700">Integração</span>
                <Badge variant={data.integration.active ? 'default' : 'destructive'}>
                  {data.integration.active ? 'Ativa' : 'Inativa'}
                </Badge>
              </div>
              <Button
                variant="primary"
                icon={<RefreshCw className="w-4 h-4" />}
                iconPosition="left"
                onClick={onTrigger}
                disabled={disabled}
              >
                {isTriggering ? 'Sincronizando...' : 'Sincronizar agora'}
              </Button>
            </div>

            {(data.statusCounts.processing > 0 || isFetching) && (
              <div>
                <Progress value={data.statusCounts.processing > 0 ? 45 : 10} />
                <p className="mt-1 text-xs text-gray-500">Processando eventos...</p>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">Pendente</Badge>
                <span className="text-sm">{data.statusCounts.pending}</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge>Processando</Badge>
                <span className="text-sm">{data.statusCounts.processing}</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge>Sucesso</Badge>
                <span className="text-sm">{data.statusCounts.success}</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="destructive">Erro</Badge>
                <span className="text-sm">{data.statusCounts.error}</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">Cancelado</Badge>
                <span className="text-sm">{data.statusCounts.cancelled}</span>
              </div>
            </div>

            <div className="border-t pt-3">
              <p className="text-sm font-medium mb-2">Último evento</p>
              {data.lastEvent ? (
                <div className="flex items-center gap-2">
                  <Badge variant={statusVariant[data.lastEvent.status]}> {statusLabel[data.lastEvent.status]} </Badge>
                  <span className="text-xs text-gray-600">{new Date(data.lastEvent.createdAt).toLocaleString()}</span>
                </div>
              ) : (
                <span className="text-xs text-gray-500">Nenhum evento registrado</span>
              )}
            </div>

            {data.recentEvents?.length ? (
              <div className="border-t pt-3">
                <p className="text-sm font-medium mb-2">Eventos recentes</p>
                <div className="space-y-1">
                  {data.recentEvents.slice(0, 5).map((ev) => (
                    <div className="flex items-center gap-2" key={ev.id}>
                      <Badge variant={statusVariant[ev.status]}>{statusLabel[ev.status]}</Badge>
                      <span className="text-xs text-gray-600">{new Date(ev.createdAt).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </CardContent>
      <CardFooter>
        <div className="text-xs text-gray-500">
          Atualiza a cada 10s enquanto em processamento. Auditoria em sync_events.
        </div>
      </CardFooter>
    </Card>
  )
}

export default ProductSyncStatus
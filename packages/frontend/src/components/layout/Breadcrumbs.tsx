import React from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'
import { clsx } from 'clsx'

export interface BreadcrumbItem {
  label: string
  href?: string
  current?: boolean
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[]
  showHome?: boolean
  className?: string
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ 
  items = [], 
  showHome = true,
  className 
}) => {
  const allItems = showHome 
    ? [{ label: 'Dashboard', href: '/dashboard' }, ...items]
    : items

  return (
    <nav className={clsx('flex', className)} aria-label="Breadcrumb">
      <ol className="flex items-center space-x-2">
        {allItems.map((item, index) => (
          <li key={index} className="flex items-center">
            {index > 0 && (
              <ChevronRight className="h-4 w-4 text-gray-400 mx-2" />
            )}
            
            {index === 0 && showHome && (
              <Home className="h-4 w-4 text-gray-400 mr-2" />
            )}
            
            {item.href && !item.current ? (
              <Link
                to={item.href}
                className="text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span 
                className={clsx(
                  'text-sm font-medium',
                  item.current 
                    ? 'text-gray-900' 
                    : 'text-gray-500'
                )}
                aria-current={item.current ? 'page' : undefined}
              >
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

// Hook para gerar breadcrumbs automaticamente baseado na rota
export const useBreadcrumbs = (pathname: string): BreadcrumbItem[] => {
  const segments = pathname.split('/').filter(Boolean)
  
  const breadcrumbs: BreadcrumbItem[] = []
  
  segments.forEach((segment, index) => {
    const href = '/' + segments.slice(0, index + 1).join('/')
    const isLast = index === segments.length - 1
    
    // Mapear segmentos para labels em português
    const labelMap: Record<string, string> = {
      'dashboard': 'Dashboard',
      'produtos': 'Produtos',
      'estoque': 'Estoque',
      'pedidos': 'Pedidos',
      'relatorios': 'Relatórios',
      'integracoes': 'Integrações',
      'configuracoes': 'Configurações',
      'cadastros': 'Cadastros',
      'empresas': 'Empresas',
      'usuarios': 'Usuários',
      'tiktok': 'TikTok Shop',
      'wordpress': 'WordPress',
      'asaas': 'Asaas',
    }
    
    const label = labelMap[segment] || segment.charAt(0).toUpperCase() + segment.slice(1)
    
    breadcrumbs.push({
      label,
      href: isLast ? undefined : href,
      current: isLast
    })
  })
  
  return breadcrumbs
}
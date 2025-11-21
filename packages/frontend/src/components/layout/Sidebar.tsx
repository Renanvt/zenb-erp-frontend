import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  Home,
  Package,
  Warehouse,
  ShoppingCart,
  BarChart,
  Users,
  Settings,
  Zap,
  ChevronDown,
  ChevronRight,
  Building,
  UserCheck,
  X
} from 'lucide-react'
import { clsx } from 'clsx'

export interface NavigationItem {
  label: string
  href?: string
  icon: React.ComponentType<{ className?: string }>
  children?: NavigationItem[]
  badge?: string | number
}

export interface SidebarProps {
  onClose?: () => void
  className?: string
}

// Estrutura de navegação ERP
const navigationItems: NavigationItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: Home,
  },
  {
    label: 'Cadastros',
    icon: Users,
    children: [
      { 
        label: 'Empresas', 
        href: '/cadastros/empresas', 
        icon: Building 
      },
      { 
        label: 'Usuários', 
        href: '/cadastros/usuarios', 
        icon: UserCheck 
      },
      { 
        label: 'Configurações', 
        href: '/cadastros/configuracoes', 
        icon: Settings 
      },
    ],
  },
  {
    label: 'Produtos',
    href: '/produtos',
    icon: Package,
  },
  {
    label: 'Estoque',
    href: '/estoque',
    icon: Warehouse,
    badge: '5', // Exemplo de badge para alertas
  },
  {
    label: 'Pedidos',
    href: '/pedidos',
    icon: ShoppingCart,
    badge: 12, // Exemplo de badge numérico
  },
  {
    label: 'Relatórios',
    href: '/relatorios',
    icon: BarChart,
  },
  {
    label: 'Integrações',
    icon: Zap,
    children: [
      { 
        label: 'TikTok Shop', 
        href: '/integracoes/tiktok', 
        icon: Zap 
      },
      { 
        label: 'WordPress', 
        href: '/integracoes/wordpress', 
        icon: Zap 
      },
      { 
        label: 'Asaas', 
        href: '/integracoes/asaas', 
        icon: Zap 
      },
    ],
  },
]

export const Sidebar: React.FC<SidebarProps> = ({ onClose, className }) => {
  const location = useLocation()
  const [expandedItems, setExpandedItems] = useState<string[]>(['Cadastros', 'Integrações'])

  const toggleExpanded = (label: string) => {
    setExpandedItems(prev => 
      prev.includes(label) 
        ? prev.filter(item => item !== label)
        : [...prev, label]
    )
  }

  const isActive = (href?: string) => {
    if (!href) return false
    return location.pathname === href || location.pathname.startsWith(href + '/')
  }

  const isParentActive = (children?: NavigationItem[]) => {
    if (!children) return false
    return children.some(child => isActive(child.href))
  }

  const renderNavigationItem = (item: NavigationItem, level = 0) => {
    const hasChildren = item.children && item.children.length > 0
    const isExpanded = expandedItems.includes(item.label)
    const isItemActive = isActive(item.href)
    const isParentItemActive = isParentActive(item.children)

    const itemClasses = clsx(
      'group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors',
      level === 0 ? 'mx-3' : 'mx-6',
      {
        // Active states
        'bg-primary-100 text-primary-700': isItemActive,
        'bg-primary-50 text-primary-600': !isItemActive && isParentItemActive,
        
        // Hover states
        'text-gray-300 hover:bg-gray-700 hover:text-white': !isItemActive && !isParentItemActive,
        
        // Default state
        'text-gray-300': !isItemActive && !isParentItemActive,
      }
    )

    const iconClasses = clsx(
      'mr-3 h-5 w-5 flex-shrink-0',
      {
        'text-primary-600': isItemActive,
        'text-primary-500': !isItemActive && isParentItemActive,
        'text-gray-400 group-hover:text-white': !isItemActive && !isParentItemActive,
      }
    )

    if (hasChildren) {
      return (
        <div key={item.label}>
          <button
            onClick={() => toggleExpanded(item.label)}
            className={itemClasses}
          >
            <item.icon className={iconClasses} />
            <span className="flex-1 text-left">{item.label}</span>
            {item.badge && (
              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                {item.badge}
              </span>
            )}
            {isExpanded ? (
              <ChevronDown className="ml-2 h-4 w-4" />
            ) : (
              <ChevronRight className="ml-2 h-4 w-4" />
            )}
          </button>
          
          {isExpanded && (
            <div className="mt-1 space-y-1">
              {item.children?.map(child => renderNavigationItem(child, level + 1))}
            </div>
          )}
        </div>
      )
    }

    return (
      <Link
        key={item.label}
        to={item.href!}
        onClick={onClose}
        className={itemClasses}
      >
        <item.icon className={iconClasses} />
        <span className="flex-1">{item.label}</span>
        {item.badge && (
          <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-error-100 text-error-800">
            {item.badge}
          </span>
        )}
      </Link>
    )
  }

  return (
    <div data-testid="sidebar" className={clsx(
      'flex flex-col h-full bg-gray-800 border-r border-gray-700',
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between h-header px-4 border-b border-gray-700">
        <Link to="/dashboard" className="flex items-center">
          <div className="h-8 w-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">Z</span>
          </div>
          <span className="ml-2 text-xl font-bold text-white">
            Zenb ERP
          </span>
        </Link>
        
        {/* Close button for mobile */}
        <button
          onClick={onClose}
          className="lg:hidden p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-0 py-4 space-y-1 overflow-y-auto">
        {navigationItems.map(item => renderNavigationItem(item))}
      </nav>

      {/* Footer */}
      <div className="flex-shrink-0 border-t border-gray-700 p-4">
        <div className="flex items-center">
          <div className="h-8 w-8 bg-gray-600 rounded-full flex items-center justify-center">
            <span className="text-xs font-medium text-white">ZE</span>
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-white">Zenb ERP</p>
            <p className="text-xs text-gray-400">v1.0.0</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// Hook para controlar estado da sidebar
export const useSidebar = () => {
  const [isOpen, setIsOpen] = useState(false)

  const toggle = () => setIsOpen(!isOpen)
  const open = () => setIsOpen(true)
  const close = () => setIsOpen(false)

  return {
    isOpen,
    toggle,
    open,
    close,
  }
}
import React, { useState } from 'react'
import { clsx } from 'clsx'

interface LayoutProps {
  children: React.ReactNode
  sidebar?: React.ReactNode
  header?: React.ReactNode
  breadcrumbs?: React.ReactNode
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  sidebar, 
  header, 
  breadcrumbs 
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      {sidebar && (
        <div className={clsx(
          'fixed inset-y-0 left-0 z-50 w-sidebar transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}>
          {React.cloneElement(sidebar as React.ReactElement, {
            onClose: () => setSidebarOpen(false)
          })}
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        {header && (
          <div className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
            {React.cloneElement(header as React.ReactElement, {
              onMenuClick: () => setSidebarOpen(!sidebarOpen),
              sidebarOpen
            })}
          </div>
        )}

        {/* Main content */}
        <main className="flex-1">
          {/* Breadcrumbs */}
          {breadcrumbs && (
            <div className="bg-white border-b border-gray-200 px-4 py-3 sm:px-6 lg:px-8">
              {breadcrumbs}
            </div>
          )}

          {/* Page content */}
          <div className="px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

// Layout variants for different page types
interface DashboardLayoutProps {
  children: React.ReactNode
  header?: React.ReactNode
  sidebar?: React.ReactNode
  breadcrumbs?: React.ReactNode
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ 
  children, 
  header, 
  sidebar, 
  breadcrumbs 
}) => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 min-h-screen">
        {/* Sidebar area - hidden on mobile, shown on desktop */}
        <div className="hidden lg:block lg:col-span-2 xl:col-span-2">
          {sidebar}
        </div>
        
        {/* Main content area */}
        <div className="col-span-1 lg:col-span-10 xl:col-span-10 flex flex-col">
          {/* Header area */}
          <div className="h-16 bg-white border-b border-gray-200 shadow-sm">
            {header}
          </div>
          
          {/* Breadcrumbs area */}
          {breadcrumbs && (
            <div className="bg-white border-b border-gray-200 px-6 py-3">
              {breadcrumbs}
            </div>
          )}
          
          {/* Content area */}
          <div className="flex-1 overflow-auto p-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

// Responsive grid system for content
export const ContentGrid: React.FC<{ 
  children: React.ReactNode
  cols?: 1 | 2 | 3 | 4
  gap?: 'sm' | 'md' | 'lg'
  className?: string
}> = ({ 
  children, 
  cols = 1, 
  gap = 'md',
  className 
}) => {
  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  }

  const gridGap = {
    sm: 'gap-4',
    md: 'gap-6',
    lg: 'gap-8',
  }

  return (
    <div className={clsx(
      'grid',
      gridCols[cols],
      gridGap[gap],
      className
    )}>
      {children}
    </div>
  )
}

// Container for consistent spacing
export const Container: React.FC<{ 
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  className?: string
}> = ({ 
  children, 
  size = 'xl',
  className 
}) => {
  const containerSizes = {
    sm: 'max-w-2xl',
    md: 'max-w-4xl',
    lg: 'max-w-6xl',
    xl: 'max-w-7xl',
    full: 'max-w-full',
  }

  return (
    <div className={clsx(
      'mx-auto px-4 sm:px-6 lg:px-8',
      containerSizes[size],
      className
    )}>
      {children}
    </div>
  )
}

// Page header component
export const PageHeader: React.FC<{
  title: string
  subtitle?: string
  action?: React.ReactNode
  className?: string
}> = ({ 
  title, 
  subtitle, 
  action,
  className 
}) => {
  return (
    <div className={clsx(
      'flex flex-col sm:flex-row sm:items-center sm:justify-between',
      className
    )}>
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-gray-500">
            {subtitle}
          </p>
        )}
      </div>
      {action && (
        <div className="mt-4 flex sm:ml-4 sm:mt-0">
          {action}
        </div>
      )}
    </div>
  )
}
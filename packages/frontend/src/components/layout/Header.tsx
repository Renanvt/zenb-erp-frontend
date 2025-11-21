import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardHeader, CardContent } from '../ui/Card'
import { Input } from '../ui/Input'
import { useSettings } from '../../hooks/useSettings'
import { 
  Menu, 
  X, 
  User, 
  LogOut, 
  Settings, 
  ChevronDown,
  Bell,
  Search
} from 'lucide-react'
import { clsx } from 'clsx'
import { useAuth } from '../../hooks/useAuth'
import { Button } from '../ui/Button'

export interface HeaderProps {
  onMenuClick?: () => void
  sidebarOpen?: boolean
  className?: string
}

export const Header: React.FC<HeaderProps> = ({ 
  onMenuClick, 
  sidebarOpen = false,
  className 
}) => {
  const { user, isAuthenticated, logout } = useAuth()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  const handleLogout = () => {
    logout()
    setShowUserMenu(false)
  }

  return (
    <header className={clsx(
      'h-header bg-white border-b border-gray-200 shadow-sm',
      className
    )}>
      <div className="flex items-center justify-between h-full px-4 sm:px-6 lg:px-8">
        {/* Left side */}
        <div className="flex items-center">
          {/* Mobile menu button */}
          <button
            type="button"
            className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
            onClick={onMenuClick}
          >
            <span className="sr-only">Abrir menu</span>
            {sidebarOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>

          {/* Logo */}
          <Link 
            to="/dashboard" 
            className="flex items-center ml-4 lg:ml-0"
          >
            <div className="flex items-center">
              <div className="h-8 w-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">Z</span>
              </div>
              <span className="ml-2 text-xl font-bold text-gray-900 hidden sm:block">
                Zenb ERP
              </span>
            </div>
          </Link>
        </div>

        {/* Center - Search (hidden on mobile) */}
        <div className="hidden md:flex flex-1 max-w-lg mx-8">
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Buscar produtos, pedidos..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 text-sm"
            />
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center space-x-4">
          {isAuthenticated ? (
            <>
              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  className="p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  onClick={() => setShowNotifications(!showNotifications)}
                >
                  <span className="sr-only">Ver notificações</span>
                  <Bell className="h-6 w-6" />
                  {/* Notification badge */}
                  <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-error-400 ring-2 ring-white" />
                </button>

                {/* Notifications dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-dropdown border border-gray-200 py-1 z-50">
                    <div className="px-4 py-2 border-b border-gray-200">
                      <h3 className="text-sm font-medium text-gray-900">Notificações</h3>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      <div className="px-4 py-3 text-sm text-gray-500 text-center">
                        Nenhuma notificação nova
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* User menu */}
              <div className="relative">
                <button
                  type="button"
                  className="flex items-center p-2 text-sm rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  data-testid="user-menu"
                >
                  <div className="flex items-center">
                    <div className="h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-gray-600" />
                    </div>
                    <div className="ml-3 hidden sm:block text-left">
                      <p className="text-sm font-medium text-gray-900 truncate max-w-32">
                        {user?.firstName || user?.email}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">
                        {user?.role?.toLowerCase()}
                      </p>
                    </div>
                    <ChevronDown className="ml-2 h-4 w-4 text-gray-400" />
                  </div>
                </button>

                {/* User dropdown menu */}
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-dropdown border border-gray-200 py-1 z-50">
                    {/* User info */}
                    <div className="px-4 py-3 border-b border-gray-200">
                      <p className="text-sm font-medium text-gray-900">
                        {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user?.email}
                      </p>
                      <p className="text-xs text-gray-500">{user?.email}</p>
                      <p className="text-xs text-gray-500 capitalize mt-1">
                        {user?.role?.toLowerCase()}
                      </p>
                    </div>

                    {/* Menu items */}
                    <div className="py-1">
                      <Link
                        to="/configuracoes/perfil"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setShowUserMenu(false)}
                      >
                        <User className="h-4 w-4 mr-3" />
                        Meu Perfil
                      </Link>
                      
                      <button
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => { setShowUserMenu(false); setShowSettings(true) }}
                      >
                        <Settings className="h-4 w-4 mr-3" />
                        Configurações
                      </button>
                    </div>

                    <div className="border-t border-gray-200 py-1">
                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        data-testid="logout-button"
                      >
                        <LogOut className="h-4 w-4 mr-3" />
                        Sair
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Not authenticated */
            <div className="flex items-center space-x-4">
              <Link to="/login">
                <Button variant="outline" size="sm">
                  Entrar
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile search (shown when authenticated) */}
      {isAuthenticated && (
        <div className="md:hidden border-t border-gray-200 px-4 py-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Buscar produtos, pedidos..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 text-sm"
            />
          </div>
        </div>
      )}

      {/* Overlay to close dropdowns */}
      {(showUserMenu || showNotifications || showSettings) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setShowUserMenu(false)
            setShowNotifications(false)
            setShowSettings(false)
          }}
        />
      )}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-lg border border-gray-200">
            <Card>
              <CardHeader title="Configurações" subtitle="Personalize sua experiência" />
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-600">Tema</label>
                    <Input placeholder="Claro" value="Claro" readOnly />
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Notificações</label>
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" defaultChecked className="h-4 w-4" />
                      <span className="text-sm text-gray-700">Ativar notificações</span>
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setShowSettings(false)}>Fechar</Button>
                  <Button onClick={() => setShowSettings(false)}>Salvar</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </header>
  )
}

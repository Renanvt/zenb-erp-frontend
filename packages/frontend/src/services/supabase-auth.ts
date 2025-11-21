import { supabase } from '@shared/database/client'
import { LoginCredentials, User } from '../types/auth'

function mapUser(u: any): User {
  const role = (u?.user_metadata?.role || 'USER').toUpperCase()
  return {
    id: u?.id || '',
    email: u?.email || '',
    firstName: u?.user_metadata?.firstName || null,
    lastName: u?.user_metadata?.lastName || null,
    role: role as User['role'],
    companyId: u?.user_metadata?.companyId,
    active: true,
    createdAt: u?.created_at || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
}

export const supabaseAuthService = {
  async login({ email, password }: LoginCredentials): Promise<User> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return mapUser(data.user)
  },
  async logout(): Promise<void> {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },
  async me(): Promise<{ user: User }> {
    const { data, error } = await supabase.auth.getUser()
    if (error) throw error
    return { user: mapUser(data.user) }
  }
}

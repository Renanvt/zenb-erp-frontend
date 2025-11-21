import { createClient } from '@supabase/supabase-js'

let supabaseUrl = ''
let supabaseAnonKey = ''

// Preferir variáveis do Vite quando disponíveis
try {
  const hasImportMeta = typeof import.meta !== 'undefined'
  const viteEnv: any = hasImportMeta ? (import.meta as any).env : undefined
  if (viteEnv) {
    supabaseUrl = viteEnv.VITE_SUPABASE_URL || ''
    supabaseAnonKey = viteEnv.VITE_SUPABASE_ANON_KEY || ''
  }
} catch {}

// Fallback para ambiente Node (SSR/testes)
if ((!supabaseUrl || !supabaseAnonKey) && typeof process !== 'undefined' && process.env) {
  supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || ''
  supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || ''
}

// Último recurso: evitar crash do app se não configurado
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('[Supabase] Variáveis de ambiente não configuradas. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

import { createClient, SupabaseClient } from '@supabase/supabase-js'

let supabaseInstance: SupabaseClient | null = null
let supabaseAdminInstance: SupabaseClient | null = null

export function getSupabaseClient(): SupabaseClient {
  if (!supabaseInstance) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!url || !key) {
      throw new Error('Supabase environment variables not found. Please check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY')
    }

    supabaseInstance = createClient(url, key)
  }
  return supabaseInstance
}

export function getSupabaseAdminClient(): SupabaseClient {
  if (!supabaseAdminInstance) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!url) {
      throw new Error('Supabase URL not found. Please check NEXT_PUBLIC_SUPABASE_URL')
    }

    const key = serviceKey || anonKey
    if (!key) {
      throw new Error('Supabase key not found. Please check SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY')
    }

    supabaseAdminInstance = createClient(url, key)
  }
  return supabaseAdminInstance
}

// Export the functions to get clients
export { getSupabaseClient as supabase, getSupabaseAdminClient as supabaseAdmin }

export interface QRCode {
  id: string
  code: string
  scanned: boolean
  created_at: string
  updated_at: string
}

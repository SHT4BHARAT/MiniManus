import * as stub from './supabase-stub'

export async function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
  
  if (!supabaseUrl || !supabaseAnonKey) {
    return stub.createBrowserClient('', '')
  }

  try {
    const ssrPkg = '@supabase/' + 'ssr'
    const { createBrowserClient } = await import(/* webpackIgnore: true */ ssrPkg)
    return createBrowserClient(supabaseUrl, supabaseAnonKey)
  } catch {
    return stub.createBrowserClient(supabaseUrl, supabaseAnonKey)
  }
}

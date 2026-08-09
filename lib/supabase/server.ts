import { cookies } from 'next/headers'
import * as stub from './supabase-stub'

interface CookieToSet {
  name: string
  value: string
  options?: Record<string, unknown>
}

export async function createClient() {
  const cookieStore = await cookies()

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

  if (!supabaseUrl || !supabaseAnonKey) {
    return stub.createServerClient('', '')
  }

  try {
    const ssrPkg = '@supabase/' + 'ssr'
    const { createServerClient } = await import(/* webpackIgnore: true */ ssrPkg)
    return createServerClient(
      supabaseUrl,
      supabaseAnonKey,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll(cookiesToSet: CookieToSet[]) {
            try {
              cookiesToSet.forEach(({ name, value, options }: CookieToSet) =>
                cookieStore.set(name, value, options as Parameters<typeof cookieStore.set>[2])
              )
            } catch {
              // Server component setAll fallback
            }
          },
        },
      }
    )
  } catch {
    return stub.createServerClient(supabaseUrl, supabaseAnonKey)
  }
}

import { NextResponse, type NextRequest } from 'next/server'

interface CookieToSet {
  name: string
  value: string
  options?: Record<string, unknown>
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  // Check demo session cookie fallback
  const demoCookie = request.cookies.get('minimanus_demo_session')
  const isDemoAuthenticated = demoCookie?.value === 'authenticated'

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

  let user = null

  if (supabaseUrl && supabaseAnonKey) {
    try {
      // Dynamic string construction prevents Turbopack static module tracing warnings
      const ssrPkg = '@supabase/' + 'ssr'
      const { createServerClient } = await import(/* webpackIgnore: true */ ssrPkg)
      const supabase = createServerClient(
        supabaseUrl,
        supabaseAnonKey,
        {
          cookies: {
            getAll() {
              return request.cookies.getAll()
            },
            setAll(cookiesToSet: CookieToSet[]) {
              cookiesToSet.forEach(({ name, value }: CookieToSet) => request.cookies.set(name, value))
              supabaseResponse = NextResponse.next({
                request,
              })
              cookiesToSet.forEach(({ name, value, options }: CookieToSet) =>
                supabaseResponse.cookies.set(name, value, options as Parameters<typeof supabaseResponse.cookies.set>[2])
              )
            },
          },
        }
      )
      const res = await supabase.auth.getUser()
      user = res.data.user
    } catch {
      // Fallback
    }
  }

  const isAuthenticated = !!user || isDemoAuthenticated
  const isDashboard = request.nextUrl.pathname.startsWith('/dashboard')
  const isHistoryApi = request.nextUrl.pathname.startsWith('/api/agent/history')

  if ((isDashboard || isHistoryApi) && !isAuthenticated) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('next', request.nextUrl.pathname)
    return NextResponse.redirect(url)
  }

  if (request.nextUrl.pathname === '/login' && isAuthenticated) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export function createBrowserClient(_url: string, _key: string) {
  return {
    auth: {
      async signInWithPassword() {
        return { data: null, error: new Error('Supabase credentials not configured. Please use One-Click Demo Sign-In.') }
      }
    }
  }
}

export function createServerClient(_url: string, _key: string, _options?: unknown) {
  return {
    auth: {
      async getUser() {
        return { data: { user: null }, error: null }
      },
      async signInWithPassword() {
        return { data: null, error: new Error('Supabase credentials not configured. Please use One-Click Demo Sign-In.') }
      }
    }
  }
}

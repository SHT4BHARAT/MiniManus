'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { DemoCredentialsBanner } from './DemoCredentialsBanner'
import { validateDemoCredentials, DEMO_USER } from '@/lib/auth/demo-auth'

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const nextRoute = searchParams.get('next') || '/dashboard'

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (inputUser: string, inputPass: string) => {
    setIsLoading(true)
    setErrorMsg(null)

    try {
      // Validate Demo Credentials fallback first
      if (validateDemoCredentials(inputUser, inputPass)) {
        document.cookie = 'minimanus_demo_session=authenticated; path=/; max-age=86400;'
        router.push(nextRoute)
        return
      }

      // Supabase authentication attempt
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = await createClient()
      
      if (supabase) {
        const { error } = await supabase.auth.signInWithPassword({
          email: inputUser,
          password: inputPass,
        })

        if (error) {
          setErrorMsg(error.message || 'Invalid username or password. Try demouser / demopassword.')
        } else {
          router.push(nextRoute)
        }
      } else {
        setErrorMsg('Invalid username or password. Click "One-Click Demo Sign-In" to test with demouser.')
      }
    } catch {
      // Offline / fallback mode
      if (validateDemoCredentials(inputUser, inputPass)) {
        document.cookie = 'minimanus_demo_session=authenticated; path=/; max-age=86400;'
        router.push(nextRoute)
      } else {
        setErrorMsg('Authentication failed. Please use demouser and demopassword.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickDemoClick = () => {
    setUsername(DEMO_USER.username)
    setPassword(DEMO_USER.password)
    handleLogin(DEMO_USER.username, DEMO_USER.password)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleLogin(username, password)
  }

  return (
    <div className="w-full max-w-md p-8 glass-panel rounded-3xl shadow-2xl border border-slate-800 light-orange:border-orange-200">
      <div className="text-center mb-6">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-500 light-orange:from-orange-500 light-orange:to-amber-500 p-0.5 mx-auto mb-3 shadow-lg shadow-cyan-500/20 light-orange:shadow-orange-500/20">
          <div className="w-full h-full bg-slate-950 light-orange:bg-white rounded-[14px] flex items-center justify-center">
            <span className="font-extrabold text-xl text-gradient-cyan">M</span>
          </div>
        </div>
        <h1 className="text-2xl font-bold text-slate-100 light-orange:text-stone-900">
          Sign In to MiniManus
        </h1>
        <p className="text-xs text-slate-400 light-orange:text-stone-600 mt-1">
          Access the autonomous AI research dashboard
        </p>
      </div>

      <DemoCredentialsBanner onQuickLogin={handleQuickDemoClick} />

      {errorMsg && (
        <div className="p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 light-orange:text-red-600 font-medium">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 light-orange:text-stone-700 mb-1.5">
            Username or Email
          </label>
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="demouser or user@example.com"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 light-orange:bg-white border border-slate-800 light-orange:border-orange-200 text-xs text-slate-100 light-orange:text-stone-900 focus:outline-none focus:border-cyan-500 light-orange:focus:border-orange-500 transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 light-orange:text-stone-700 mb-1.5">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 light-orange:bg-white border border-slate-800 light-orange:border-orange-200 text-xs text-slate-100 light-orange:text-stone-900 focus:outline-none focus:border-cyan-500 light-orange:focus:border-orange-500 transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-700 light-orange:bg-stone-900 light-orange:hover:bg-stone-800 text-slate-100 light-orange:text-white transition-all shadow-md disabled:opacity-50 mt-2"
        >
          {isLoading ? 'Signing In...' : 'Sign In with Credentials'}
        </button>
      </form>
    </div>
  )
}

import { Suspense } from 'react'
import { LoginForm } from '@/components/auth/LoginForm'
import { Navbar } from '@/components/landing/Navbar'
import { Footer } from '@/components/landing/Footer'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 light-orange:bg-stone-50 light-orange:text-stone-900">
      <Navbar />
      <main id="main" className="flex-grow flex items-center justify-center py-16 px-4">
        <Suspense fallback={
          <div className="p-8 glass-panel rounded-3xl text-center text-xs text-slate-400">
            Loading sign in...
          </div>
        }>
          <LoginForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}

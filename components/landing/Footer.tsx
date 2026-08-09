'use client'

import Link from 'next/link'

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 light-orange:border-orange-200 py-12 px-4 sm:px-6 lg:px-8 bg-slate-950/60 light-orange:bg-stone-100/80 mt-12">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-500 to-indigo-500 light-orange:from-orange-500 light-orange:to-amber-500 flex items-center justify-center font-bold text-slate-950 light-orange:text-white text-xs">
            M
          </div>
          <span className="text-xs font-semibold text-slate-300 light-orange:text-stone-800">
            MiniManus AI © {new Date().getFullYear()} — Multi-Agent Research System
          </span>
        </div>

        <div className="flex items-center gap-6 text-xs text-slate-400 light-orange:text-stone-600">
          <Link href="/login" className="hover:text-cyan-400 light-orange:hover:text-orange-600">
            Login
          </Link>
          <Link href="/login" className="hover:text-cyan-400 light-orange:hover:text-orange-600">
            Demo Credentials
          </Link>
          <span className="flex items-center gap-1.5 text-cyan-400 light-orange:text-orange-600 font-mono text-[11px]">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 light-orange:bg-orange-500 pulse-dot" />
            System Operational
          </span>
        </div>
      </div>
    </footer>
  )
}

'use client'

import { useState } from 'react'

interface DemoCredentialsBannerProps {
  onQuickLogin: () => void
}

export function DemoCredentialsBanner({ onQuickLogin }: DemoCredentialsBannerProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null)

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    setCopiedField(label)
    setTimeout(() => setCopiedField(null), 2000)
  }

  return (
    <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-950/60 to-indigo-950/60 light-orange:from-orange-50 light-orange:to-amber-50 border border-cyan-500/30 light-orange:border-orange-300 mb-6 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm">🔑</span>
          <span className="text-xs font-bold text-cyan-300 light-orange:text-orange-800 uppercase tracking-wider">
            Quick Demo Credentials
          </span>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 light-orange:bg-orange-200 text-cyan-300 light-orange:text-orange-900 border border-cyan-500/30">
          Instant Testing
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs font-mono mb-3">
        <div className="p-2 rounded bg-slate-900/80 light-orange:bg-white border border-slate-800 light-orange:border-orange-200 flex items-center justify-between">
          <div>
            <span className="text-slate-500 light-orange:text-stone-400 text-[10px] block">USER</span>
            <span className="text-slate-200 light-orange:text-stone-900 font-bold">demouser</span>
          </div>
          <button
            onClick={() => copyToClipboard('demouser', 'user')}
            type="button"
            className="text-[10px] text-cyan-400 light-orange:text-orange-600 hover:underline"
          >
            {copiedField === 'user' ? 'Copied!' : 'Copy'}
          </button>
        </div>

        <div className="p-2 rounded bg-slate-900/80 light-orange:bg-white border border-slate-800 light-orange:border-orange-200 flex items-center justify-between">
          <div>
            <span className="text-slate-500 light-orange:text-stone-400 text-[10px] block">PASSWORD</span>
            <span className="text-slate-200 light-orange:text-stone-900 font-bold">demopassword</span>
          </div>
          <button
            onClick={() => copyToClipboard('demopassword', 'pass')}
            type="button"
            className="text-[10px] text-cyan-400 light-orange:text-orange-600 hover:underline"
          >
            {copiedField === 'pass' ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onQuickLogin}
        className="w-full py-2 px-3 rounded-lg text-xs font-bold bg-cyan-500 hover:bg-cyan-400 light-orange:bg-orange-500 light-orange:hover:bg-orange-400 text-slate-950 light-orange:text-white transition-all shadow-md shadow-cyan-500/20 light-orange:shadow-orange-500/20 flex items-center justify-center gap-1.5"
      >
        <span>⚡ One-Click Demo Sign-In</span>
      </button>
    </div>
  )
}

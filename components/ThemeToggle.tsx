'use client'

import { useEffect, useState } from 'react'

export function ThemeToggle() {
  const [theme, setTheme] = useState<'dark' | 'light-orange'>('dark')

  useEffect(() => {
    const savedTheme = localStorage.getItem('minimanus-theme') as 'dark' | 'light-orange' | null
    if (savedTheme) {
      setTheme(savedTheme)
      applyTheme(savedTheme)
    } else {
      applyTheme('dark')
    }
  }, [])

  const applyTheme = (newTheme: 'dark' | 'light-orange') => {
    const root = document.documentElement
    if (newTheme === 'light-orange') {
      root.classList.remove('dark')
      root.classList.add('light-orange')
    } else {
      root.classList.remove('light-orange')
      root.classList.add('dark')
    }
  }

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light-orange' : 'dark'
    setTheme(nextTheme)
    localStorage.setItem('minimanus-theme', nextTheme)
    applyTheme(nextTheme)
  }

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 backdrop-blur-md border border-slate-700/50 hover:border-orange-500/50 bg-slate-800/40 dark:bg-slate-900/60 dark:text-slate-200 light-orange:bg-white/80 light-orange:text-stone-800 light-orange:border-orange-200 shadow-sm"
      title="Toggle Visual Theme"
    >
      {theme === 'dark' ? (
        <>
          <span className="text-cyan-400">🌙</span>
          <span className="hidden sm:inline">Dark Cyan</span>
        </>
      ) : (
        <>
          <span className="text-orange-500">☀️</span>
          <span className="hidden sm:inline text-orange-600 font-bold">Warm Orange</span>
        </>
      )}
    </button>
  )
}

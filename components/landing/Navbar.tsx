'use client'

import Link from 'next/link'
import { ThemeToggle } from '../ThemeToggle'

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800/80 light-orange:border-orange-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-orange-500 p-0.5 shadow-lg shadow-cyan-500/20 light-orange:shadow-orange-500/20 group-hover:scale-105 transition-transform duration-300">
            <div className="w-full h-full bg-slate-950 light-orange:bg-white rounded-[10px] flex items-center justify-center">
              <span className="font-extrabold text-lg text-gradient-cyan">M</span>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-base tracking-tight text-slate-100 light-orange:text-stone-900 flex items-center gap-1.5">
              MiniManus
              <span className="text-[10px] px-1.5 py-0.5 rounded-full font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 light-orange:bg-orange-500/10 light-orange:text-orange-600 light-orange:border-orange-500/30">
                v2.0
              </span>
            </span>
            <span className="text-[10px] text-slate-400 light-orange:text-stone-500 -mt-1 hidden sm:inline">
              Autonomous Research System
            </span>
          </div>
        </Link>

        {/* Navigation Anchors */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-slate-300 light-orange:text-stone-700">
          <a href="#agents" className="hover:text-cyan-400 light-orange:hover:text-orange-600 transition-colors">
            Agent Trio
          </a>
          <a href="#capabilities" className="hover:text-cyan-400 light-orange:hover:text-orange-600 transition-colors">
            Capabilities
          </a>
          <a href="#techstack" className="hover:text-cyan-400 light-orange:hover:text-orange-600 transition-colors">
            Tech Architecture
          </a>
        </nav>

        {/* Action Controls & Auth Links */}
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/login"
            className="px-3.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white light-orange:text-stone-700 light-orange:hover:text-stone-900 transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/login"
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 light-orange:from-orange-500 light-orange:to-amber-500 light-orange:hover:from-orange-400 light-orange:hover:to-amber-400 text-slate-950 light-orange:text-white shadow-md shadow-cyan-500/20 light-orange:shadow-orange-500/20 transition-all hover:scale-105 active:scale-95"
          >
            Get Started
          </Link>
        </div>
      </div>
    </header>
  )
}

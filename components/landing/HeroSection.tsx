'use client'

import Link from 'next/link'
import { useState } from 'react'

export function HeroSection() {
  const [activeQueryIndex, setActiveQueryIndex] = useState(0)

  const sampleQueries = [
    "Analyze quantum computing advancements in 2026",
    "Compare solid-state battery technology startup landscape",
    "Deep dive into CRIPSR gene therapy clinical trial outcomes"
  ]

  return (
    <section className="relative overflow-hidden py-20 lg:py-28 px-4 sm:px-6 lg:px-8">
      {/* Glow Effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-cyan-500/10 light-orange:bg-orange-500/15 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[350px] h-[250px] bg-indigo-500/10 light-orange:bg-amber-500/15 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-4xl mx-auto text-center relative z-10">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-slate-800/60 light-orange:bg-orange-100/80 border border-slate-700/60 light-orange:border-orange-300 text-cyan-400 light-orange:text-orange-700 mb-6 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-cyan-400 light-orange:bg-orange-500 pulse-dot" />
          Powered by Claude Anthropic & Playwright
        </div>

        {/* Main Title */}
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-100 light-orange:text-stone-900 leading-tight">
          Autonomous AI Deep Research <br />
          <span className="text-gradient-cyan">Engineered for Perfection</span>
        </h1>

        {/* Subtitle */}
        <p className="mt-6 text-base sm:text-lg text-slate-300 light-orange:text-stone-600 max-w-2xl mx-auto leading-relaxed">
          MiniManus coordinates three specialized AI agents to execute deep web research, analyze source citations, and render presentation-ready PDF reports automatically.
        </p>

        {/* Interactive Query Preview Bar */}
        <div className="mt-10 max-w-2xl mx-auto glass-panel p-2.5 rounded-2xl shadow-2xl border border-slate-800 light-orange:border-orange-200">
          <div className="flex items-center gap-3 px-3 py-2 bg-slate-950/60 light-orange:bg-white rounded-xl border border-slate-800/80 light-orange:border-orange-100">
            <span className="text-cyan-400 light-orange:text-orange-500 font-mono text-sm">🔍</span>
            <input
              type="text"
              readOnly
              value={sampleQueries[activeQueryIndex]}
              className="w-full bg-transparent text-xs sm:text-sm text-slate-200 light-orange:text-stone-800 focus:outline-none cursor-pointer"
              onClick={() => setActiveQueryIndex((prev) => (prev + 1) % sampleQueries.length)}
            />
            <button
              onClick={() => setActiveQueryIndex((prev) => (prev + 1) % sampleQueries.length)}
              className="text-[10px] px-2.5 py-1 rounded bg-slate-800 light-orange:bg-orange-100 text-slate-400 light-orange:text-orange-700 hover:text-white transition-colors"
            >
              Shuffle
            </button>
          </div>
        </div>

        {/* Action CTAs */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-cyan-500 via-indigo-500 to-cyan-500 light-orange:from-orange-500 light-orange:via-amber-500 light-orange:to-orange-500 text-slate-950 light-orange:text-white shadow-xl shadow-cyan-500/25 light-orange:shadow-orange-500/25 hover:scale-105 transition-all"
          >
            Launch Research Dashboard →
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-semibold text-sm glass-panel border border-slate-700 light-orange:border-orange-200 text-slate-200 light-orange:text-stone-800 hover:border-cyan-500/50 light-orange:hover:border-orange-500/50 transition-all"
          >
            ⚡ Try Demo Account (`demouser`)
          </Link>
        </div>
      </div>
    </section>
  )
}

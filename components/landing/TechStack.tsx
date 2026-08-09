'use client'

export function TechStack() {
  const stack = [
    { name: 'Next.js 16 App Router', role: 'Frontend & Server API' },
    { name: 'Anthropic Claude SDK', role: 'Multi-Agent LLM Intelligence' },
    { name: 'Playwright Chromium', role: 'High-Res PDF Renderer' },
    { name: 'Supabase SSR & DB', role: 'Auth & Persistent History' },
    { name: 'Tailwind & Glassmorphism', role: 'Dual Theme UI System' },
    { name: 'TypeScript', role: 'End-to-End Type Safety' }
  ]

  return (
    <section id="techstack" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-slate-800/80 light-orange:border-orange-200">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-mono text-cyan-400 light-orange:text-orange-600 bg-cyan-500/10 light-orange:bg-orange-100 px-3 py-1 rounded-full border border-cyan-500/20 light-orange:border-orange-300">
            TECHNICAL FOUNDATION
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 light-orange:text-stone-900 mt-4">
            Production-Grade Tech Stack
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {stack.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-slate-950/50 light-orange:bg-white border border-slate-800/60 light-orange:border-orange-100 text-center"
            >
              <div className="font-bold text-xs text-slate-200 light-orange:text-stone-900 mb-1">
                {item.name}
              </div>
              <div className="text-[10px] text-slate-500 light-orange:text-stone-500">
                {item.role}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

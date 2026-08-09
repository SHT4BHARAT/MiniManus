'use client'

export function AgentTrioShowcase() {
  const agents = [
    {
      step: '01',
      title: 'Orchestrator Agent',
      codeFile: 'lib/agents/orchestrator.ts',
      icon: '⚙️',
      description: 'Breaks complex prompts into discrete sub-goals, delegates research tasks, and monitors real-time loop execution.',
      badge: 'Planning & Dispatch'
    },
    {
      step: '02',
      title: 'Research Agent',
      codeFile: 'lib/agents/research.ts',
      icon: '🌐',
      description: 'Performs iterative web searches (Tavily / DuckDuckGo fallback), extracts live page text, and validates citations.',
      badge: 'Deep Search Loop'
    },
    {
      step: '03',
      title: 'PDF Generation Engine',
      codeFile: 'lib/agents/pdf.ts',
      icon: '📄',
      description: 'Converts raw report markdown into custom styled HTML layout and renders high-res PDF via headless Playwright Chromium.',
      badge: 'Playwright Render'
    }
  ]

  return (
    <section id="agents" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-100 light-orange:text-stone-900 tracking-tight">
          Three Cooperating Agents, One Seamless Workflow
        </h2>
        <p className="mt-4 text-sm sm:text-base text-slate-400 light-orange:text-stone-600">
          Designed with strict separation of responsibilities to ensure accurate, cited, and publication-ready research reports.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {agents.map((agent) => (
          <div
            key={agent.step}
            className="glass-panel p-6 rounded-2xl relative group hover:border-cyan-500/50 light-orange:hover:border-orange-500/50 transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl">{agent.icon}</span>
              <span className="font-mono text-xs text-cyan-400 light-orange:text-orange-600 bg-cyan-500/10 light-orange:bg-orange-100 px-2.5 py-1 rounded-full border border-cyan-500/20 light-orange:border-orange-300">
                {agent.badge}
              </span>
            </div>
            <span className="text-xs font-mono text-slate-500 light-orange:text-stone-400 block mb-1">
              STEP {agent.step}
            </span>
            <h3 className="text-lg font-bold text-slate-100 light-orange:text-stone-900 mb-2">
              {agent.title}
            </h3>
            <p className="text-xs text-slate-300 light-orange:text-stone-600 leading-relaxed mb-4">
              {agent.description}
            </p>
            <div className="pt-3 border-t border-slate-800/80 light-orange:border-orange-100 font-mono text-[11px] text-slate-500 light-orange:text-stone-500 flex items-center gap-1.5">
              <span>📂</span>
              <code>{agent.codeFile}</code>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

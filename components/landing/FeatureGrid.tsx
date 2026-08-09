'use client'

export function FeatureGrid() {
  const features = [
    {
      icon: '📊',
      title: 'Real-Time Step Streaming',
      description: 'Watch the Orchestrator plan tasks, view tool invocation logs, and inspect live research output step-by-step.'
    },
    {
      icon: '🔐',
      title: 'Supabase Authentication',
      description: 'Secure account management with `@supabase/ssr` cookies and Next.js middleware access control.'
    },
    {
      icon: '⚡',
      title: 'Instant Demo Mode',
      description: 'One-click testing with pre-filled demouser credentials so you can explore research agent capabilities in seconds.'
    },
    {
      icon: '📜',
      title: 'Research History Drawer',
      description: 'Access past research queries and generated PDF downloads directly from the navigation bar history drawer.'
    },
    {
      icon: '🎨',
      title: 'Dual Theme System',
      description: 'Seamlessly switch between Futuristic Dark Slate Glassmorphism and Warm Light Orange aesthetics.'
    },
    {
      icon: '📄',
      title: 'Playwright PDF Export',
      description: 'Generates print-perfect PDF documents complete with custom typography, headers, footers, and table layouts.'
    }
  ]

  return (
    <section id="capabilities" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-100 light-orange:text-stone-900 tracking-tight">
          Everything You Need for Autonomous Research
        </h2>
        <p className="mt-4 text-sm sm:text-base text-slate-400 light-orange:text-stone-600">
          Built on modern enterprise stack standards for performance, security, and developer UX.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feat, idx) => (
          <div
            key={idx}
            className="glass-panel p-6 rounded-xl hover:border-cyan-500/40 light-orange:hover:border-orange-400/50 transition-colors"
          >
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 light-orange:bg-orange-100 flex items-center justify-center text-xl mb-4">
              {feat.icon}
            </div>
            <h3 className="text-base font-bold text-slate-100 light-orange:text-stone-900 mb-2">
              {feat.title}
            </h3>
            <p className="text-xs text-slate-400 light-orange:text-stone-600 leading-relaxed">
              {feat.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

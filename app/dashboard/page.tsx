'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ThemeToggle } from '@/components/ThemeToggle'
import { HistoryDrawer } from '@/components/dashboard/HistoryDrawer'
import type { TaskStatusResponse } from '@/lib/types'

export default function ResearchDashboardPage() {
  const router = useRouter()
  const [prompt, setPrompt] = useState('')
  const [taskId, setTaskId] = useState<string | null>(null)
  const [task, setTask] = useState<TaskStatusResponse | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [generatingPdf, setGeneratingPdf] = useState(false)
  const [pdfGeneratedUrl, setPdfGeneratedUrl] = useState<string | null>(null)
  const [dismissPdfPrompt, setDismissPdfPrompt] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  const pollRef = useRef<NodeJS.Timeout | null>(null)

  const stopPolling = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }
  }

  useEffect(() => {
    if (!taskId) return

    const poll = async () => {
      try {
        const res = await fetch(`/api/agent/tasks/${taskId}`)
        if (!res.ok) {
          if (res.status === 404) setError('Task not found.')
          return
        }
        const data: TaskStatusResponse = await res.json()
        setTask(data)
        if (data.pdfUrl || data.pdfPath) {
          setPdfGeneratedUrl(data.pdfUrl || data.pdfPath || null)
        }
        if (data.status === 'completed' || data.status === 'done' || data.status === 'error' || data.status === 'failed') {
          stopPolling()
        }
      } catch (err) {
        console.error(err)
      }
    }

    poll()
    pollRef.current = setInterval(poll, 1500)
    return () => stopPolling()
  }, [taskId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim() || submitting) return

    setSubmitting(true)
    setError(null)
    setTask(null)
    setTaskId(null)
    setPdfGeneratedUrl(null)
    setDismissPdfPrompt(false)

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim() }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to start research task.')
        setSubmitting(false)
        return
      }

      setTaskId(data.taskId)
    } catch (err) {
      setError(String(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleGeneratePdf = async () => {
    if (!taskId || !task) return
    setGeneratingPdf(true)

    try {
      const res = await fetch('/api/agent/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId,
          markdown: task.reportMarkdown,
        }),
      })

      const data = await res.json()
      if (res.ok && (data.pdfUrl || data.pdfPath)) {
        setPdfGeneratedUrl(data.pdfUrl || data.pdfPath)
      } else {
        setError(data.error || 'Failed to generate PDF.')
      }
    } catch (err) {
      setError(String(err))
    } finally {
      setGeneratingPdf(false)
    }
  }

  const handleSignOut = () => {
    document.cookie = 'minimanus_demo_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;'
    router.push('/login')
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 light-orange:bg-stone-50 light-orange:text-stone-900">
      {/* Dashboard Sticky Navbar */}
      <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800/80 light-orange:border-orange-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-indigo-500 light-orange:from-orange-500 light-orange:to-amber-500 flex items-center justify-center font-extrabold text-slate-950 light-orange:text-white text-sm">
              M
            </div>
            <span className="font-bold text-sm text-slate-100 light-orange:text-stone-900">
              MiniManus Dashboard
            </span>
          </Link>

          <div className="flex items-center gap-3">
            {/* History Drawer Trigger */}
            <button
              onClick={() => setIsHistoryOpen(true)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-800/80 light-orange:bg-orange-100 text-cyan-400 light-orange:text-orange-700 hover:border-cyan-500 border border-slate-700 light-orange:border-orange-300 transition-all flex items-center gap-1.5"
            >
              <span>📜</span>
              <span>Research History</span>
            </button>

            <ThemeToggle />

            <button
              onClick={handleSignOut}
              className="text-xs text-slate-400 hover:text-white light-orange:text-stone-600 light-orange:hover:text-stone-900 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Research Workspace */}
      <main id="main" className="flex-grow max-w-4xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Research Input Header */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 light-orange:border-orange-200 shadow-xl">
          <h1 className="text-xl font-bold text-slate-100 light-orange:text-stone-900 mb-2">
            What would you like to research?
          </h1>
          <p className="text-xs text-slate-400 light-orange:text-stone-600 mb-4">
            Type a topic and MiniManus will orchestrate multi-agent web research and present the findings.
          </p>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Advancements in quantum computing hardware in 2026..."
              className="flex-grow px-4 py-3 rounded-xl bg-slate-950/70 light-orange:bg-white border border-slate-800 light-orange:border-orange-200 text-xs sm:text-sm text-slate-100 light-orange:text-stone-900 focus:outline-none focus:border-cyan-500 light-orange:focus:border-orange-500"
            />
            <button
              type="submit"
              disabled={submitting || !prompt.trim()}
              className="px-6 py-3 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-500 to-indigo-500 light-orange:from-orange-500 light-orange:to-amber-500 text-slate-950 light-orange:text-white shadow-lg disabled:opacity-50 hover:scale-105 transition-all"
            >
              {submitting ? 'Starting...' : 'Research →'}
            </button>
          </form>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400">
            {error}
          </div>
        )}

        {task && task.error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400">
            <strong>Research Task Warning / Error:</strong> {task.error}
          </div>
        )}

        {/* Real-time Agent Progress Logs & Final Findings */}
        {task && (
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 light-orange:border-orange-200 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800/80 light-orange:border-orange-100 pb-4">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 light-orange:text-orange-600 uppercase tracking-wider block">
                  ACTIVE RESEARCH TASK
                </span>
                <h3 className="text-base font-bold text-slate-100 light-orange:text-stone-900">
                  {task.prompt}
                </h3>
              </div>
              <span
                className={`text-xs font-mono px-3 py-1 rounded-full font-bold uppercase ${
                  task.status === 'completed' || task.status === 'done'
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : task.status === 'running'
                    ? 'bg-cyan-500/20 text-cyan-400 pulse-dot'
                    : 'bg-red-500/20 text-red-400'
                }`}
              >
                {task.status}
              </span>
            </div>

            {/* Agent Steps */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-300 light-orange:text-stone-700">
                Agent Execution Steps ({task.steps.length})
              </h4>
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {task.steps.map((s, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-950/50 light-orange:bg-white border border-slate-800/60 light-orange:border-orange-100 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="font-bold text-cyan-400 light-orange:text-orange-600">
                        {s.label || s.id}
                      </span>
                      <span className="text-slate-500 font-bold uppercase">{s.status}</span>
                    </div>
                    {s.detail && (
                      <p className="text-slate-300 light-orange:text-stone-800 font-medium">
                        {s.detail}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Display Full Research Report Markdown */}
            {(task.status === 'completed' || task.status === 'done' || task.reportMarkdown) && (
              <div className="pt-4 border-t border-slate-800/80 light-orange:border-orange-100 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-100 light-orange:text-stone-900 flex items-center gap-2">
                    <span>📖</span> Research Findings & Report
                  </h4>
                </div>

                <div className="p-5 rounded-2xl bg-slate-950/90 light-orange:bg-white border border-slate-800 light-orange:border-orange-200 text-xs text-slate-200 light-orange:text-stone-800 whitespace-pre-wrap font-mono leading-relaxed max-h-96 overflow-y-auto shadow-inner">
                  {task.reportMarkdown || 'Research in progress...'}
                </div>

                {/* PDF Generation Prompt Card */}
                {!pdfGeneratedUrl && !dismissPdfPrompt && (
                  <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-950/60 via-indigo-950/60 to-slate-900 light-orange:from-orange-50 light-orange:via-amber-50 light-orange:to-white border border-cyan-500/30 light-orange:border-orange-300 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg animate-in fade-in duration-300">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">📄</span>
                      <div>
                        <h5 className="text-xs font-bold text-cyan-300 light-orange:text-orange-900">
                          Would you like to generate a styled PDF report for this research?
                        </h5>
                        <p className="text-[11px] text-slate-400 light-orange:text-stone-600 mt-0.5">
                          Converts the findings above into a high-res styled PDF report.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        onClick={handleGeneratePdf}
                        disabled={generatingPdf}
                        className="flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold bg-cyan-500 hover:bg-cyan-400 light-orange:bg-orange-500 light-orange:hover:bg-orange-400 text-slate-950 light-orange:text-white transition-all shadow-md disabled:opacity-50"
                      >
                        {generatingPdf ? 'Generating PDF...' : '📄 Generate PDF Report'}
                      </button>
                      <button
                        onClick={() => setDismissPdfPrompt(true)}
                        className="px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white light-orange:text-stone-500 light-orange:hover:text-stone-900 transition-colors"
                      >
                        No Thanks
                      </button>
                    </div>
                  </div>
                )}

                {/* Available PDF/HTML Download Link */}
                {pdfGeneratedUrl && (
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-400 text-base">✅</span>
                      <span className="text-xs font-semibold text-emerald-300 light-orange:text-emerald-800">
                        Report Export Ready!
                      </span>
                    </div>
                    <a
                      href={pdfGeneratedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-all flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
                    >
                      <span>📥</span> View / Download Report
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* History Drawer Component */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onSelectTask={(selectedId) => {
          setTaskId(selectedId)
          setDismissPdfPrompt(false)
        }}
      />
    </div>
  )
}

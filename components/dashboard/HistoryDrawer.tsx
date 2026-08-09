'use client'

import { useEffect, useState } from 'react'

interface HistoryItem {
  id: string
  prompt: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  stepCount: number
  hasPdf: boolean
  pdfPath: string | null
  createdAt: string
}

interface HistoryDrawerProps {
  isOpen: boolean
  onClose: () => void
  onSelectTask: (taskId: string) => void
}

export function HistoryDrawer({ isOpen, onClose, onSelectTask }: HistoryDrawerProps) {
  const [historyTasks, setHistoryTasks] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    if (isOpen) {
      fetchHistory()
    }
  }, [isOpen])

  const fetchHistory = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/agent/history')
      if (res.ok) {
        const data = await res.json()
        setHistoryTasks(data.tasks || [])
      }
    } catch {
      // Ignore network errors
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  const filteredTasks = historyTasks.filter((t) =>
    t.prompt.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/70 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-md bg-slate-900 light-orange:bg-white h-full shadow-2xl border-l border-slate-800 light-orange:border-orange-200 flex flex-col animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 light-orange:border-orange-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">📜</span>
            <div>
              <h2 className="text-sm font-bold text-slate-100 light-orange:text-stone-900">
                Research History
              </h2>
              <p className="text-[11px] text-slate-400 light-orange:text-stone-500">
                Past queries and PDF exports
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white light-orange:hover:text-stone-900 text-xs"
          >
            ✕
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-slate-800/60 light-orange:border-orange-100">
          <input
            type="text"
            placeholder="Search past research tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg bg-slate-950/60 light-orange:bg-stone-50 border border-slate-800 light-orange:border-orange-200 text-xs text-slate-100 light-orange:text-stone-900 focus:outline-none focus:border-cyan-500 light-orange:focus:border-orange-500"
          />
        </div>

        {/* Task List */}
        <div className="flex-grow overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="text-center py-10 text-xs text-slate-400">Loading history...</div>
          ) : filteredTasks.length === 0 ? (
            <div className="text-center py-10">
              <span className="text-3xl block mb-2">🔍</span>
              <p className="text-xs font-semibold text-slate-300 light-orange:text-stone-700">
                No past tasks found
              </p>
              <p className="text-[11px] text-slate-500 light-orange:text-stone-500 mt-1">
                Start a research topic on the dashboard to log your first report!
              </p>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <div
                key={task.id}
                onClick={() => {
                  onSelectTask(task.id)
                  onClose()
                }}
                className="p-3.5 rounded-xl bg-slate-950/50 light-orange:bg-orange-50/50 border border-slate-800/80 light-orange:border-orange-200 hover:border-cyan-500/50 light-orange:hover:border-orange-400 cursor-pointer transition-all"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                      task.status === 'completed' || task.status === 'done'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : task.status === 'running'
                        ? 'bg-cyan-500/20 text-cyan-400 pulse-dot'
                        : 'bg-slate-700 text-slate-300'
                    }`}
                  >
                    {task.status}
                  </span>
                  <span className="text-[10px] text-slate-500 light-orange:text-stone-400">
                    {task.stepCount} steps
                  </span>
                </div>
                <h4 className="text-xs font-semibold text-slate-200 light-orange:text-stone-900 line-clamp-2 mb-2">
                  {task.prompt}
                </h4>
                {task.hasPdf && (
                  <div className="flex items-center gap-1 text-[10px] text-cyan-400 light-orange:text-orange-600 font-mono">
                    <span>📄</span> PDF Report Available
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

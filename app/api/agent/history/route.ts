import { NextResponse } from 'next/server'
import { getAllTasks } from '@/lib/tasks'

export async function GET() {
  try {
    const tasks = getAllTasks()

    const taskList = tasks.map((t) => ({
      id: t.id,
      prompt: t.prompt,
      status: t.status,
      stepCount: t.steps.length,
      hasPdf: !!t.pdfPath,
      pdfPath: t.pdfPath || null,
      reportMarkdown: t.reportMarkdown ? t.reportMarkdown.slice(0, 300) + '...' : null,
      createdAt: new Date(t.createdAt).toISOString()
    }))

    return NextResponse.json({ tasks: taskList })
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}

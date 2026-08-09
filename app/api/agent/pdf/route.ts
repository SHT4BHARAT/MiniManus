import { NextResponse } from 'next/server'
import { generatePdf } from '@/lib/agents/pdf'
import { patchTask, getTask } from '@/lib/tasks'

export async function POST(req: Request) {
  try {
    const { taskId, markdown } = (await req.json()) as { taskId?: string; markdown?: string }

    if (!taskId) {
      return NextResponse.json({ error: 'taskId is required' }, { status: 400 })
    }

    const existingTask = getTask(taskId)
    const contentToRender = markdown || existingTask?.reportMarkdown || 'No research content available.'

    const pdfPath = await generatePdf(contentToRender, taskId)

    if (existingTask) {
      patchTask(taskId, (t) => {
        t.pdfPath = pdfPath
      })
    }

    return NextResponse.json({ pdfUrl: pdfPath, pdfPath })
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}

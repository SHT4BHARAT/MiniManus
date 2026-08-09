import { NextResponse } from 'next/server'
import { getAllTasks } from '@/lib/tasks'
import type { Task } from '@/lib/types'

export async function GET() {
  try {
    const memoryTasks = getAllTasks();
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

    let combinedTasks = [...memoryTasks];

    if (url && key && !url.includes('placeholder')) {
      try {
        const res = await fetch(`${url}/rest/v1/tasks?select=*&order=created_at.desc`, {
          headers: {
            "apikey": key,
            "Authorization": `Bearer ${key}`
          },
          cache: "no-store"
        });
        if (res.ok) {
          const rows = await res.json();
          if (Array.isArray(rows)) {
            const dbTasks = rows.map((row) => ({
              id: row.id,
              prompt: row.prompt,
              status: row.status || "completed",
              steps: row.steps || [],
              reportMarkdown: row.report_markdown || "",
              pdfPath: row.pdf_path || "",
              createdAt: new Date(row.created_at || Date.now()).getTime()
            }));
            
            // Merge deduplicating by ID
            const map = new Map<string, Task>();
            dbTasks.forEach((t) => map.set(t.id, t));
            memoryTasks.forEach((t) => map.set(t.id, t));
            combinedTasks = Array.from(map.values());
          }
        }
      } catch {
        // Fallback to memory tasks
      }
    }

    const taskList = combinedTasks.map((t) => ({
      id: t.id,
      prompt: t.prompt,
      status: t.status,
      stepCount: t.steps.length,
      hasPdf: !!t.pdfPath,
      pdfPath: t.pdfPath || null,
      reportMarkdown: t.reportMarkdown ? t.reportMarkdown.slice(0, 300) + '...' : null,
      createdAt: new Date(t.createdAt).toISOString()
    }));

    return NextResponse.json({ tasks: taskList });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

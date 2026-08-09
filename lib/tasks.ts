import { randomUUID } from "node:crypto";
import type { Task } from "./types";

// Global memory cache to prevent loss across dev hot-reloads
const globalStore = (globalThis as unknown as { __MINIMANUS_TASKS__?: Map<string, Task> });
if (!globalStore.__MINIMANUS_TASKS__) {
  globalStore.__MINIMANUS_TASKS__ = new Map<string, Task>();
}
const store = globalStore.__MINIMANUS_TASKS__;

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  if (url && key && !url.includes('placeholder')) {
    return { url, key };
  }
  return null;
}

export function createTask(prompt: string): Task {
  const task: Task = {
    id: randomUUID(),
    prompt,
    status: "pending",
    steps: [],
    createdAt: Date.now(),
  };

  store.set(task.id, task);

  // Sync to Supabase DB asynchronously if credentials are provided
  const sb = getSupabaseConfig();
  if (sb) {
    fetch(`${sb.url}/rest/v1/tasks`, {
      method: "POST",
      headers: {
        "apikey": sb.key,
        "Authorization": `Bearer ${sb.key}`,
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify({
        id: task.id,
        user_id: "00000000-0000-0000-0000-000000000000",
        prompt: task.prompt,
        status: task.status,
        steps: task.steps,
        created_at: new Date(task.createdAt).toISOString()
      })
    }).catch(() => {});
  }

  return task;
}

export function getTask(id: string): Task | undefined {
  return store.get(id);
}

export async function fetchTaskAsync(id: string): Promise<Task | undefined> {
  const memoryTask = store.get(id);
  if (memoryTask) return memoryTask;

  const sb = getSupabaseConfig();
  if (sb) {
    try {
      const res = await fetch(`${sb.url}/rest/v1/tasks?id=eq.${id}&select=*`, {
        headers: {
          "apikey": sb.key,
          "Authorization": `Bearer ${sb.key}`
        },
        cache: "no-store"
      });
      if (res.ok) {
        const rows = await res.json();
        if (rows && rows.length > 0) {
          const row = rows[0];
          const t: Task = {
            id: row.id,
            prompt: row.prompt,
            status: row.status || "completed",
            steps: row.steps || [],
            reportMarkdown: row.report_markdown || "",
            pdfPath: row.pdf_path || "",
            createdAt: new Date(row.created_at || Date.now()).getTime()
          };
          store.set(t.id, t);
          return t;
        }
      }
    } catch {
      // Fallback
    }
  }

  return undefined;
}

export function patchTask(id: string, fn: (t: Task) => void): void {
  const t = store.get(id);
  if (t) {
    fn(t);

    const sb = getSupabaseConfig();
    if (sb) {
      fetch(`${sb.url}/rest/v1/tasks?id=eq.${id}`, {
        method: "PATCH",
        headers: {
          "apikey": sb.key,
          "Authorization": `Bearer ${sb.key}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          status: t.status,
          steps: t.steps,
          report_markdown: t.reportMarkdown || "",
          pdf_path: t.pdfPath || ""
        })
      }).catch(() => {});
    }
  }
}

export function getAllTasks(): Task[] {
  return Array.from(store.values());
}

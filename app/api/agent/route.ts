import { NextResponse } from "next/server";
import { createTask, patchTask } from "@/lib/tasks";
import { orchestratorAgent } from "@/lib/agents/orchestrator";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(req: Request) {
  const { prompt } = (await req.json()) as { prompt?: string };
  if (!prompt || !prompt.trim()) {
    return NextResponse.json({ error: "prompt is required" }, { status: 400 });
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(ip)) {
    return NextResponse.json({ error: "Too many missions. Wait a minute and try again." }, { status: 429 });
  }
  const task = createTask(prompt.trim());
  patchTask(task.id, (t) => { t.status = "running"; });

  orchestratorAgent(task.prompt, task.id)
    .then((finalMessage) => {
      patchTask(task.id, (t) => {
        t.status = "done";
        if (!t.reportMarkdown) t.reportMarkdown = finalMessage;
      });
    })
    .catch((e) => {
      patchTask(task.id, (t) => {
        t.status = "error";
        t.error = (e as Error).message;
      });
    });

  return NextResponse.json({ taskId: task.id });
}

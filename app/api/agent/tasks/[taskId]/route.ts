import { NextResponse } from "next/server";
import { getTask } from "@/lib/tasks";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ taskId: string }> }
) {
  const { taskId } = await params;
  const task = getTask(taskId);
  if (!task) return NextResponse.json({ error: "task not found" }, { status: 404 });
  return NextResponse.json(task);
}

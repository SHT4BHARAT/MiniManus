import { NextResponse } from "next/server";
import { fetchTaskAsync } from "@/lib/tasks";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ taskId: string }> }
) {
  const { taskId } = await params;
  const task = await fetchTaskAsync(taskId);
  if (!task) return NextResponse.json({ error: "task not found" }, { status: 404 });
  return NextResponse.json(task);
}

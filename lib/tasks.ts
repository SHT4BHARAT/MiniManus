import { randomUUID } from "node:crypto";
import type { Task } from "./types";

const store = new Map<string, Task>();
const MAX_TASKS = 50;

export function createTask(prompt: string): Task {
  const task: Task = {
    id: randomUUID(),
    prompt,
    status: "pending",
    steps: [],
    createdAt: Date.now(),
  };
  store.set(task.id, task);
  if (store.size > MAX_TASKS) {
    let oldestId: string | undefined;
    let oldestTs = Infinity;
    for (const [id, t] of store) {
      if (t.createdAt < oldestTs) {
        oldestTs = t.createdAt;
        oldestId = id;
      }
    }
    if (oldestId) store.delete(oldestId);
  }
  return task;
}

export function getTask(id: string): Task | undefined {
  return store.get(id);
}

export function patchTask(id: string, fn: (t: Task) => void): void {
  const t = store.get(id);
  if (t) fn(t);
}

export function getAllTasks(): Task[] {
  return Array.from(store.values());
}


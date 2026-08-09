export type StepStatus = "pending" | "running" | "done" | "error";

export interface Step {
  id: string;
  label: string;
  status: StepStatus;
  detail?: string;
}

export type TaskStatus = "pending" | "running" | "done" | "error";

export interface Task {
  id: string;
  prompt: string;
  status: TaskStatus;
  steps: Step[];
  reportMarkdown?: string;
  pdfPath?: string;
  error?: string;
  createdAt: number;
}

export interface TaskStatusResponse extends Task {
  pdfUrl?: string;
}

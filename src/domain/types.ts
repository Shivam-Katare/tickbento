/** Core Tickbento records. A workspace holds projects; a project holds boxes (columns) of tasks. */

export type Plan = "free" | "pro" | "enterprise";
export type Currency = "USD" | "EUR" | "GBP";

export interface Workspace {
  id: string;
  name: string;
  plan: Plan;
  country: string;
  /** Currency chosen when the subscription started. */
  currency: Currency;
}

export interface User {
  id: string;
  workspaceId: string;
  email: string;
  name: string;
}

export interface Project {
  id: string;
  workspaceId: string;
  name: string;
  archived: boolean;
}

export interface Attachment {
  id: string;
  taskId: string;
  fileName: string;
  sizeBytes: number;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  box: string;
  assigneeId: string | null;
  done: boolean;
  createdAt: string;
  completedAt: string | null;
}

export interface WebhookSubscription {
  id: string;
  workspaceId: string;
  url: string;
  events: WebhookEvent[];
  secret: string;
}

export const WEBHOOK_EVENTS = [
  "task.created",
  "task.updated",
  "task.completed",
  "task.deleted",
  "comment.created",
  "project.archived",
] as const;
export type WebhookEvent = (typeof WEBHOOK_EVENTS)[number];

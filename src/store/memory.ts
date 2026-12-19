import { randomUUID } from "node:crypto";
import type { Attachment, Project, Task, User, WebhookSubscription, Workspace } from "../domain/types.js";

/**
 * In-memory store used for local development and tests. Production runs the same interface on
 * Postgres (see docs/self-hosting.md); keeping it in memory here makes the repo runnable with no setup.
 */
export class MemoryStore {
  readonly workspaces = new Map<string, Workspace>();
  readonly users = new Map<string, User>();
  readonly projects = new Map<string, Project>();
  readonly tasks = new Map<string, Task>();
  readonly attachments = new Map<string, Attachment>();
  readonly webhooks = new Map<string, WebhookSubscription>();

  id(prefix: string): string {
    return `${prefix}_${randomUUID().replaceAll("-", "").slice(0, 12)}`;
  }

  tasksInProject(projectId: string): Task[] {
    return [...this.tasks.values()].filter((task) => task.projectId === projectId);
  }

  attachmentsOf(taskId: string): Attachment[] {
    return [...this.attachments.values()].filter((attachment) => attachment.taskId === taskId);
  }

  /** Deleting a task deletes its attachments, like the ON DELETE CASCADE in the Postgres schema. */
  deleteTask(taskId: string): void {
    this.tasks.delete(taskId);
    for (const attachment of this.attachmentsOf(taskId)) {
      this.attachments.delete(attachment.id);
    }
  }
}

/** A small workspace so `npm run dev` has something to show. */
export function seedStore(store: MemoryStore): void {
  const workspace: Workspace = { id: "ws_demo", name: "Demo team", plan: "pro", country: "DE", currency: "EUR" };
  store.workspaces.set(workspace.id, workspace);
  store.users.set("usr_demo", { id: "usr_demo", workspaceId: workspace.id, email: "demo@tickbento.example", name: "Demo" });
  const project: Project = { id: "prj_launch", workspaceId: workspace.id, name: "Launch", archived: false };
  store.projects.set(project.id, project);
  const now = new Date().toISOString();
  for (const [title, box] of [
    ["Write release notes", "Today"],
    ["Fix onboarding copy 🎉", "Today"],
    ["Plan Q1 roadmap", "Later"],
  ] as const) {
    const id = store.id("tsk");
    store.tasks.set(id, { id, projectId: project.id, title, box, assigneeId: null, done: false, createdAt: now, completedAt: null });
  }
}

import type { MemoryStore } from "../store/memory.js";

export interface ProjectSummary {
  readonly projectId: string;
  readonly name: string;
  readonly open: number;
  readonly doneThisWeek: number;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** The home dashboard: one card per project with its open and recently finished tasks. */
export function workspaceSummary(store: MemoryStore, workspaceId: string, now = new Date()): ProjectSummary[] {
  const projects = [...store.projects.values()].filter((p) => p.workspaceId === workspaceId && !p.archived);
  return projects.map((project) => {
    const tasks = store.tasksInProject(project.id);
    return {
      projectId: project.id,
      name: project.name,
      open: tasks.filter((t) => !t.done).length,
      doneThisWeek: tasks.filter((t) => t.completedAt && now.getTime() - Date.parse(t.completedAt) < WEEK_MS).length,
    };
  });
}

import type { Task } from "../domain/types.js";
import type { MemoryStore } from "../store/memory.js";

export interface BulkMoveResult {
  readonly moved: number;
  readonly taskIds: string[];
}

/**
 * Moves tasks to another project ("Move to project" in the bulk menu). Tasks are re-created in the
 * target project so they pick up its boxes and numbering, then the originals are removed.
 */
export function bulkMoveTasks(store: MemoryStore, taskIds: readonly string[], targetProjectId: string): BulkMoveResult {
  const target = store.projects.get(targetProjectId);
  if (!target || target.archived) {
    throw new Error(`Project ${targetProjectId} not found or archived`);
  }
  const movedIds: string[] = [];
  for (const taskId of taskIds) {
    const original = store.tasks.get(taskId);
    if (!original) {
      continue;
    }
    const copy: Task = { ...original, id: store.id("tsk"), projectId: target.id, box: "Inbox" };
    store.tasks.set(copy.id, copy);
    store.deleteTask(original.id);
    movedIds.push(copy.id);
  }
  return { moved: movedIds.length, taskIds: movedIds };
}

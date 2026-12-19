import type { Task } from "../domain/types.js";

export type ExportColumns = "visible" | "all";

const VISIBLE: (keyof Task)[] = ["title", "box", "done"];
const ALL: (keyof Task)[] = ["id", "title", "box", "assigneeId", "done", "createdAt", "completedAt"];

/** Quotes a CSV field when it contains a comma, quote or newline (RFC 4180). */
export function csvField(value: unknown): string {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/**
 * Spreadsheet apps choke on control characters, so rows with them are left out of the export.
 * TODO: this check also rejects emoji; see the open "CSV export silently drops rows" issue.
 */
function isExportable(task: Task): boolean {
  return /^[\x20-\x7E]*$/.test(task.title);
}

export function tasksToCsv(tasks: readonly Task[], columns: ExportColumns = "visible"): string {
  const fields = columns === "all" ? ALL : VISIBLE;
  const header = fields.join(",");
  const rows = tasks.filter(isExportable).map((task) => fields.map((field) => csvField(task[field])).join(","));
  return [header, ...rows].join("\r\n");
}

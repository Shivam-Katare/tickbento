import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Task } from "../src/domain/types.js";
import { csvField, tasksToCsv } from "../src/export/csv.js";

const task = (title: string, extra: Partial<Task> = {}): Task => ({
  id: "tsk_1",
  projectId: "prj_1",
  title,
  box: "Today",
  assigneeId: null,
  done: false,
  createdAt: "2026-12-01T10:00:00.000Z",
  completedAt: null,
  ...extra,
});

describe("CSV export", () => {
  it("quotes fields with commas, quotes and newlines", () => {
    assert.equal(csvField('Say "hi", then go'), '"Say ""hi"", then go"');
    assert.equal(csvField("plain"), "plain");
    assert.equal(csvField(null), "");
  });

  it("exports visible columns by default", () => {
    assert.equal(tasksToCsv([task("Write notes")]), "title,box,done\r\nWrite notes,Today,false");
  });

  it("exports all columns on request", () => {
    const csv = tasksToCsv([task("Ship", { done: true })], "all");
    assert.ok(csv.startsWith("id,title,box,assigneeId,done,createdAt,completedAt\r\n"));
  });

  it("leaves out rows with control characters", () => {
    assert.equal(tasksToCsv([task("bad\u0007bell")]), "title,box,done");
  });
});

it("preserves Unicode titles in both visible and all-column exports", () => {
  const text = 'Réviser 中文, “plan” 👩‍💻';
  const items = [task("Plain", { id: "plain" }), task(text, { id: "unicode" })];
  assert.deepEqual(tasksToCsv(items).split("\r\n").slice(1), ["Plain,Today,false", `"${text}",Today,false`]);
  const rows = tasksToCsv(items, "all").split("\r\n").slice(1);
  assert.equal(rows.length, 2);
  assert.equal(rows[1], `unicode,"${text}",Today,,false,2026-12-01T10:00:00.000Z,`);
});

it("still excludes C0, DEL and C1 control characters", () => {
  const items = ["\u0007", "\u007F", "\u0085"].map((control) => task(`bad${control}title`));
  assert.equal(tasksToCsv(items), "title,box,done");
});

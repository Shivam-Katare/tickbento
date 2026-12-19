import { Hono } from "hono";
import { z } from "zod";
import { newSessionId, sessionCookieHeader, signSession } from "./auth/session.js";
import type { Config } from "./config.js";
import { workspaceSummary } from "./dashboard/summary.js";
import { type Task, WEBHOOK_EVENTS } from "./domain/types.js";
import { tasksToCsv } from "./export/csv.js";
import { bulkMoveTasks } from "./projects/bulk-move.js";
import type { MemoryStore } from "./store/memory.js";

const NewTask = z.object({ title: z.string().trim().min(1).max(500), box: z.string().trim().min(1).default("Today") });
const BulkMove = z.object({ taskIds: z.array(z.string()).min(1).max(500), targetProjectId: z.string() });
const NewWebhook = z.object({ url: z.url(), events: z.array(z.enum(WEBHOOK_EVENTS)).min(1) });
const Login = z.object({ email: z.email() });

/** The HTTP API. The workspace comes from the `x-workspace-id` header in this simplified version. */
export function createApp(store: MemoryStore, config: Config): Hono {
  const app = new Hono();
  const workspaceOf = (header: string | undefined) => (header ? store.workspaces.get(header) : undefined);

  app.get("/health", (c) => c.json({ ok: true }));

  app.post("/auth/login", async (c) => {
    const body = Login.safeParse(await c.req.json().catch(() => null));
    if (!body.success) {
      return c.json({ error: "A valid email is required" }, 400);
    }
    const user = [...store.users.values()].find((u) => u.email === body.data.email.toLowerCase());
    if (!user) {
      return c.json({ error: "Unknown account" }, 401);
    }
    const signed = signSession(newSessionId(), config.sessionSecret);
    c.header("Set-Cookie", sessionCookieHeader(signed, { domain: config.cookieDomain, secure: config.secureCookies }));
    return c.json({ userId: user.id });
  });

  app.get("/dashboard", (c) => {
    const workspace = workspaceOf(c.req.header("x-workspace-id"));
    return workspace ? c.json(workspaceSummary(store, workspace.id)) : c.json({ error: "Unknown workspace" }, 404);
  });

  app.get("/projects/:id/tasks", (c) => c.json(store.tasksInProject(c.req.param("id"))));

  app.post("/projects/:id/tasks", async (c) => {
    const project = store.projects.get(c.req.param("id"));
    const body = NewTask.safeParse(await c.req.json().catch(() => null));
    if (!project || !body.success) {
      return c.json({ error: project ? "Invalid task" : "Unknown project" }, project ? 400 : 404);
    }
    const task: Task = {
      id: store.id("tsk"),
      projectId: project.id,
      title: body.data.title,
      box: body.data.box,
      assigneeId: null,
      done: false,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };
    store.tasks.set(task.id, task);
    return c.json(task, 201);
  });

  app.post("/tasks/bulk-move", async (c) => {
    const body = BulkMove.safeParse(await c.req.json().catch(() => null));
    if (!body.success) {
      return c.json({ error: "taskIds and targetProjectId are required" }, 400);
    }
    try {
      return c.json(bulkMoveTasks(store, body.data.taskIds, body.data.targetProjectId));
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : "Move failed" }, 404);
    }
  });

  app.get("/projects/:id/export.csv", (c) => {
    const columns = c.req.query("columns") === "all" ? "all" : "visible";
    c.header("Content-Type", "text/csv; charset=utf-8");
    return c.body(tasksToCsv(store.tasksInProject(c.req.param("id")), columns));
  });

  app.post("/webhooks", async (c) => {
    const workspace = workspaceOf(c.req.header("x-workspace-id"));
    if (!workspace || workspace.plan === "free") {
      return c.json({ error: "Webhooks are available on Pro and Enterprise" }, 403);
    }
    const body = NewWebhook.safeParse(await c.req.json().catch(() => null));
    if (!body.success) {
      return c.json({ error: "A URL and at least one event are required" }, 400);
    }
    const id = store.id("whk");
    const secret = store.id("whsec");
    store.webhooks.set(id, { id, workspaceId: workspace.id, url: body.data.url, events: body.data.events, secret });
    return c.json({ id, secret }, 201);
  });

  return app;
}

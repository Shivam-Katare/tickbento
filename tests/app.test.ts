import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config.js";
import { MemoryStore, seedStore } from "../src/store/memory.js";

function setup() {
  const store = new MemoryStore();
  seedStore(store);
  return { store, app: createApp(store, loadConfig({})) };
}

describe("API", () => {
  it("creates and lists tasks", async () => {
    const { app } = setup();
    const created = await app.request("/projects/prj_launch/tasks", {
      method: "POST",
      body: JSON.stringify({ title: "Book venue" }),
      headers: { "content-type": "application/json" },
    });
    assert.equal(created.status, 201);
    const tasks = (await (await app.request("/projects/prj_launch/tasks")).json()) as { title: string }[];
    assert.ok(tasks.some((t) => t.title === "Book venue"));
  });

  it("rejects invalid tasks and unknown projects", async () => {
    const { app } = setup();
    const post = (path: string, body: unknown) =>
      app.request(path, { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" } });
    assert.equal((await post("/projects/prj_launch/tasks", { title: "" })).status, 400);
    assert.equal((await post("/projects/nope/tasks", { title: "x" })).status, 404);
  });

  it("logs in known users and sets a session cookie", async () => {
    const { app } = setup();
    const response = await app.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "demo@tickbento.example" }),
      headers: { "content-type": "application/json" },
    });
    assert.equal(response.status, 200);
    assert.match(response.headers.get("set-cookie") ?? "", /^tb_session=/);
  });

  it("only offers webhooks on paid plans", async () => {
    const { app, store } = setup();
    const workspace = store.workspaces.get("ws_demo");
    assert.ok(workspace);
    workspace.plan = "free";
    const response = await app.request("/webhooks", {
      method: "POST",
      body: JSON.stringify({ url: "https://hooks.example/x", events: ["task.created"] }),
      headers: { "content-type": "application/json", "x-workspace-id": "ws_demo" },
    });
    assert.equal(response.status, 403);
  });
});

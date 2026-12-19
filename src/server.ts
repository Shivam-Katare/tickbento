import { serve } from "@hono/node-server";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import { MemoryStore, seedStore } from "./store/memory.js";

const config = loadConfig();
const store = new MemoryStore();
seedStore(store);

serve({ fetch: createApp(store, config).fetch, port: config.port }, (info) => {
  console.log(`Tickbento API on http://localhost:${info.port}`);
});

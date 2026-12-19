import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { WebhookSubscription } from "../src/domain/types.js";
import { dispatch } from "../src/webhooks/dispatcher.js";
import { SIGNATURE_HEADER, signPayload, verifyPayload } from "../src/webhooks/signature.js";

const subscription: WebhookSubscription = {
  id: "whk_1",
  workspaceId: "ws_1",
  url: "https://hooks.example/tb",
  events: ["task.created"],
  secret: "s3cret",
};

describe("webhook signatures", () => {
  it("verifies its own signature and rejects tampering", () => {
    const signature = signPayload('{"a":1}', "s3cret");
    assert.ok(verifyPayload('{"a":1}', signature, "s3cret"));
    assert.ok(!verifyPayload('{"a":2}', signature, "s3cret"));
    assert.ok(!verifyPayload('{"a":1}', signature, "other"));
  });
});

describe("webhook dispatch", () => {
  it("sends signed events only to matching subscriptions", async () => {
    const sent: { url: string; headers: Record<string, string> }[] = [];
    const fetchImpl = (async (url: string | URL | Request, init?: RequestInit) => {
      sent.push({ url: String(url), headers: init?.headers as Record<string, string> });
      return new Response(null, { status: 204 });
    }) as typeof fetch;

    const deliveries = await dispatch([subscription], "task.created", "ws_1", { id: "tsk_1" }, fetchImpl);
    assert.deepEqual(deliveries, [{ subscriptionId: "whk_1", status: 204, error: null }]);
    assert.ok(sent[0]?.headers[SIGNATURE_HEADER]);
    assert.deepEqual(await dispatch([subscription], "task.deleted", "ws_1", {}, fetchImpl), []);
  });

  it("reports failed deliveries instead of throwing", async () => {
    const fetchImpl = (async () => {
      throw new Error("connection refused");
    }) as typeof fetch;
    const [delivery] = await dispatch([subscription], "task.created", "ws_1", {}, fetchImpl);
    assert.equal(delivery?.error, "connection refused");
  });
});

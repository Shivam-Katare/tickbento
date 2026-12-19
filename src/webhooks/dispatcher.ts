import type { WebhookEvent, WebhookSubscription } from "../domain/types.js";
import { SIGNATURE_HEADER, signPayload } from "./signature.js";

export interface WebhookDelivery {
  readonly subscriptionId: string;
  readonly status: number | null;
  readonly error: string | null;
}

const TIMEOUT_MS = 10_000;

/** Sends one event to every subscription that listens for it. Failed deliveries are reported, not thrown. */
export async function dispatch(
  subscriptions: readonly WebhookSubscription[],
  event: WebhookEvent,
  workspaceId: string,
  data: Record<string, unknown>,
  fetchImpl: typeof fetch = fetch,
): Promise<WebhookDelivery[]> {
  const body = JSON.stringify({ event, workspaceId, data });
  const targets = subscriptions.filter((s) => s.workspaceId === workspaceId && s.events.includes(event));
  return Promise.all(
    targets.map(async (subscription): Promise<WebhookDelivery> => {
      try {
        const response = await fetchImpl(subscription.url, {
          method: "POST",
          headers: { "content-type": "application/json", [SIGNATURE_HEADER]: signPayload(body, subscription.secret) },
          body,
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        return { subscriptionId: subscription.id, status: response.status, error: null };
      } catch (error) {
        return { subscriptionId: subscription.id, status: null, error: error instanceof Error ? error.message : String(error) };
      }
    }),
  );
}

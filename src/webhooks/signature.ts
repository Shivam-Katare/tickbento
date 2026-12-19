import { createHmac, timingSafeEqual } from "node:crypto";

/** Header carrying the HMAC-SHA256 of the raw request body, hex encoded. */
export const SIGNATURE_HEADER = "X-Tickbento-Signature";

export function signPayload(body: string, secret: string): string {
  return createHmac("sha256", secret).update(body).digest("hex");
}

/** What receivers should run: constant-time comparison of the expected and received signature. */
export function verifyPayload(body: string, signature: string, secret: string): boolean {
  const expected = Buffer.from(signPayload(body, secret), "hex");
  const given = Buffer.from(signature, "hex");
  return expected.length === given.length && timingSafeEqual(expected, given);
}

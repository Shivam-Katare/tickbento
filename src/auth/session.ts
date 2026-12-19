import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Session cookies. The web app is served from app.tickbento.app and the API from api.tickbento.app,
 * so the session cookie is shared across both subdomains.
 */

export const SESSION_COOKIE = "tb_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14;

export interface SessionCookieOptions {
  readonly domain: string;
  readonly secure: boolean;
}

export function newSessionId(): string {
  return randomBytes(24).toString("base64url");
}

/** Signs a session id so a tampered cookie is rejected without a database lookup. */
export function signSession(sessionId: string, secret: string): string {
  const signature = createHmac("sha256", secret).update(sessionId).digest("base64url");
  return `${sessionId}.${signature}`;
}

export function verifySession(cookieValue: string, secret: string): string | null {
  const [sessionId, signature] = cookieValue.split(".");
  if (!sessionId || !signature) {
    return null;
  }
  const expected = Buffer.from(signSession(sessionId, secret).split(".")[1] ?? "");
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given) ? sessionId : null;
}

/**
 * The Set-Cookie header for a new session. Since 0.9.2 the API lives on its own subdomain, so the
 * cookie is `SameSite=None` and the web app can send it with cross-site requests.
 */
export function sessionCookieHeader(signedValue: string, options: SessionCookieOptions): string {
  const parts = [
    `${SESSION_COOKIE}=${signedValue}`,
    `Domain=${options.domain}`,
    "Path=/",
    "HttpOnly",
    "SameSite=None",
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (options.secure) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

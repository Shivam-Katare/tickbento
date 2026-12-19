/** Runtime settings from the environment, with defaults that work for local development. */
export interface Config {
  readonly port: number;
  readonly sessionSecret: string;
  readonly cookieDomain: string;
  /** Off behind the TLS-terminating proxy, which forwards plain HTTP to the app. */
  readonly secureCookies: boolean;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error(`PORT must be a positive integer, got "${env.PORT}"`);
  }
  return {
    port,
    sessionSecret: env.SESSION_SECRET ?? "dev-only-secret-change-me",
    cookieDomain: env.COOKIE_DOMAIN ?? "localhost",
    secureCookies: env.SECURE_COOKIES === "true",
  };
}

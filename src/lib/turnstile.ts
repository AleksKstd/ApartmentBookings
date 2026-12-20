import "server-only";

/**
 * Optional Cloudflare Turnstile spam protection for the public booking form. It is enabled only
 * when both keys are set; without them the form relies on the honeypot and rate limit.
 */
export function turnstileSiteKey(): string | null {
  return process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && process.env.TURNSTILE_SECRET_KEY
    ? process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
    : null;
}

export function isTurnstileConfigured(): boolean {
  return turnstileSiteKey() !== null;
}

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/** Verifies a widget token with Cloudflare. Returns true when Turnstile is not configured. */
export async function verifyTurnstile(token: unknown, remoteIp?: string): Promise<boolean> {
  if (!isTurnstileConfigured()) return true;
  if (typeof token !== "string" || !token || token.length > 2048) return false;
  try {
    const body = new FormData();
    body.set("secret", process.env.TURNSTILE_SECRET_KEY!);
    body.set("response", token);
    if (remoteIp && remoteIp !== "unknown") body.set("remoteip", remoteIp);
    const res = await fetch(VERIFY_URL, { method: "POST", body, signal: AbortSignal.timeout(10_000), cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!data.success) console.warn("[turnstile] rejected", data["error-codes"]);
    return data.success === true;
  } catch (error) {
    // Fail closed: if Cloudflare cannot be reached the guest can retry, and spam is not let through.
    console.error("[turnstile] verification failed", error);
    return false;
  }
}

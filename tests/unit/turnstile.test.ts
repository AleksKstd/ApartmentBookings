import { afterEach, describe, expect, it, vi } from "vitest";
import { isTurnstileConfigured, verifyTurnstile } from "@/lib/turnstile";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Turnstile", () => {
  it("is a no-op when not configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    expect(isTurnstileConfigured()).toBe(false);
    expect(await verifyTurnstile(undefined)).toBe(true);
  });

  it("requires a token and Cloudflare's approval when configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site-key");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret-key");
    const fetchMock = vi.fn(async (_url: string, init: { body: FormData }) => {
      const ok = init.body.get("response") === "good-token" && init.body.get("secret") === "secret-key";
      return new Response(JSON.stringify({ success: ok }), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);
    expect(await verifyTurnstile("")).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await verifyTurnstile("bad-token")).toBe(false);
    expect(await verifyTurnstile("good-token", "203.0.113.7")).toBe(true);
  });

  it("fails closed when Cloudflare cannot be reached", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site-key");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret-key");
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("network"); }));
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(await verifyTurnstile("token")).toBe(false);
  });
});

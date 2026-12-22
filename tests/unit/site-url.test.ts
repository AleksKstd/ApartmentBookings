import { afterEach, describe, expect, it, vi } from "vitest";
import { indexingAllowed } from "@/lib/indexing";
import { siteUrl } from "@/lib/site-url";

afterEach(() => vi.unstubAllEnvs());
const env = (values: Record<string, string>) => {
  for (const key of ["NEXT_PUBLIC_SITE_URL", "SITE_URL", "VERCEL_ENV", "VERCEL_URL", "VERCEL_PROJECT_PRODUCTION_URL"]) vi.stubEnv(key, values[key] ?? "");
};

describe("the public address", () => {
  it("is the one the owner set", () => {
    env({ NEXT_PUBLIC_SITE_URL: "https://my-apartment.bg/", VERCEL_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" });
    expect(siteUrl()).toBe("https://my-apartment.bg");
  });

  it("may be given without https", () => {
    env({ NEXT_PUBLIC_SITE_URL: " www.my-apartment.bg/ ", VERCEL_ENV: "production" });
    expect(siteUrl()).toBe("https://www.my-apartment.bg");
    expect(indexingAllowed()).toBe(true);
  });

  it("is never a login-protected deployment address on the live site", () => {
    env({ VERCEL_ENV: "production", VERCEL_URL: "x-abc123.vercel.app", VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" });
    expect(siteUrl()).toBe("https://x.vercel.app");
  });

  it("does not switch search indexing on by itself", () => {
    env({ VERCEL_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "my-apartment.bg" });
    expect(indexingAllowed()).toBe(false);
  });
});

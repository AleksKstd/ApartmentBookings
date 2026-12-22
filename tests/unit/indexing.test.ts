import { describe, expect, it } from "vitest";
import { indexingAllowed } from "@/lib/indexing";

describe("search-engine indexing", () => {
  it("is allowed on a real production domain", () => {
    expect(indexingAllowed("https://www.my-apartment.bg", "production")).toBe(true);
    expect(indexingAllowed("https://my-apartment.bg", undefined)).toBe(true);
  });

  it("is blocked on test, preview and local addresses", () => {
    expect(indexingAllowed("https://apartment-bookings.vercel.app", "production")).toBe(false);
    expect(indexingAllowed("https://www.my-apartment.bg", "preview")).toBe(false);
    expect(indexingAllowed("http://localhost:3000", undefined)).toBe(false);
    expect(indexingAllowed("http://192.168.1.10:3000", undefined)).toBe(false);
    expect(indexingAllowed("not a url", undefined)).toBe(false);
  });
});

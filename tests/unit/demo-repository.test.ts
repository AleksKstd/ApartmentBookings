import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, expect, it, vi } from "vitest";
import { DEFAULT_SETTINGS } from "@/lib/data/defaults";

const dir = mkdtempSync(path.join(tmpdir(), "ab-demo-"));
process.env.DEMO_DATA_DIR = dir;
afterAll(() => rmSync(dir, { recursive: true, force: true }));

it("keeps a save made while another server bundle is writing", async () => {
  // Pages and route handlers each load their own copy of the module, as here.
  const page = new (await import("@/lib/data/demo-repository")).DemoRepository();
  vi.resetModules();
  const api = new (await import("@/lib/data/demo-repository")).DemoRepository();
  await page.getSettings();
  for (let fee = 1; fee <= 25; fee++) {
    await Promise.all([api.expireStaleHolds(), page.saveSettings("pricing", { ...DEFAULT_SETTINGS.pricing, cleaningFee: fee }), api.expireStaleHolds()]);
    expect((await api.getSettings()).pricing.cleaningFee).toBe(fee);
  }
});

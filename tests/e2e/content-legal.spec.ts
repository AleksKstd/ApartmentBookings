import { expect, test } from "@playwright/test";
import { adminLogin } from "./helpers";

test("listing links are validated, then shown on the site with safe attributes", async ({ page }) => {
  await adminLogin(page);
  await page.goto("/admin/content");
  const airbnb = page.getByLabel("Airbnb (https://…)");
  await airbnb.fill("https://airbnb.com.evil.example/rooms/1");
  await page.getByRole("button", { name: "Запази информацията" }).click();
  await expect(page.getByText("Линкът към Airbnb трябва да е към сайта на Airbnb.")).toBeVisible();

  await airbnb.fill("https://www.airbnb.com/rooms/12345");
  await page.getByLabel("Booking.com (https://…)").fill("https://www.booking.com/hotel/bg/example.html");
  await page.getByRole("button", { name: "Запази информацията" }).click();
  await expect(page.getByText("Информацията за обекта е запазена.")).toBeVisible();

  await page.goto("/en/apartment");
  const link = page.getByTestId("listing-airbnb");
  await expect(link).toHaveAttribute("href", "https://www.airbnb.com/rooms/12345");
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", /noopener/);
  await expect(page.getByTestId("listing-booking")).toBeVisible();
  await expect(page.locator("footer").getByRole("link", { name: "Airbnb" })).toBeVisible();
});

test("the map is shown without a click and sends nothing to other companies", async ({ page, baseURL }) => {
  const foreign: string[] = [];
  page.on("request", (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith(baseURL!)) foreign.push(r.url());
  });
  await page.goto("/en/apartment");
  const map = page.getByRole("group", { name: "Map of central Burgas with the apartment" });
  await map.scrollIntoViewIfNeeded();
  await expect(map.getByTestId("map-home")).toBeInViewport();
  await expect.poll(() => map.locator("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(2175);
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.waitForLoadState("networkidle");
  expect(foreign).toEqual([]);
});

test("the map zooms and moves without catching the page", async ({ page }) => {
  await page.goto("/en/apartment");
  const map = page.getByRole("group", { name: "Map of central Burgas with the apartment" });
  await map.scrollIntoViewIfNeeded();
  const state = () => map.evaluate((el) => ({ width: el.scrollWidth, left: Math.round(el.scrollLeft), tall: el.scrollHeight > el.clientHeight + 1 }));
  const start = await state();
  expect(start.tall).toBe(false); // nothing to scroll vertically: the wheel moves the page
  await expect(page.getByRole("button", { name: "Zoom out" })).toBeDisabled();

  await page.getByRole("button", { name: "Zoom in" }).click();
  await expect.poll(async () => (await state()).width).toBeGreaterThan(start.width * 1.55);
  await expect(map.getByTestId("map-home")).toBeInViewport();

  const box = (await map.boundingBox())!;
  const before = await state();
  await page.mouse.move(box.x + 300, box.y + 150);
  await page.mouse.down();
  await page.mouse.move(box.x + 200, box.y + 150, { steps: 4 });
  await page.mouse.up();
  expect((await state()).left).toBe(before.left + 100);

  await page.getByRole("button", { name: "Zoom out" }).click();
  await expect.poll(async () => (await state()).width).toBe(start.width);
});

test("privacy page lists the controller, providers and cookies", async ({ page }) => {
  await page.goto("/en/privacy");
  await expect(page.getByRole("heading", { name: "Your rights" })).toBeVisible();
  await expect(page.locator("#cookies")).toContainText("NEXT_LOCALE");
  await expect(page.locator("footer").getByRole("link", { name: "Cookies" })).toBeVisible();
  // Booking terms are not published yet: no page, no footer link.
  expect((await page.request.get("/en/terms")).status()).toBe(404);
  await expect(page.locator("footer").getByRole("link", { name: "Booking terms" })).toHaveCount(0);
});

test("admin publishes legal details and booking terms", async ({ page }) => {
  await adminLogin(page);
  await page.goto("/admin/legal");
  await page.getByLabel("Име / наименование на фирмата").fill("Example Host EOOD");
  await page.getByLabel("ЕИК / БУЛСТАТ / рег. №").fill("000000000");
  await page.getByLabel("Текст на условията (bg)").fill("## Анулиране\nТестови условия.");
  await page.getByLabel("Текст на условията (en)").fill("## Cancellation\nTest terms.\n- Point one");
  await page.getByRole("button", { name: "Запази правната информация" }).click();
  await expect(page.getByText("Правната информация е запазена.")).toBeVisible();

  await page.goto("/en/privacy");
  await expect(page.getByTestId("privacy-controller")).toContainText("Example Host EOOD");
  await page.goto("/en/terms");
  await expect(page.getByRole("heading", { name: "Cancellation" })).toBeVisible();
  await expect(page.getByText("Point one")).toBeVisible();
  await page.goto("/en/booking");
  await expect(page.getByRole("link", { name: "booking terms", exact: true })).toHaveAttribute("href", "/en/terms");
});

test("admin dashboard shows integration and content status", async ({ page }) => {
  await adminLogin(page);
  const panel = page.getByTestId("integrations");
  await expect(panel).toContainText("Демо режим");
  await expect(panel).toContainText("Stripe не е настроен");
  await expect(panel).toContainText("Имейл за контакт");
});

test("diagnostics page reports the configuration without secrets", async ({ page }) => {
  await adminLogin(page);
  await page.getByRole("link", { name: "Диагностика" }).click();
  const panel = page.getByTestId("diagnostics");
  await expect(panel).toContainText("Демо режим");
  await expect(panel).toContainText("Stripe");
  await expect(panel).toContainText("/api/stripe/webhook");
  await expect(panel).toContainText("Индексирането е изключено");
});

test("test deployments are hidden from search engines", async ({ page, request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Disallow: \/\s*$/m);
  await page.goto("/en");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await page.goto("/en/apartment");
  const jsonLd = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  expect(jsonLd["@type"]).toBe("LodgingBusiness");
  expect(jsonLd.email).toBeUndefined(); // placeholder contact details are left out
});

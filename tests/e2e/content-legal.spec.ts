import { expect, test } from "@playwright/test";
import { adminLogin, isoDayFromToday } from "./helpers";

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

  await page.goto("/en");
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
  await page.goto("/en/contact");
  const map = page.getByRole("group", { name: "Map of central Burgas with the apartment" });
  await map.scrollIntoViewIfNeeded();
  await expect(map.getByTestId("map-home")).toBeInViewport();
  await expect.poll(() => map.locator("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(2175);
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.waitForLoadState("networkidle");
  expect(foreign).toEqual([]);
});

test("the map zooms and moves without catching the page", async ({ page }) => {
  await page.goto("/en/contact");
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
  expect(Math.abs((await state()).left - before.left - 100)).toBeLessThanOrEqual(1); // positions are fractions, rounded here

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
  await page.goto(`/en/booking?checkIn=${isoDayFromToday(120)}&checkOut=${isoDayFromToday(123)}`);
  await page.getByRole("button", { name: "Continue" }).click();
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

test("test deployments are hidden from search engines but can still be previewed when shared", async ({ page, request }) => {
  // Blocking crawlers here would also stop link previews; the noindex tag does the hiding.
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/^Allow: \/$/m);
  expect(robots).not.toMatch(/^Disallow: \/\s*$/m);
  expect(robots).not.toContain("Sitemap");
  for (const path of ["/en", "/en/gallery", "/en/booking", "/en/contact"]) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]'), path).toHaveAttribute("content", /noindex/);
  }
  await page.goto("/en");
  const blocks = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((b) => JSON.parse(b));
  const rental = blocks.find((b) => b["@type"] === "VacationRental");
  expect(rental.containsPlace.occupancy.value).toBe(7);
  expect(rental.image.length).toBeGreaterThanOrEqual(8);
  expect(rental.email).toBeUndefined(); // placeholder contact details are left out
});

test("every page describes itself to search engines and shared links", async ({ page, request }) => {
  const titles = new Set<string>();
  for (const path of ["", "/gallery", "/booking?checkIn=2030-01-01", "/contact", "/privacy"]) {
    const bare = path.split("?")[0];
    for (const locale of ["bg", "en"]) {
      await page.goto(`/${locale}${path}`);
      const head = await page.evaluate(() => {
        const get = (selector: string, attribute: string) => document.querySelector(selector)?.getAttribute(attribute) ?? "";
        return {
          title: document.title,
          description: get('meta[name="description"]', "content"),
          canonical: get('link[rel="canonical"]', "href"),
          bg: get('link[hreflang="bg"]', "href"),
          fallback: get('link[hreflang="x-default"]', "href"),
          url: get('meta[property="og:url"]', "content"),
          image: get('meta[property="og:image"]', "content"),
          width: get('meta[property="og:image:width"]', "content"),
          text: document.head.textContent + document.title + get('meta[name="description"]', "content"),
        };
      });
      titles.add(head.title);
      expect(head.description.length, path).toBeGreaterThan(60);
      expect(head.description.length, path).toBeLessThanOrEqual(175);
      expect(new URL(head.canonical).pathname + new URL(head.canonical).search).toBe(`/${locale}${bare}`);
      expect(new URL(head.bg).pathname).toBe(`/bg${bare}`);
      expect(new URL(head.fallback).pathname).toBe(`/en${bare}`);
      expect(head.url).toBe(head.canonical);
      expect(head.image).toContain(`/${locale}/share.jpg?v=`);
      expect(head.width).toBe("1200");
      expect(head.title + head.description).not.toMatch(/[{}]/);
    }
  }
  expect(titles.size).toBe(10);

  const image = await request.get("/bg/share.jpg");
  expect(image.headers()["content-type"]).toBe("image/jpeg");
  expect((await image.body()).length).toBeLessThan(300_000); // WhatsApp drops heavier previews
  for (const file of ["/favicon.ico", "/apple-icon.png", "/manifest.webmanifest", "/icons/icon-512.png"]) expect((await request.get(file)).status(), file).toBe(200);
});

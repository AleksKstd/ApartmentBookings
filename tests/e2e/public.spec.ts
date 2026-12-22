import { expect, test } from "@playwright/test";
import { adminLogin } from "./helpers";

test("root redirects by Accept-Language, defaulting to Bulgarian", async ({ browser, baseURL }) => {
  for (const [locale, expected, lang] of [
    ["bg-BG", /\/bg$/, "bg-BG"],
    ["en-US", /\/en$/, "en-GB"],
    ["de-DE", /\/bg$/, "bg-BG"],
  ] as const) {
    const ctx = await browser.newContext({ locale, baseURL });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(page).toHaveURL(expected);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await ctx.close();
  }
});

test("homepage shows the carousel, facts and one set of photos", async ({ page }) => {
  await page.goto("/bg");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("В сърцето на Бургас");
  const carousel = page.locator('[aria-roledescription="carousel"]');
  await expect(carousel).toBeVisible();
  await expect(carousel.locator('[aria-roledescription="slide"]')).toHaveCount(4);

  // Manual navigation moves to the next slide
  await page.getByRole("button", { name: "Пауза" }).click();
  await page.getByRole("button", { name: "Следваща снимка" }).click();
  await expect(carousel.locator('[aria-roledescription="slide"][aria-hidden="false"]')).toHaveAttribute("aria-label", "Снимка 2 от 4");

  // The photo keeps its 4:3 shape instead of being cut to a strip.
  const box = await carousel.locator('[aria-roledescription="slide"][aria-hidden="false"]').boundingBox();
  expect(box!.width / box!.height).toBeCloseTo(4 / 3, 1);

  await expect(page.getByText("Спални", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Отвори снимка/ })).toHaveCount(0); // the photos are only in the carousel
  await expect(page.locator("header").getByRole("link", { name: "Резервирай" })).toHaveAttribute("href", "/bg/booking");
});

test("language switch keeps the current page", async ({ page }) => {
  await page.goto("/bg/contact");
  await page.getByRole("link", { name: /English/ }).click();
  await expect(page).toHaveURL(/\/en\/contact$/);
  await expect(page.getByRole("heading", { name: "Contact", level: 1 })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
  await page.getByRole("link", { name: /Български/ }).click();
  await expect(page).toHaveURL(/\/bg\/contact$/);
});

test("gallery lightbox opens, navigates and closes with Escape", async ({ page }) => {
  await page.goto("/en/gallery");
  await page.getByRole("button", { name: "Open photo 1", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Photo viewer" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(/Photo 1 of \d+/)).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByText(/Photo 2 of \d+/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("unknown pages return 404", async ({ page }) => {
  const res = await page.goto("/en/does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "No such number on this street" })).toBeVisible();
  await expect(page).toHaveTitle(/Page not found/);
});

test("security headers are present", async ({ request }) => {
  const res = await request.get("/bg");
  expect(res.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(res.headers()["x-content-type-options"]).toBe("nosniff");
  expect(res.headers()["x-powered-by"]).toBeUndefined();
});

test("nearby signs: eight on the post, the rest with a button; ranked sights, then food, shops and transport", async ({ page }) => {
  await page.goto("/en");
  const post = page.getByTestId("signpost");
  const names = await post.locator("h3").allTextContents(); // all are in the page, for search engines too
  expect(names.slice(0, 4)).toEqual(["Sea Garden", "Archaeological Museum", "St Anastasia Island", "Ethnographic Museum"]);
  expect(names.filter((n) => /museum/i.test(n)).length).toBeGreaterThanOrEqual(8);
  expect(names.indexOf("Mall Galleria")).toBeGreaterThan(names.indexOf("Museum of Salt"));

  const signs = post.getByRole("listitem");
  await expect(signs).toHaveCount(8);
  await expect(signs.first()).toContainText("10 min walk");
  await post.getByRole("button", { name: `Show all ${names.length} places` }).click();
  await expect(signs).toHaveCount(names.length);
  const last = post.getByRole("heading", { name: "Burgas Airport" });
  await last.scrollIntoViewIfNeeded();
  await expect(post.locator(".sign").last()).toHaveAttribute("data-state", "in");
  await expect(post.locator(".sign").last()).toHaveCSS("opacity", "1");

  await post.getByRole("button", { name: "Show fewer" }).click();
  await expect(signs).toHaveCount(8);
  await expect(signs.first()).toBeInViewport();
});

test("amenities: nine on the cloth, the rest open in place", async ({ page }) => {
  await page.goto("/en");
  const cloth = page.locator(".blue-cloth");
  await expect(cloth.getByRole("listitem")).toHaveCount(9);
  await cloth.getByRole("button", { name: "Show all 11 amenities" }).click();
  await expect(cloth.getByRole("listitem")).toHaveCount(11);
  await expect(cloth.getByText("Baby cot on request")).toBeVisible();
  await expect(page).toHaveURL(/\/en$/);
  await cloth.getByRole("button", { name: "Show fewer" }).click();
  await expect(cloth.getByRole("listitem")).toHaveCount(9);
});

test("the home page gives the hours, the rules and the other listings, and replaces the apartment page", async ({ page, request }) => {
  await page.goto("/en/apartment");
  await expect(page).toHaveURL(/\/en$/);
  const headings = await page.locator("main h2").allTextContents();
  const order = ["Amenities", "Check-in and check-out", "House rules", "Also listed on"].map((h) => headings.indexOf(h));
  expect(order[0]).toBeGreaterThan(-1);
  expect(order).toEqual([...order].sort((a, b) => a - b));
  expect(order[3]).toBe(headings.length - 1);
  await expect(page.locator("main")).toContainText("after 14:00");
  await expect(page.locator("main")).toContainText("by 12:00");
  await expect(page.locator('a[href*="/apartment"]')).toHaveCount(0);
  expect((await request.get("/bg/apartment", { maxRedirects: 0 })).status()).toBe(308);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/apartment");
});

test("the street sign and house number come from the address", async ({ page }) => {
  for (const path of ["/en", "/en/contact"]) {
    await page.goto(path);
    await expect(page.locator("main .door-signs")).toContainText("Lermontov Street");
    await expect(page.locator("main .door-number")).toHaveText("29");
    await expect(page.locator("main").getByTestId("map-home")).toBeAttached();
  }
});

test("saving the homepage in admin keeps every sign", async ({ page }) => {
  await page.goto("/en");
  const signs = page.getByTestId("signpost").locator("[data-sign]");
  const before = await signs.count();
  expect(before).toBeGreaterThan(30);
  await adminLogin(page);
  await page.goto("/admin/content");
  await page.getByRole("button", { name: "Запази началната страница" }).click();
  await expect(page.getByText("Началната страница е запазена.")).toBeVisible();
  await page.goto("/en");
  await expect(signs).toHaveCount(before);
});

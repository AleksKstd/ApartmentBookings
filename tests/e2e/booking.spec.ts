import { expect, test } from "@playwright/test";
import { adminLogin, isoDayFromToday, pickDay, revealDay } from "./helpers";

const checkIn = isoDayFromToday(40);
const checkOut = isoDayFromToday(44);

test.describe.serial("guest booking → admin confirmation", () => {
  let reference = "";

  test("guest requests a booking", async ({ page }) => {
    await page.goto("/en/booking");
    await pickDay(page, checkIn, /Next month/);
    await pickDay(page, checkOut, /Next month/);
    await expect(page.getByTestId("quote-total")).toBeVisible();

    // The owner's flat price: four nights at EUR 45, whatever the number of guests and with no fees.
    await page.getByRole("radio", { name: "7 guests" }).check();
    await expect(page.getByTestId("quote-total")).toHaveText(/€180(\.00)?$/);
    await expect(page.getByText(/Extra guests|Cleaning fee/)).toHaveCount(0);

    // Step 2, and back: the browser's Back button returns to the dates without losing them.
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("heading", { name: "Your details" })).toBeFocused();
    await page.goBack();
    await expect(page.getByRole("group", { name: "Availability calendar" })).toBeVisible();
    await expect(page.getByTestId("quote-total")).toHaveText(/€180(\.00)?$/);
    await page.getByRole("button", { name: "Continue" }).click();

    // Server-side validation messages
    await page.getByRole("button", { name: "Send booking request" }).click();
    await expect(page.getByText("Please enter your full name.")).toBeVisible();

    await page.getByLabel("Full name").fill("Jane Traveller");
    await page.getByLabel("Email").fill("jane@example.com");
    await page.getByLabel("Phone").fill("+44 20 7946 0000");
    await page.getByLabel("Message to the host (optional)").fill("Arriving around 18:00");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Send booking request" }).click();

    await page.waitForURL(/\/en\/booking\/confirmation\/AB-/);
    await expect(page.getByTestId("confirmation-title")).toHaveText("Your request has been sent!");
    reference = (await page.getByTestId("booking-reference").textContent()) ?? "";
    expect(reference).toMatch(/^AB-[A-Z0-9]{6}$/);
  });

  test("the booked dates are no longer available", async ({ page, request }) => {
    const res = await request.post("/api/quote", { data: { checkIn, checkOut, guests: 2, locale: "en" } });
    expect(res.status()).toBe(422);
    expect((await res.json()).error).toBe("unavailable");

    await page.goto("/en/booking");
    await pickDay(page, isoDayFromToday(39), /Next month/);
    // The blocked night may be in the next month when the check-in is near a month's end.
    const blockedNight = await revealDay(page, isoDayFromToday(41), /Next month/);
    await expect(blockedNight).toBeDisabled();
  });

  test("the confirmation page requires the secret token", async ({ page }) => {
    await page.goto(`/en/booking/confirmation/${reference}?t=wrong`);
    await expect(page.getByRole("heading", { name: "Booking not found." })).toBeVisible();
  });

  test("admin confirms the request and the guest is emailed", async ({ page }) => {
    await adminLogin(page);
    await expect(page.getByText("Чакащи потвърждение")).toBeVisible();
    await page.goto("/admin/bookings?status=pending");
    await page.getByRole("link", { name: reference }).click();
    await expect(page.getByText("Jane Traveller")).toBeVisible();
    await expect(page.getByText("Arriving around 18:00")).toBeVisible();
    await page.getByRole("button", { name: "Потвърди" }).click();
    await expect(page.locator(".badge", { hasText: "Потвърдена" })).toBeVisible();

    await page.goto("/admin/emails");
    await expect(page.locator("summary", { hasText: `Your booking is confirmed — ${reference}` })).toBeVisible();
    await expect(page.locator("summary", { hasText: `We received your booking request — ${reference}` })).toBeVisible();
  });

  test("admin corrects the guest's contact details", async ({ page }) => {
    await adminLogin(page);
    await page.goto("/admin/bookings");
    await page.getByRole("link", { name: reference }).click();
    await page.getByText("Редактирай данните на госта").click();
    await page.getByLabel("Телефон", { exact: true }).fill("+44 20 7946 0000");
    await page.getByRole("button", { name: "Запази" }).first().click();
    await expect(page.getByText("Данните на госта са запазени.")).toBeVisible();
    await page.reload();
    await expect(page.getByRole("link", { name: "+44 20 7946 0000" })).toBeVisible();
  });

  test("admin cancels and anonymises the booking", async ({ page }) => {
    page.on("dialog", (dialog) => dialog.accept());
    await adminLogin(page);
    await page.goto("/admin/bookings");
    await page.getByRole("link", { name: reference }).click();
    // Upcoming, active bookings cannot be anonymised.
    await expect(page.getByRole("button", { name: "Анонимизирай" })).toHaveCount(0);
    await page.getByLabel("Уведоми госта по имейл").uncheck();
    await page.getByRole("button", { name: "Откажи резервацията" }).click();
    await expect(page.locator(".badge", { hasText: "Отказана" })).toBeVisible();
    await page.reload();
    await page.getByRole("button", { name: "Анонимизирай" }).click();
    // The panel disappears once the data is gone.
    await expect(page.getByTestId("anonymized")).toBeVisible();
    await page.reload();
    await expect(page.getByTestId("anonymized")).toBeVisible();
    await expect(page.getByText("Jane Traveller")).toHaveCount(0);
    await expect(page.getByText(reference).first()).toBeVisible();

    await page.goto("/admin/emails");
    await expect(page.getByTestId("email-retention")).toContainText("100 дни");
    await expect(page.locator("summary", { hasText: reference })).toHaveCount(0);
  });
});

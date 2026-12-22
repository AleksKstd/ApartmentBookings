import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const dir = mkdtempSync(path.join(tmpdir(), "ab-retention-"));
process.env.DEMO_DATA_DIR = dir;

const { getRepository } = await import("@/lib/data");
const { addDays, todayAtProperty } = await import("@/lib/dates");
const { anonymizeBooking, canAnonymize, emailRetentionCutoff, isAnonymized, ANONYMIZED_NAME } = await import("@/lib/retention");
const { sendGuestEmail } = await import("@/lib/email");

afterAll(() => rmSync(dir, { recursive: true, force: true }));

const today = todayAtProperty();
let counter = 0;

async function makeBooking(checkIn: string, checkOut: string, status: "confirmed" | "cancelled" = "confirmed") {
  const reference = `AB-RT${String(++counter).padStart(4, "0")}`;
  return getRepository().createBooking({
    reference,
    accessToken: `token-${counter}`,
    checkIn,
    checkOut,
    guests: 2,
    guestName: "Мария Иванова",
    guestEmail: `maria${counter}@example.com`,
    guestPhone: "+359 88 111 2222",
    guestNote: "Пристигаме късно",
    locale: "bg",
    nights: 2,
    totalAmount: 24000,
    currency: "EUR",
    priceBreakdown: { nights: 2, lines: [], subtotal: 24000, total: 24000, currency: "EUR" } as never,
    status,
    paymentStatus: "paid",
    stripeSessionId: "cs_test_x",
    stripePaymentIntent: `pi_test_${counter}`,
    holdExpiresAt: null,
    adminNote: null,
    confirmedAt: new Date().toISOString(),
    cancelledAt: null,
  });
}

describe("data retention", () => {
  it("only allows anonymising finished or cancelled bookings", async () => {
    const past = await makeBooking(addDays(today, -10), addDays(today, -8));
    const upcoming = await makeBooking(addDays(today, 30), addDays(today, 32));
    const cancelledUpcoming = await makeBooking(addDays(today, 40), addDays(today, 42), "cancelled");
    expect(canAnonymize(past, today)).toBe(true);
    expect(canAnonymize(upcoming, today)).toBe(false);
    expect(canAnonymize(cancelledUpcoming, today)).toBe(true);
  });

  it("removes personal data and the guest's emails but keeps accounting data", async () => {
    const repo = getRepository();
    const booking = await makeBooking(addDays(today, -20), addDays(today, -18));
    const other = await makeBooking(addDays(today, -30), addDays(today, -28));
    await sendGuestEmail("confirmed", booking);
    await sendGuestEmail("confirmed", other);

    const { booking: result, deletedEmails } = await anonymizeBooking(repo, booking);
    expect(deletedEmails).toBe(1);
    expect(result.guestName).toBe(ANONYMIZED_NAME);
    expect(result.guestEmail).toBe("");
    expect(result.guestPhone).toBe("—");
    expect(result.guestNote).toBeNull();
    expect(result.accessToken).not.toBe(booking.accessToken);
    expect(result.reference).toBe(booking.reference);
    expect(result.totalAmount).toBe(24000);
    expect(result.stripePaymentIntent).toBe(booking.stripePaymentIntent);
    expect(isAnonymized(result)).toBe(true);
    expect(canAnonymize(result, today)).toBe(false);

    const remaining = await repo.listEmails(100);
    expect(remaining.some((e) => e.to === booking.guestEmail || e.subject.includes(booking.reference))).toBe(false);
    expect(remaining.some((e) => e.to === other.guestEmail)).toBe(true);

    // No email can be sent to an anonymised booking.
    expect(await sendGuestEmail("cancelled", result)).toBe(false);
    expect((await repo.listEmails(100)).length).toBe(remaining.length);
  });

  it("deletes only emails older than the retention period", async () => {
    const repo = getRepository();
    const now = new Date();
    expect(emailRetentionCutoff(now).getTime()).toBe(now.getTime() - 100 * 86_400_000);
    const total = (await repo.listEmails(500)).length;
    expect(total).toBeGreaterThan(0);
    expect(await repo.countEmailsBefore(emailRetentionCutoff())).toBe(0);
    expect(await repo.purgeEmailsBefore(emailRetentionCutoff())).toBe(0);
    // Pretend 101 days have passed: everything logged now is past the retention period.
    const later = new Date(now.getTime() + 101 * 86_400_000);
    expect(await repo.countEmailsBefore(emailRetentionCutoff(later))).toBe(total);
    expect(await repo.purgeEmailsBefore(emailRetentionCutoff(later))).toBe(total);
    expect(await repo.listEmails(500)).toHaveLength(0);
  });
});

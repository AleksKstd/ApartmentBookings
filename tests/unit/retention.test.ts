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
  it("only allows anonymising finished or settled cancelled bookings", async () => {
    const past = await makeBooking(addDays(today, -10), addDays(today, -8));
    const upcoming = await makeBooking(addDays(today, 30), addDays(today, 32));
    expect(canAnonymize(past, today)).toBe(true);
    expect(canAnonymize(upcoming, today)).toBe(false);

    const base = await makeBooking(addDays(today, 40), addDays(today, 42), "cancelled");
    const now = new Date();
    const daysAgo = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString();
    // Paid but cancelled: a refund is owed, so the guest must stay reachable.
    expect(canAnonymize({ ...base, paymentStatus: "paid", cancelledAt: daysAgo(10) }, today, now)).toBe(false);
    // Online booking cancelled recently: a late Stripe webhook may still arrive.
    expect(canAnonymize({ ...base, paymentStatus: "unpaid", cancelledAt: daysAgo(1) }, today, now)).toBe(false);
    expect(canAnonymize({ ...base, paymentStatus: "unpaid", cancelledAt: daysAgo(5) }, today, now)).toBe(true);
    expect(canAnonymize({ ...base, paymentStatus: "refunded", cancelledAt: daysAgo(5) }, today, now)).toBe(true);
    // Request without online payment: no waiting period.
    expect(canAnonymize({ ...base, paymentStatus: "unpaid", stripeSessionId: null, cancelledAt: daysAgo(0) }, today, now)).toBe(true);
  });

  it("removes personal data and the guest's emails but keeps accounting data", async () => {
    const repo = getRepository();
    const booking = await makeBooking(addDays(today, -20), addDays(today, -18));
    await repo.updateBooking(booking.id, { adminNote: "Отказ: Мария се обади от 0888 000 000" });
    const other = await makeBooking(addDays(today, -30), addDays(today, -28));
    // The same guest's other booking keeps its emails.
    const sameGuest = await repo.updateBooking((await makeBooking(addDays(today, 60), addDays(today, 62))).id, { guestEmail: booking.guestEmail });
    await sendGuestEmail("confirmed", booking);
    await sendGuestEmail("confirmed", other);
    await sendGuestEmail("confirmed", sameGuest);

    const { booking: result, deletedEmails } = await anonymizeBooking(repo, (await repo.getBooking(booking.id))!);
    expect(deletedEmails).toBe(1);
    expect(result.guestName).toBe(ANONYMIZED_NAME);
    expect(result.guestEmail).toBe("");
    expect(result.guestPhone).toBe("—");
    expect(result.guestNote).toBeNull();
    expect(result.adminNote).not.toContain("0888");
    expect(result.accessToken).not.toBe(booking.accessToken);
    expect(result.reference).toBe(booking.reference);
    expect(result.totalAmount).toBe(24000);
    expect(result.stripePaymentIntent).toBe(booking.stripePaymentIntent);
    expect(isAnonymized(result)).toBe(true);
    expect(canAnonymize(result, today)).toBe(false);

    const remaining = await repo.listEmails(100);
    expect(remaining.some((e) => e.subject.includes(booking.reference))).toBe(false);
    expect(remaining.some((e) => e.subject.includes(sameGuest.reference))).toBe(true);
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

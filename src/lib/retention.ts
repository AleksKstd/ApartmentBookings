import { generateAccessToken } from "@/lib/booking-service";
import type { Repository } from "@/lib/data/repository";
import { todayAtProperty } from "@/lib/dates";
import type { Booking } from "@/lib/types";

/** Copies of sent emails are kept this long (stated in the privacy policy), then deleted manually from the admin panel. */
export const EMAIL_RETENTION_DAYS = 100;

export const ANONYMIZED_NAME = "Анонимизиран гост";

export function emailRetentionCutoff(now: Date = new Date()): Date {
  return new Date(now.getTime() - EMAIL_RETENTION_DAYS * 24 * 60 * 60 * 1000);
}

export function isAnonymized(booking: Pick<Booking, "guestEmail">): boolean {
  return booking.guestEmail === "";
}

/** A late Stripe webhook can still arrive for a recently cancelled online booking (Stripe retries for 3 days). */
const STRIPE_SETTLE_DAYS = 4;

/**
 * Only finished (checked-out) or cancelled bookings can be anonymised, never an upcoming stay.
 * Cancelled bookings must also be settled: not paid without a refund, and for online payments
 * cancelled long enough ago that no late payment can still arrive.
 */
export function canAnonymize(booking: Booking, today: string = todayAtProperty(), now: Date = new Date()): boolean {
  if (isAnonymized(booking)) return false;
  if (booking.checkOut <= today) return booking.status !== "cancelled" || booking.paymentStatus !== "paid";
  if (booking.status !== "cancelled") return false;
  if (booking.paymentStatus === "paid") return false; // refund still owed: the guest must stay reachable
  if (booking.stripeSessionId) {
    const cancelled = booking.cancelledAt ? new Date(booking.cancelledAt).getTime() : now.getTime();
    if (now.getTime() - cancelled < STRIPE_SETTLE_DAYS * 86_400_000) return false;
  }
  return true;
}

/**
 * Removes the guest's personal data from a booking while keeping what accounting needs
 * (dates, amounts, reference, payment IDs). Also deletes the logged emails for that booking/guest.
 */
export async function anonymizeBooking(repo: Repository, booking: Booking, now: Date = new Date()) {
  const deletedEmails = await repo.deleteEmailsForBooking(booking.reference);
  const day = todayAtProperty(now);
  const updated = await repo.updateBooking(booking.id, {
    guestName: ANONYMIZED_NAME,
    guestEmail: "",
    guestPhone: "—",
    guestNote: null,
    // The guest's private link stops working.
    accessToken: generateAccessToken(),
    // Free-text notes may name the guest, so they are replaced, not kept.
    adminNote: `Личните данни на госта са анонимизирани на ${day}.`,
  });
  return { booking: updated, deletedEmails };
}

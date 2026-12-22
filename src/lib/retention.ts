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

/** Only bookings that are over (checked out) or cancelled can be anonymised — never an upcoming stay. */
export function canAnonymize(booking: Booking, today: string = todayAtProperty()): boolean {
  if (isAnonymized(booking)) return false;
  return booking.status === "cancelled" || booking.checkOut <= today;
}

/**
 * Removes the guest's personal data from a booking while keeping what accounting needs
 * (dates, amounts, reference, payment IDs). Also deletes the logged emails for that booking/guest.
 */
export async function anonymizeBooking(repo: Repository, booking: Booking, now: Date = new Date()) {
  const deletedEmails = await repo.deleteEmailsForBooking(booking.reference, booking.guestEmail);
  const day = todayAtProperty(now);
  const updated = await repo.updateBooking(booking.id, {
    guestName: ANONYMIZED_NAME,
    guestEmail: "",
    guestPhone: "—",
    guestNote: null,
    // The guest's private link stops working.
    accessToken: generateAccessToken(),
    adminNote: [booking.adminNote, `Личните данни на госта са анонимизирани на ${day}.`].filter(Boolean).join("\n"),
  });
  return { booking: updated, deletedEmails };
}

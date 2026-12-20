-- Adds the 'legal' settings document (privacy policy, terms, data controller details) edited in
-- Admin → Правна информация, and an index for looking bookings up by Stripe payment intent.
-- Additive and idempotent: no existing rows are changed or removed.

alter table site_settings drop constraint if exists site_settings_key_check;
alter table site_settings add constraint site_settings_key_check
  check (key in ('property', 'homepage', 'pricing', 'legal'));

create index if not exists bookings_payment_intent_idx
  on bookings (stripe_payment_intent)
  where stripe_payment_intent is not null;

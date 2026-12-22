-- The owner's price: EUR 45 a night for the whole apartment, any day and any number of guests, with no
-- cleaning fee, extra-guest charge or long-stay discount. Minimum stay and booking window are kept.
-- Runs once; later price changes are made in the admin area.

update site_settings
set value = value || '{"baseNightly":4500,"weekendNightly":null,"cleaningFee":0,"extraGuestNightly":0,"weeklyDiscountPercent":0,"monthlyDiscountPercent":0}'::jsonb
  || jsonb_build_object('includedGuests', value -> 'maxGuests')
where key = 'pricing';

# Setup steps: what you do, and what you send back

This is the short version of [`LAUNCH_GUIDE.md`](LAUNCH_GUIDE.md). Follow the steps in order. Each step
points to the guide section with the details and screenshots-level instructions.

> **The one rule:** secret keys go **only** into Vercel → Project → Settings → Environment Variables.
> Never paste them into a chat, an email, GitHub or a file. Everything in the "send back" lists below
> is safe to share.

Everything stays in **test mode** until the final step. No real money is charged before then.

---

## Step 0: Prepare your own values (10 min)

You need a few random values. A password manager's generator (48 characters, letters and digits) works
for all of them, so you don't need a terminal.

| Variable | What to put |
|---|---|
| `ADMIN_USERNAME` | Any login name, e.g. `owner` |
| `ADMIN_SESSION_SECRET` | 48 random characters |
| `CRON_SECRET` | 48 random letters/digits |
| `ICAL_EXPORT_TOKEN` | 32 random letters/digits (it goes into a URL, so no symbols) |
| `ADMIN_PASSWORD_HASH` | See below |

**`ADMIN_PASSWORD_HASH`.** Choose a long admin password (12+ characters). On any computer with
[Node.js](https://nodejs.org) 20.9+, run this command. Put your password between the quotes at the end:

```bash
node -e "const c=require('crypto');const p=process.argv[1];if(!p||p.length<12)throw 'min 12 chars';const s=c.randomBytes(16);console.log('scrypt:'+s.toString('base64url')+':'+c.scryptSync(p,s,64).toString('base64url'))" "YOUR-PASSWORD-HERE"
```

Copy the printed `scrypt:…:…` line. It is the value of `ADMIN_PASSWORD_HASH`. Remember the password
itself, because it is not stored anywhere. With the repository checked out,
`npm run hash-password -- "YOUR-PASSWORD-HERE"` does the same.

## Step 1: Branch (1 min)

Deploy the `main` branch. On GitHub, open **Settings → General → Default branch**, switch it to `main`
and confirm. This makes `main` the branch that GitHub, Vercel and the Supabase integration offer first.

## Step 2: Supabase (15 min)

1. Create a Supabase project in the **Frankfurt (EU)** region. The easiest way is from Vercel:
   Project → **Storage** → Supabase ([3.4](LAUNCH_GUIDE.md#34-createconnect-supabase-through-vercel-recommended)).
   You can also do it at supabase.com ([1.2](LAUNCH_GUIDE.md#12-supabase)).
2. Apply the three migrations, in order, in Supabase → **SQL Editor**
   ([4.2](LAUNCH_GUIDE.md#42-apply-the-migrations)):
   1. `supabase/migrations/20261020000000_initial_schema.sql`
   2. `supabase/migrations/20261020000100_starter_content.sql`
   3. `supabase/migrations/20261220000000_legal_settings.sql`
3. Keep these two values for Vercel: the **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`) and the
   **service_role / secret key** (`SUPABASE_SERVICE_ROLE_KEY`). If you connected Supabase through
   Vercel, both are already set.

## Step 3: Vercel (15 min)

1. Import `AleksKstd/ApartmentBookings` into Vercel ([3.2](LAUNCH_GUIDE.md#32-import-the-project-in-vercel)).
   Region and cron are already configured in `vercel.json`.
2. Set the Node.js version to **22.x**.
3. Add the environment variables for **Production**:
   - from Step 0: `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET`, `CRON_SECRET`,
     `ICAL_EXPORT_TOKEN`
   - from Step 2: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
4. Deploy. Copy the address Vercel gives you (e.g. `https://something.vercel.app`).
5. Add `NEXT_PUBLIC_SITE_URL` = that exact address, with no slash at the end. **Redeploy**.
6. Open `https://<address>/admin/login`, sign in, and open **Диагностика**. Supabase and the site
   should show green. Search engines stay off for a `vercel.app` address, which is intended.

## Step 4: Resend (email) (20 min plus DNS waiting time)

1. Create a Resend account. Add **your domain** and create the DNS records **exactly as Resend shows
   them**, at the company where your domain is registered
   ([5.3](LAUNCH_GUIDE.md#53-resend-email)). Wait until Resend shows the domain as *Verified*.
2. Create an API key with *Sending access*.
3. In Vercel add `RESEND_API_KEY`, `EMAIL_FROM` (e.g. `Your Apartment <bookings@your-domain.com>`)
   and optionally `ADMIN_NOTIFICATION_EMAIL`. Redeploy.
4. Go to Admin → **Диагностика** → **Изпрати тестов имейл до мен**. Check the inbox and the spam folder.

## Step 5: Stripe in TEST mode (20 min)

1. In the Stripe dashboard, switch on **Test mode** and copy the **test** secret key (`sk_test_…`).
2. Under **Developers → Webhooks**, add an endpoint ([5.2](LAUNCH_GUIDE.md#52-stripe-test-mode)):
   - URL: `https://<your address>/api/stripe/webhook` (Admin → Диагностика shows the exact URL)
   - Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
     `checkout.session.async_payment_failed`, `checkout.session.expired`, `charge.refunded`
3. Copy the endpoint's **signing secret** (`whsec_…`).
4. In Vercel add `STRIPE_SECRET_KEY` (test key) and `STRIPE_WEBHOOK_SECRET`. Redeploy.
5. In Admin → **Диагностика**, "Stripe режим" should say **ТЕСТОВ** and "Stripe webhook" should be green.

## Step 6: Airbnb and Booking.com (15 min)

1. **Import their calendars into the site.** In Airbnb (Calendar → Availability → *Connect calendars*
   → *Export calendar*) and in the Booking.com extranet (Rates & Availability → *Sync calendars* →
   *Export*), copy each **iCal export link**. Add each one in Admin → **Синхронизация** and press
   **Синхронизирай**. Booked dates should appear in Admin → Календар.
2. **Export the site's calendar to them.** Copy the export address shown in Admin → **Синхронизация**,
   and paste it into Airbnb (*Import calendar*) and Booking.com (*Import calendar*).
3. **Show the listing links on the site** (optional). Paste the public listing addresses in Admin →
   **Съдържание** → "Обявата в други платформи".

Sync is not instant. The site imports once a day (and whenever you press the button), and Airbnb
and Booking.com refresh imported calendars on their own schedule, often every few hours. Details are
in [5.1](LAUNCH_GUIDE.md#51-airbnb-and-bookingcom).

## Step 7: Content and legal information (30 min)

1. Admin → **Съдържание**: real address, contact email and phone, texts.
2. Admin → **Снимки**: replace the sample photos.
3. Admin → **Цени**: prices, cleaning fee, minimum stay.
4. Admin → **Правна информация**: your name or company, address, company/VAT number, privacy email.
   Review the privacy policy text and write your booking/cancellation terms. These details must come
   from you or your accountant or lawyer. They are never filled in automatically.

## Step 8: Test it (30 min)

Use the checklist in [Phase 6](LAUNCH_GUIDE.md#phase-6--testing-checklist). In short:

- Book with test card `4242 4242 4242 4242` (any future date, any CVC). The booking turns *Confirmed*
  and both emails arrive.
- Use the decline card `4000 0000 0000 0002`. You see an error message and no booking is made.
- Cancel with refund in the admin panel. Stripe shows the refund.
- Check that a date booked on Airbnb or Booking.com is blocked on the site after you press **Синхронизирай**.

---

## What to send back

Send me this, with **no secret keys**:

1. **The site address** (`https://….vercel.app`, and your own domain if you plan to use one).
2. **The text or a screenshot of Admin → Диагностика.** It shows only statuses, never keys.
3. **Resend:** the domain you verified and the `EMAIL_FROM` address, and whether the test email
   arrived.
4. **Stripe:** whether Диагностика shows *ТЕСТОВ* and a green webhook, and the result of the
   4242 test booking.
5. **Airbnb / Booking.com:** the public listing URLs, and whether the import and export are set up.
   Send the iCal links only if you want me to check them. They act like passwords for your
   calendar, so entering them in the admin panel yourself is better.
6. **Anything that showed red or an error**, with the exact message.

**Never send:** `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`,
`RESEND_API_KEY`, `ADMIN_PASSWORD_HASH`, your admin password, `ADMIN_SESSION_SECRET`, `CRON_SECRET`,
`ICAL_EXPORT_TOKEN`, `TURNSTILE_SECRET_KEY`. If one is ever exposed, create a new one at the provider
and replace it in Vercel.

## Final step: going live (only when you decide)

When the testing in Step 8 is fine, follow [Phase 7](LAUNCH_GUIDE.md#phase-7--production-launch):

- connect your domain
- set `NEXT_PUBLIC_SITE_URL` to it (search engines then switch on automatically)
- create the **live** Stripe webhook
- replace the two Stripe values with the live ones
- redeploy

Live payments are switched on only by you, in this step.

## After launch: data retention (manual)

- Admin → **Имейли** → **Изтрий имейлите, по-стари от 100 дни**. The dashboard reminds you when it is due.
- On a finished or cancelled booking, use **Анонимизирай** when you no longer need the guest's
  contact details. Dates and amounts stay for accounting.
- Nothing is deleted automatically.

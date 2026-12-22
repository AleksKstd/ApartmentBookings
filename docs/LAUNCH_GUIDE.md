# Launch guide — from test deployment to public launch

This guide takes ApartmentBookings from the repository to a working **Vercel test deployment**
(Phases 1–6) and then to a **public production launch** (Phase 7).

**Short version:** [`SETUP_STEPS.md`](SETUP_STEPS.md) lists the steps in order and what to send back
after setup. Use this guide for the details of each step.

**Ground rules**

- The test deployment uses **test mode everywhere**: Stripe test keys, Resend's test sender or a
  verified domain, and a separate Supabase project from the one you will use in production (or
  the same project, if you accept that test bookings will need deleting before launch).
- Never paste a secret key into a chat, an email, a GitHub issue or a file in the repository.
  Secrets go only into Vercel → Settings → Environment Variables (and `.env.local` on your own
  computer, which Git ignores).
- External dashboards change their wording from time to time. If a button is named slightly
  differently from what is written here, look for the closest equivalent.

---

## Overview: what you need

| Service | Needed for the test deployment? | What it does |
|---|---|---|
| GitHub | Yes (already set up) | Holds the code; Vercel deploys from it |
| Vercel | **Yes** | Hosting, cron job |
| Supabase | **Yes** | Database and photo storage |
| Stripe | Optional (recommended, in test mode) | Online payments. Without it, bookings are requests you confirm |
| Resend | Optional (recommended) | Sends booking emails. Without it, emails are only recorded in Admin → Имейли |
| Cloudflare Turnstile | Optional | Spam protection on the booking form |
| A domain name | No (needed for Phase 7) | Your own address and email sending domain |

---

## Phase 1 — Accounts and services

### 1.1 Vercel
1. Go to https://vercel.com/signup and sign up **with your GitHub account** (simplest for
   importing the repository).
2. Choose the plan. **Hobby** (free) is enough for testing. Hobby allows cron jobs only once a day,
   which is why `vercel.json` runs the calendar sync daily (see 5.5 for more frequent sync).
   Note: Vercel's Hobby plan is for non-commercial use; check Vercel's terms and move to Pro
   before taking real bookings if they apply to you.
3. **Verify:** you see the Vercel dashboard.

### 1.2 Supabase
1. Go to https://supabase.com/dashboard and sign up (GitHub sign-in works).
2. Either create the project **through Vercel** (Phase 3, step 3.4 — recommended, it fills in the
   environment variables for you) **or** create it here: **New project** → name it (e.g.
   `apartment-bookings-test`) → set a strong database password (store it in a password manager)
   → **Region: an EU region, e.g. Central EU (Frankfurt)** → Create.
3. **Verify:** the project dashboard opens and shows the project as healthy/active.

### 1.3 Stripe (test mode)
1. Go to https://dashboard.stripe.com/register and create an account.
2. You do **not** need to finish business verification for testing. Make sure the dashboard is in
   **test mode** (a "Test mode" toggle or a **sandbox** — both give `sk_test_…` keys).
3. **Verify:** Developers → API keys shows a secret key starting with `sk_test_`.

### 1.4 Resend
1. Go to https://resend.com/signup and create an account with an email address you can read.
2. **Verify:** you can open the Resend dashboard. (Domain setup is in Phase 5.)

### 1.5 Cloudflare Turnstile (optional)
1. Go to https://dash.cloudflare.com/sign-up (a free account is enough; you do not need to move
   your domain to Cloudflare).
2. Setup is in Phase 5.4.

---

## Phase 2 — Configuration values

Prepare these values before opening Vercel. Keep them in a password manager.

### 2.1 Values you generate yourself

| Variable | How to create it |
|---|---|
| `ADMIN_USERNAME` | Any username you like, e.g. `owner` |
| `ADMIN_PASSWORD_HASH` | On a computer with Node.js 20.9+ and the repository: `npm install`, then `npm run hash-password -- "a long, unique passphrase"`. Copy the printed `scrypt:…:…` line. The passphrase itself is **not** stored anywhere — remember it. |
| `ADMIN_SESSION_SECRET` | 32+ random characters: `openssl rand -base64 48` (or a password manager's generator, 48 characters) |
| `ICAL_EXPORT_TOKEN` | 16+ random characters, letters and digits only (it goes into a URL): `openssl rand -hex 24` |
| `CRON_SECRET` | `openssl rand -hex 32` |

### 2.2 Values you copy from services

| Variable | Where to find it | Public/secret |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Your Vercel production URL, e.g. `https://apartment-bookings.vercel.app` (known after the first deploy, see 3.6) | Public |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → **Data API** (or API) → Project URL | Public |
| `SUPABASE_SERVICE_ROLE_KEY` **or** `SUPABASE_SECRET_KEY` | Supabase → Project Settings → **API Keys** → the `service_role` key (legacy tab) or a **secret** key `sb_secret_…`. Never the `anon`/publishable key. | **Secret** |
| `STRIPE_SECRET_KEY` | Stripe (test mode) → Developers → API keys → Secret key `sk_test_…` | **Secret** |
| `STRIPE_WEBHOOK_SECRET` | Created in Phase 5.2 (`whsec_…`) | **Secret** |
| `RESEND_API_KEY` | Resend → API Keys → Create API key (Phase 5.3) | **Secret** |
| `EMAIL_FROM` | `"Your Apartment <bookings@your-domain.com>"` after domain verification, or `"Test <onboarding@resend.dev>"` before it | Not secret |
| `ADMIN_NOTIFICATION_EMAIL` | Optional: where owner notifications go; defaults to the contact email in Admin → Съдържание | Not secret |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | Cloudflare → Turnstile (Phase 5.4) | Public / **Secret** |

The application needs **no other variables**. The Supabase integration in Vercel may add more
(e.g. `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `POSTGRES_URL`, `SUPABASE_JWT_SECRET`). They are not used
by this app and are harmless; the anon key cannot read or write anything because of the database's
row-level security.

### 2.3 Which Vercel environment

Vercel has three environments: **Production** (your `*.vercel.app` / custom domain), **Preview**
(other branches and pull requests) and **Development** (`vercel dev`).

- For the test deployment, add everything to **Production** (it is still test mode, because the
  keys are test keys) and, if you want working previews, also to **Preview**.
- Tick **Sensitive** for every secret.
- When you go live (Phase 7), **Production** gets the live values and **Preview** keeps the test
  values. That is how test and production stay separated.

---

## Phase 3 — GitHub and Vercel

### 3.1 Prepare the branch
All work is on `main`, which has the same content as `c/adoring-archimedes-jr9mqn`.

1. On GitHub, open `AleksKstd/ApartmentBookings` → **Settings → General → Default branch**, then
   switch it to `main` (it was `claude/stoic-volta-s2maxz`).
2. **Verify:** `main` contains `docs/LAUNCH_GUIDE.md` and
   `supabase/migrations/20261220000000_legal_settings.sql`.

### 3.2 Import the project in Vercel
1. Vercel dashboard → **Add New… → Project**.
2. **Import Git Repository** → select `AleksKstd/ApartmentBookings` (grant Vercel access to the
   repository if asked).
3. Settings on the import screen:
   - **Framework Preset:** Next.js (detected automatically)
   - **Root Directory:** `./`
   - **Build Command / Install Command / Output Directory:** leave the defaults
     (`next build`, `npm install`, `.next`)
4. **Do not deploy yet** if the screen lets you add environment variables first: open
   **Environment Variables** and add the values from Phase 2 (you can add Stripe/Resend later).
   If you already deployed, that's fine: the first deployment will show an error page until
   Supabase and the admin variables are set — add them and redeploy.

### 3.3 Node.js version
Project → **Settings → Build and Deployment → Node.js Version**: choose **22.x** (20.x also works;
Next.js 16 needs 20.9 or newer).

### 3.4 Create/connect Supabase through Vercel (recommended)
1. Vercel → your project → **Storage** tab → **Create Database** (or Marketplace) → **Supabase**.
2. Choose the **Frankfurt (EU)** region, keep the environment-variable prefix `NEXT_PUBLIC_`,
   and connect it to this project for Production (and Preview if wanted).
3. **Verify:** Settings → Environment Variables now contains `NEXT_PUBLIC_SUPABASE_URL` and
   `SUPABASE_SERVICE_ROLE_KEY` (or `SUPABASE_SECRET_KEY`).

If you created the Supabase project directly (1.2), add those two variables by hand instead.

### 3.5 Production branch
Project → **Settings → Git → Production Branch**: set it to `main`.

### 3.6 Deploy
1. **Deployments** → **Redeploy** the latest (or push a commit to the production branch).
2. When it finishes, copy the production domain shown on the project page
   (e.g. `https://apartment-bookings.vercel.app`).
3. Set `NEXT_PUBLIC_SITE_URL` to exactly that URL (no trailing slash) and **redeploy** — public
   variables are baked in at build time.
4. **Verify:** `https://<your-project>.vercel.app/bg` and `/en` load, and `/admin/login` shows the
   login form.

### 3.7 Deployment logs and common failures
- **Build logs:** Deployments → click a deployment → **Build Logs**.
- **Runtime logs** (errors while the site runs): project → **Logs** (Observability). Filter by
  "Error". This app logs prefixed lines such as `[booking]`, `[stripe]`, `[email:failed]`,
  `[admin]`, `[turnstile]`.

| Symptom | Cause and fix |
|---|---|
| Build fails mentioning cron | You changed `vercel.json` to a more-than-daily schedule on Hobby. Use a daily schedule or Pro |
| Site shows an error page; runtime log says "Supabase is not configured" | `NEXT_PUBLIC_SUPABASE_URL` or the server key is missing in this environment. Add it and redeploy |
| Admin login gives a server error; log says `ADMIN_SESSION_SECRET must be set` | Add a 32+ character `ADMIN_SESSION_SECRET` and redeploy |
| Login always says "wrong username or password" | `ADMIN_PASSWORD_HASH` must be the whole `scrypt:…:…` line, copied without quotes or spaces; username is case-sensitive. 5 failed attempts lock that IP out for 15 minutes |
| Errors about a missing table / `site_settings` | The migrations were not applied (Phase 4.2) |
| Admin → Правна информация says the database is not updated | Apply migration `20261220000000_legal_settings.sql` (Phase 4.2) |
| Photos don't show after upload | Make sure `NEXT_PUBLIC_SUPABASE_URL` was set **before** the build (it is part of the security policy), then redeploy |
| Links in emails or Stripe go to a URL that asks for a Vercel login | `NEXT_PUBLIC_SITE_URL` is missing or points to a preview/deployment URL. Use the production domain and redeploy |
| Stripe webhook shows 401/403 | The webhook points to a protected preview URL. Use the production domain (Settings → Deployment Protection protects previews) |
| Stripe webhook shows 400 "Invalid signature" | `STRIPE_WEBHOOK_SECRET` belongs to a different endpoint or mode. Copy the secret of this exact endpoint and redeploy |

---

## Phase 4 — Supabase

### 4.1 What the app uses
- **Database (Postgres) and Storage only.** All access happens on the server with the secret key.
- **Supabase Auth is not used** — the admin login is the app's own. Therefore you do **not** need
  to configure Auth site URLs or redirect URLs.
- Recommended tidy-up: Supabase → **Authentication → Sign In / Providers** → turn **off** "Allow
  new users to sign up". (Nobody could do anything with such an account because of row-level
  security, but there is no reason to allow sign-ups.)

### 4.2 Apply the migrations
The schema is in `supabase/migrations/` (apply in name order):

1. `20261020000000_initial_schema.sql` — tables, double-booking protection, row-level security,
   the `media` storage bucket.
2. `20261020000100_starter_content.sql` — starting texts, prices and placeholder photos (never
   overwrites existing data).
3. `20261220000000_legal_settings.sql` — **new**: allows the legal-information settings and adds
   an index for Stripe refunds. Additive; changes no data.

**Option A — Supabase GitHub integration** (applies them automatically):
Supabase → **Project Settings → Integrations → GitHub** → connect `AleksKstd/ApartmentBookings`,
working directory `.`, enable deploying to production with the **same branch Vercel deploys**.
Migrations run when commits reach that branch.

**Option B — by hand:** Supabase → **SQL Editor** → New query → paste the content of each file in
the order above → **Run** → "Success. No rows returned".

**Verify:**
- **Table Editor** shows tables `bookings`, `site_settings`, `media`, `seasonal_rates`,
  `calendar_feeds`, `blocked_ranges`, `email_log`; `site_settings` has 3 rows.
- **Database → Migrations** (with Option A) lists all three migrations.
- **Storage** shows a public bucket `media`.
- Run in the SQL Editor:
  `select conname from pg_constraint where conname = 'site_settings_key_check';` → one row, and
  `select pg_get_constraintdef(oid) from pg_constraint where conname = 'site_settings_key_check';`
  → the list includes `'legal'`.

### 4.3 Row-level security (RLS)
RLS is enabled on every table **with no policies on purpose**: the public (`anon`) and
logged-in (`authenticated`) roles can do nothing; only the server's secret key can. Do **not** add
policies or turn RLS off. Supabase's Security Advisor may list "RLS enabled, no policy" as
informational — that is the intended state here.

### 4.4 Backups and project pausing
- Check **Database → Backups** for what your plan includes, and consider a paid plan for
  production (point-in-time recovery or daily backups).
- Free projects can be paused after a period of inactivity; a paused project makes the site show
  errors. Upgrade before launch, or check the project regularly while testing.

---

## Phase 5 — Integrations

### 5.1 Airbnb and Booking.com

**What is possible.** Airbnb's and Booking.com's booking APIs are only available to approved
software partners/channel managers, so this site cannot create, change or read bookings on those
platforms. It integrates in the two ways available to individual hosts:

| Feature | What it does | What it does NOT do |
|---|---|---|
| **Listing links** (Admin → Съдържание → "Обявата в други платформи") | Shows "Also listed on Airbnb / Booking.com" links at the end of the home page and in the footer | No synchronisation of anything |
| **iCal import** (Admin → Синхронизация) | Periodically copies *occupied dates* from Airbnb/Booking.com into this site's calendar | No prices, no guest details, not instant |
| **iCal export** (Admin → Синхронизация) | Gives Airbnb/Booking.com a URL with *occupied dates* from this site | Same limits; each platform decides how often it reads it (often every few hours) |

There is always a delay, so a double booking is still possible if two platforms are booked for
the same dates within that window. Avoid last-minute availability on several platforms at once,
or use a paid channel manager if that becomes a problem.

**Set up the listing links**
1. Open your listing on Airbnb and on Booking.com in a browser and copy the public page address
   (e.g. `https://www.airbnb.com/rooms/123…`, `https://www.booking.com/hotel/bg/….html`).
2. Admin → **Съдържание** → section "Обявата в други платформи" → paste them → **Запази
   информацията**. Only `https://` links on the platform's own domain are accepted.
3. **Verify:** the end of `/en` shows "Also listed on" with the two links, and they open the
   listings in a new tab.

**Import their calendars into this site**
1. Airbnb: Listing → **Availability / Calendar → Connect calendars (Sync calendars) → Export
   calendar** → copy the `.ics` link.
   Booking.com extranet: **Rates & Availability → Sync calendars** → export → copy the link (if
   your property is connected to a channel manager, Booking.com may not offer iCal).
2. Admin → **Синхронизация** → "Име": `Airbnb` → "iCal адрес": paste → **Добави календар**.
   Repeat for Booking.com.
3. **Verify:** the feed shows "Последна синхронизация … N периода" without an error, and dates
   booked on Airbnb appear as unavailable in `/en/booking`.

**Export this site's calendar to them**
1. Set `ICAL_EXPORT_TOKEN` in Vercel and redeploy.
2. Admin → **Синхронизация** → section "2. Износ" shows the URL. Keep it secret.
3. Airbnb: **Connect calendars → Import calendar** → paste URL, name it e.g. "Direct website".
   Booking.com: **Sync calendars → Import calendar** → paste URL.
4. **Verify:** make a test booking on this site; after the platform's next refresh, the dates are
   blocked there.

### 5.2 Stripe (test mode)
1. Stripe (test mode) → **Developers → API keys** → reveal the **Secret key** (`sk_test_…`) →
   Vercel variable `STRIPE_SECRET_KEY`. No publishable key is needed (the app uses Stripe's hosted
   Checkout page).
2. Stripe → **Developers → Webhooks → Add endpoint / Add destination**:
   - Endpoint URL: `https://<your-project>.vercel.app/api/stripe/webhook`
   - Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
     `checkout.session.async_payment_failed`, `checkout.session.expired`, `charge.refunded`
   - Save, then reveal the **Signing secret** (`whsec_…`) → Vercel variable
     `STRIPE_WEBHOOK_SECRET`.
3. Redeploy.
4. **Verify:** Admin dashboard → "Плащания: Stripe ТЕСТОВ режим". The booking button on the site
   now says "pay".

How payments behave:
- The guest's dates are held while they pay (Admin → Цени → "Задържане", minimum 32 minutes).
- When paid, the booking becomes confirmed and both the guest and you get an email (exactly once,
  even if the webhook and the guest's return arrive together).
- Delayed payment methods (e.g. SEPA Direct Debit, if you enable them in Stripe → Settings →
  Payment methods) keep the dates held until Stripe reports success or failure.
- Cancelling a paid booking in the admin area can issue a **full** refund. Partial refunds: do them
  in the Stripe dashboard.

### 5.3 Resend (email)

**Quick test without a domain**
1. Resend → **API Keys → Create API key** → name `apartment-bookings-test`, permission
   **Sending access** → copy the key (`re_…`, shown once) → Vercel `RESEND_API_KEY`.
2. `EMAIL_FROM` = `Test <onboarding@resend.dev>`.
3. Set the contact email in Admin → Съдържание (and your test guest email) to **the address you
   signed up to Resend with** — the test sender only delivers to that address.
4. Redeploy. **Verify:** see Phase 6.

**Verify your own sending domain** (needed before real guests)
1. Resend → **Domains → Add domain**. Using a subdomain such as `mail.your-domain.com` keeps your
   main domain's email setup separate. Choose the **EU region** if offered.
2. Resend shows a list of DNS records — typically an **MX** and a **TXT (SPF)** record for a
   `send` subdomain and a **TXT (DKIM)** record named like `resend._domainkey`. **Use exactly the
   names and values Resend shows you**; they are specific to your account.
3. At your DNS provider (where your domain's DNS is managed — your registrar, or Cloudflare if you
   use it): open **DNS / DNS records** → **Add record** for each one:
   - Type, Name/Host and Value exactly as shown; TTL "Auto"/default; MX priority as shown.
   - Many providers add your domain automatically to the name: enter `send` (or
     `send.mail` for a subdomain), not the full name — check how your provider displays it.
   - On Cloudflare, set these records to **DNS only** (grey cloud).
   - Recommended: a **DMARC** TXT record at `_dmarc.your-domain.com`, e.g. `v=DMARC1; p=none;`
     to start (tighten later). Resend's dashboard guides this too.
4. Back in Resend → **Verify DNS records**. DNS can take minutes up to 48 hours.
5. When the domain shows **Verified**: set `EMAIL_FROM="Your Apartment <bookings@mail.your-domain.com>"`
   (any local part on the verified domain), optionally `ADMIN_NOTIFICATION_EMAIL`, and redeploy.
6. **Verify:** Admin dashboard → "Имейли: Resend (…)"; then the email tests in Phase 6.

Which emails the site sends: to the guest — request received (without Stripe), booking confirmed /
paid, booking cancelled (when you tick "notify", or a delayed payment fails); to you — new request,
payment received. Every email is recorded in Admin → Имейли with status **sent**, **logged** (no
email service configured) or **failed** (with the error). Use "Изпрати имейл отново" on a booking
to resend.

### 5.4 Cloudflare Turnstile (optional spam protection)
1. Cloudflare dashboard → **Turnstile → Add widget** → name it, add the hostnames
   `<your-project>.vercel.app` and (later) your own domain, widget mode **Managed** → Create.
2. Copy **Site Key** → `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, **Secret Key** → `TURNSTILE_SECRET_KEY`.
3. Redeploy (the site key is baked in at build time and also updates the security policy).
4. **Verify:** the booking form shows the Cloudflare check; the dashboard shows "Защита от спам:
   Cloudflare Turnstile". If Cloudflare cannot be reached, the form refuses the submission rather
   than letting spam through.

### 5.5 Calendar sync schedule
`vercel.json` calls `/api/cron/sync-calendars` **once a day (03:00 UTC)** with `CRON_SECRET`,
which works on every Vercel plan. Expired payment holds are also released on every page that
shows availability, so the cron job mainly matters for importing Airbnb/Booking.com dates.

For more frequent imports (recommended: every 15–30 minutes):
- **Vercel Pro:** change `"schedule"` in `vercel.json` to `"*/30 * * * *"` and deploy; or
- **any plan:** create a free job at an external scheduler (e.g. cron-job.org) that every 30
  minutes calls `https://<your-domain>/api/cron/sync-calendars` with the header
  `Authorization: Bearer <CRON_SECRET>`.

**Verify:** Vercel → Settings → **Cron Jobs** lists the job; after it runs, Admin → Синхронизация
shows a recent "Последна синхронизация". Cron jobs run only for the **production** deployment.

### 5.6 Rate limiting at the edge (recommended)
The app limits logins and booking submissions per server instance, which is weak on serverless.
If your Vercel plan offers it: project → **Firewall → Rules → New rule** → condition "Request Path
matches `^/(bg|en)/booking$`" and "Method is POST" → action **Rate limit** (e.g. 10 requests per
60 seconds per IP). Add a similar rule for `/admin/login`. Turnstile (5.4) also protects the
booking form on any plan.

---

## Phase 6 — Testing checklist

Do these on the deployed test site. Tick each one.

**Public site**
- [ ] `/` redirects to `/bg` or `/en`; the language switch keeps the page.
- [ ] Home, Apartment, Gallery (lightbox opens/closes), Contact, Privacy load on phone and desktop.
- [ ] Home page: the map is visible without a click; listing links open Airbnb/Booking.com.
- [ ] Privacy page shows your controller details, the service providers you use and the cookie list.
- [ ] Terms page exists once you've written terms (Admin → Правна информация), and the booking
      checkbox then links to it.

**Admin**
- [ ] `/admin` without login redirects to the login page; wrong password is rejected.
- [ ] Log in. Dashboard readiness panel: Database = Supabase; check the other lines.
- [ ] Admin → **Диагностика**: Supabase tables and the `media` bucket are green; Stripe shows
      ТЕСТОВ and a green webhook; "Изпрати тестов имейл до мен" delivers an email.
- [ ] On a vercel.app address, pages carry a `noindex` tag. Indexing is off on purpose until
      `NEXT_PUBLIC_SITE_URL` is your own domain. `/robots.txt` allows visits, so link previews work.
- [ ] Link previews: paste the site address into Facebook's Sharing Debugger and press "Scrape Again"
      (apps keep the old preview until then). LinkedIn has the same in its Post Inspector.
- [ ] Content: change a homepage text → appears on the site. Replace the placeholder contact
      email, phone, address, name.
- [ ] Photos: upload a JPG/PNG (up to 10 MB), set alt texts, reorder, mark for carousel; delete the
      placeholder photos. Uploads go directly to Supabase Storage — confirm the photo appears in
      Storage → `media/photos`.
- [ ] Pricing: change base price → the quote on `/en/booking` changes.
- [ ] Calendar: block a few days → they are unavailable on the booking page; unblock.

**Booking without Stripe** (leave `STRIPE_SECRET_KEY` empty, or test before adding it)
- [ ] Make a request → confirmation page shows "request received"; admin sees it as pending.
- [ ] Guest and owner emails arrive (or are "logged" if Resend isn't set up).
- [ ] Confirm in admin → guest gets the confirmation email.
- [ ] The same dates can no longer be booked.

**Booking with Stripe test mode**
- [ ] Book → Stripe Checkout opens → pay with `4242 4242 4242 4242`, any future expiry, any CVC.
- [ ] You return to "booking confirmed"; admin shows Confirmed + Paid; Stripe → Webhooks shows
      `200` responses; exactly **one** guest email and **one** owner email in Admin → Имейли.
- [ ] Declined card `4000 0000 0000 0002` → Stripe shows the error; no booking is confirmed.
- [ ] Open Checkout and press the back arrow → dates are released and "try again" works.
- [ ] Cancel the paid booking in admin with "refund" ticked → Stripe shows the refund; booking shows
      "Възстановена".

**Calendar sync**
- [ ] Add the Airbnb/Booking.com iCal URLs → sync succeeds; their booked dates are blocked here.
- [ ] Paste the export URL into the platforms; a test booking here appears there after their refresh.

**Email**
- [ ] Admin → Имейли shows status **sent**; Resend → Emails shows "Delivered".
- [ ] Emails display correctly in Gmail/Outlook in both languages; links open the booking page.

**After testing**
- [ ] Cancel test bookings; remove test data you don't want to keep (Supabase Table Editor).

---

## Phase 7 — Production launch

Do these in order. **Live payments are only enabled when you do step 7.4 yourself.**

1. **Domain:** buy/choose a domain. Vercel → Settings → **Domains** → Add `your-domain.com` (and
   `www`) → create the DNS records Vercel shows at your DNS provider → wait for "Valid
   Configuration". Vercel makes one of the two addresses the main one and redirects the other to it.
   Set `NEXT_PUBLIC_SITE_URL` for Production to the main one, in full and with `https://` (for example
   `https://www.your-domain.com`) → redeploy. Search engines and link previews then get no redirect.
2. **Production Supabase:** either keep the test project (after deleting test bookings) or create
   a new EU project, apply the three migrations (Phase 4.2), set the Production variables to it.
   Choose a plan with backups; make sure it won't pause.
3. **Content and legal** (Admin):
   - Replace every placeholder (name, address, contact email/phone, photos, prices, house rules).
   - Admin → **Правна информация**: data controller (legal name, address, ЕИК/registration no.,
     VAT no. if any, privacy email), adapt the privacy policy (especially retention periods),
     write your **booking terms** (payment, cancellation and refund policy, deposit, liability),
     set the "last updated" date. **Have a lawyer review them.**
   - The dashboard readiness panel should show no warnings for content and legal items.
4. **Stripe live mode** (only when you decide to accept real payments):
   - Complete Stripe's **account activation** (business type and details, bank account for
     payouts, identity verification, statement descriptor).
   - In **live mode**: Developers → API keys → live secret key `sk_live_…`; create a **new**
     webhook endpoint `https://your-domain.com/api/stripe/webhook` with the same five events → its
     own `whsec_…`.
   - Vercel: set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` to the live values **for
     Production only**; keep the test values for Preview. Redeploy.
   - **Verify:** dashboard shows "Stripe РЕАЛЕН режим"; make one small real booking and refund it.
5. **Resend:** sending domain verified, `EMAIL_FROM` on that domain, DMARC record in place.
6. **Calendars:** feeds imported, export URL added on both platforms, more frequent sync set up
   (5.5).
7. **Security:** strong admin passphrase; `ADMIN_SESSION_SECRET`, `CRON_SECRET`,
   `ICAL_EXPORT_TOKEN` different from the test values; edge rate limits (5.6) or Turnstile.
8. **Data processing agreements:** accept/sign the data processing terms of Supabase, Vercel,
   Stripe, Resend (and Cloudflare if used) — each offers one in its dashboard or legal pages.
   Keep a simple record of processing (what data, why, how long, which providers).
9. **Data retention (manual):** Admin → Имейли → "Изтрий имейлите, по-стари от 100 дни" whenever
   the dashboard reminds you. Use "Анонимизирай" on finished or cancelled bookings once you no
   longer need the guest's contact details. Nothing is deleted automatically. If you saved the
   privacy policy before this version, re-check its "How long we keep it" section: it should say
   email copies are kept 100 days.
10. **Final check:** run the Phase 6 checklist again on the production domain.

---

## Reference: environment variables

| Name | Purpose | Where to get it | Public? | Vercel environments |
|---|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Base URL for emails, Stripe redirects, sitemap | Your production domain | Public | Production (+ Preview with its own URL if needed) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Supabase → Project Settings → Data API | Public | Production, Preview |
| `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_SECRET_KEY` | Server database access (one of the two) | Supabase → Project Settings → API Keys | **Secret** | Production, Preview |
| `ADMIN_USERNAME` | Admin login name | You choose | Secret | Production, Preview |
| `ADMIN_PASSWORD_HASH` | Admin password hash | `npm run hash-password` | **Secret** | Production, Preview |
| `ADMIN_SESSION_SECRET` | Signs admin sessions | `openssl rand -base64 48` | **Secret** | Production, Preview (different values) |
| `STRIPE_SECRET_KEY` | Payments | Stripe → Developers → API keys | **Secret** | Production (live at launch), Preview (test) |
| `STRIPE_WEBHOOK_SECRET` | Verifies Stripe webhooks | Stripe → Webhooks → endpoint | **Secret** | Same as above, per endpoint |
| `RESEND_API_KEY` | Sending email | Resend → API Keys | **Secret** | Production, Preview |
| `EMAIL_FROM` | Sender address | Verified Resend domain | No | Production, Preview |
| `ADMIN_NOTIFICATION_EMAIL` | Owner notifications (optional) | Your email | No | Production |
| `ICAL_EXPORT_TOKEN` | Secret part of the iCal export URL | `openssl rand -hex 24` | **Secret** | Production |
| `CRON_SECRET` | Protects the cron endpoint | `openssl rand -hex 32` | **Secret** | Production |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile widget (optional) | Cloudflare → Turnstile | Public | Production, Preview |
| `TURNSTILE_SECRET_KEY` | Turnstile verification (optional) | Cloudflare → Turnstile | **Secret** | Production, Preview |
| `DEMO_MODE` | Demo store in a production build — **never set on the real site** | — | — | Only for a throwaway demo |

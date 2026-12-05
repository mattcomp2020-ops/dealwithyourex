# Deal With Your Ex

Website for a breakup-logistics service: public marketing site, client accounts, and online payments with Stripe.

**Stack:** Next.js 16 · TypeScript · Tailwind CSS 4 · Better Auth (email + password) · Drizzle ORM + Cloudflare D1 · Stripe Checkout · hosted on Cloudflare Workers via [OpenNext](https://opennext.js.org/cloudflare)

## What's included

| Area | Pages |
| --- | --- |
| Public site | Home, Services & pricing, How it works, FAQ, Contact (form saved to the database), Terms & Privacy placeholders |
| Accounts | Sign up, Log in, Log out. `/dashboard` is protected |
| Client dashboard | Order history with status, book any service |
| Client case file | `/dashboard/case`: documents with AI scan, shared expense ledger, timeline with records export, parenting schedule |
| Owner view | `/admin`: revenue, order pipeline, all orders, contact messages, clients and each client's case file (admin accounts only) |
| Payments | Booking page → Stripe Checkout → order marked **paid** (on return and via webhook) → refunds marked **refunded** |

Services and prices live in one file: [`src/lib/services.ts`](src/lib/services.ts). Edit there and the whole site plus Stripe Checkout update.

## Run it on your computer

Requires Node.js 20+.

```bash
git clone https://github.com/mattcomp2020-ops/dealwithyourex.git
cd dealwithyourex
npm install
cp .dev.vars.example .dev.vars   # then fill in BETTER_AUTH_SECRET (and Stripe keys if you have them)
npm run db:migrate               # creates/updates the local D1 database in .wrangler/ (re-run after changing database_id)
npm run dev                      # http://localhost:3000
```

`npm run preview` builds the site for Cloudflare and runs it in the real Workers runtime locally (http://localhost:8787). Use it to check things before deploying.

Settings and secrets live in `.dev.vars` locally and in Cloudflare in production. Don't create `.env` / `.env.local` files: the Cloudflare build bundles any it finds into the deployed site.

## Deploy to Cloudflare

You need a Cloudflare account. The **Workers Paid** plan ($5/month) is recommended: the free plan allows only 10 ms of CPU per request, which password hashing on sign-up/log-in and page rendering regularly exceed.

1. **Log in and create the database** (from this folder):
   ```bash
   npx wrangler login
   npx wrangler d1 create dealwithyourex
   ```
   Copy the printed `database_id` into [`wrangler.jsonc`](wrangler.jsonc), replacing the `00000000-…` placeholder, then create the tables:
   ```bash
   npm run db:migrate:remote
   ```
2. **Connect the GitHub repo** (deploys on every push to `main`): Cloudflare dashboard → **Workers & Pages → Create → Import a repository** → pick `dealwithyourex`, then set
   - Build command: `npx opennextjs-cloudflare build`
   - Deploy command: `npx wrangler d1 migrations apply DB --remote && npx opennextjs-cloudflare deploy`

   (Or deploy straight from your computer with `npm run deploy`.)
3. **Add secrets:** in the Worker open **Settings → Variables and Secrets** and add, as type *Secret*:
   - `BETTER_AUTH_SECRET`: a long random string (`openssl rand -base64 32`)
   - `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`: optional at first; see below

   (Command-line alternative: `npx wrangler secret put BETTER_AUTH_SECRET`.)
4. **Set the site URL:** change `BETTER_AUTH_URL` in [`wrangler.jsonc`](wrangler.jsonc) to the site's address, either the `*.workers.dev` URL shown after the first deploy or your own domain, then commit and push. Log-ins and Stripe return links use it.
5. **Your own domain (optional):** the domain must use Cloudflare DNS. In the Worker open **Settings → Domains & Routes → Add → Custom domain**, then update `BETTER_AUTH_URL` to match.

Logs: Worker → **Observability** in the dashboard, or `npx wrangler tail`.

## Turn on Stripe payments

Payments switch on by themselves once the two Stripe secrets exist. No code change or redeploy is needed. Until then, each booking page shows "Online booking opens soon" with a link to the contact form.

1. **Secret key:** in the [Stripe dashboard](https://dashboard.stripe.com/test/apikeys), test mode first, copy the **Secret key** (`sk_test_…`).
2. **Webhook:** **Developers → Webhooks → Add destination**
   - Endpoint URL: `https://dealwithyourex.com/api/stripe/webhook`
   - Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.expired`, `charge.refunded`
   - After saving, reveal and copy the **Signing secret** (`whsec_…`).
3. **Add both to Cloudflare:** Workers & Pages → **dealwithyourex** → **Settings → Variables and Secrets → Add**, type *Secret*:
   - `STRIPE_SECRET_KEY` = the `sk_…` key
   - `STRIPE_WEBHOOK_SECRET` = the `whsec_…` secret

   Or from this folder: `npx wrangler secret put STRIPE_SECRET_KEY` and `npx wrangler secret put STRIPE_WEBHOOK_SECRET`, pasting each value when asked.
4. **Test:** log in, book a service, pay with card `4242 4242 4242 4242` (any future date, any CVC). You should land on the dashboard with "Payment received" and the order marked **Paid**. In Stripe, the webhook's event log should show `200` responses.
5. **Go live:** switch Stripe to live mode, create the same webhook there, and replace both secrets with the live `sk_live_…` / `whsec_…` values.

How it works: the booking page creates a Stripe customer and a Checkout Session, saves the order as **pending**, and sends the client to Stripe. On return the dashboard confirms the payment right away, and the webhook confirms it again. Expired checkouts become **cancelled** and full refunds become **refunded**. Prices come from [`src/lib/services.ts`](src/lib/services.ts), so no Stripe products need setting up.

**Testing locally:** put test keys in `.dev.vars`, run `npm run dev`, and forward webhooks with the [Stripe CLI](https://docs.stripe.com/stripe-cli): `stripe listen --forward-to localhost:3000/api/stripe/webhook`. Use the `whsec_…` it prints as `STRIPE_WEBHOOK_SECRET`.

## Owner view (/admin)

`https://dealwithyourex.com/admin` is the owner's case board. It shows paid revenue and order counts, a pipeline of orders by status, every order with the client's notes and a Stripe link, contact-form messages (reply by email, mark handled), and the client list.

Only accounts with the `admin` role can open it. Everyone else gets a 404, and signed-out visitors are sent to log in. Sign-up never grants the role. To make an existing account an owner, or remove one:

```bash
npx wrangler d1 execute DB --remote --command "update user set role='admin' where email='owner@example.com'"
npx wrangler d1 execute DB --remote --command "update user set role='client' where email='owner@example.com'"
```

## Staff area (/staff/playbook)

`https://dealwithyourex.com/staff/playbook` is where staff read the Operations Playbook (in the browser, or as a PDF download). The files live in a private Cloudflare KV store (`PLAYBOOK`), not in `public/`, and are only sent after an access check.

- **Who can see it:** accounts with the `staff` or `admin` role. Grant or remove staff access with the **Make staff** button in `/admin/clients`. Staff can't open `/admin`.
- **Public switch:** `PLAYBOOK_PUBLIC` in `wrangler.jsonc` (currently `"true"`, so anyone with the link can read it). Set it to `"false"` and redeploy to make it staff-only. Search engines are told not to index it either way.
- **Updating it:** edit `docs/playbook/playbook.html`, then run `npm install` (once) and `npm run publish` in `docs/playbook`. That rebuilds the PDF and uploads both files; no redeploy needed.

Dates there are shown in US Eastern time (`ADMIN_TIME_ZONE` in [`src/lib/admin-data.ts`](src/lib/admin-data.ts)).

## Client case file (/dashboard/case)

Every signed-in client gets four private tools. Coordinators see the same records in the owner view (**Clients** → click a name), where they can record the other side's answers and add third-party confirmations.

| Tool | What it does |
| --- | --- |
| Documents | Upload PDFs and photos (up to 10 MB) to a private Cloudflare KV store (`CASE_FILES`). Files are only served to their owner or an admin. **Scan with AI** reads one with Claude and lists the details for the client to confirm, fix or remove. |
| Shared expenses | Who paid, the split, a receipt, and status: claimed, agreed, paid or disputed. Changes are new events or adjustment entries, never edits. |
| Timeline | Dated entries tagged client statement, document, platform event or third-party confirmation. No edits or future dates; corrections are new entries. **Export records** downloads one HTML file with a SHA-256 manifest of the documents. |
| Parenting schedule | Proposed swaps and exchanges; each stays "proposed" until the other parent's answer is recorded. |

The guardrails behind these (masking policy numbers and VINs, never storing SSNs or card numbers, "confirmed" never meaning "verified", no back-dating) are in chapter 6 of the Operations Playbook. The masking rules live in [`src/lib/redact.ts`](src/lib/redact.ts); check them with `node scripts/test-redact.mts` (synthetic values only).

**Turn on the AI scan:** create an API key at [platform.claude.com](https://platform.claude.com), then add it as a Worker secret (no redeploy needed):

```bash
npx wrangler secret put ANTHROPIC_API_KEY
```

Until it exists, the scan button is hidden and documents are simply stored. The scan uses Claude Opus 5.5 (`SCAN_MODEL` in [`src/lib/doc-scan.ts`](src/lib/doc-scan.ts)), roughly a few cents per document, with server-side fallback switched on so a declined request is retried on Anthropic's default fallback model. Locally, put the key in `.dev.vars`.

## Before launch

- Have a lawyer write the **Terms of Service** and **Privacy Policy** (`src/app/terms`, `src/app/privacy` are placeholders).
- Replace placeholder prices in `src/lib/services.ts`.
- Review the AI document scan with counsel (client documents are sent to Anthropic's API) before adding `ANTHROPIC_API_KEY`.
- Contact-form messages are stored in the `contact_message` table (view them with `npx wrangler d1 execute DB --remote --command "select * from contact_message"`, or in the dashboard under **Storage & Databases → D1**); email notifications aren't wired up yet.

## Useful scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server (uses the local D1 database) |
| `npm run preview` | Build for Cloudflare and run it locally in the Workers runtime |
| `npm run deploy` | Apply remote migrations, build and deploy to Cloudflare |
| `npm run cf-typegen` | Regenerate `cloudflare-env.d.ts` after changing `wrangler.jsonc` |
| `npm run db:generate` | Create a migration after editing `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations to the local D1 database |
| `npm run db:migrate:remote` | Apply migrations to the production D1 database |

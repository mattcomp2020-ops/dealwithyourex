# Deal With Your Ex

Website for a breakup-logistics service: public marketing site, client accounts, and online payments with Stripe.

**Stack:** Next.js 16 · TypeScript · Tailwind CSS 4 · Better Auth (email + password) · Drizzle ORM + Cloudflare D1 · Stripe Checkout · hosted on Cloudflare Workers via [OpenNext](https://opennext.js.org/cloudflare)

## What's included

| Area | Pages |
| --- | --- |
| Public site | Home, Services & pricing, How it works, FAQ, Contact (form saved to the database), Terms & Privacy placeholders |
| Accounts | Sign up, Log in, Log out. `/dashboard` is protected |
| Client dashboard | Order history with status, book any service |
| Payments | Booking page → Stripe Checkout → order marked **paid** (on return and via webhook) → refunds marked **refunded** |

Services and prices live in one file: [`src/lib/services.ts`](src/lib/services.ts). Edit there and the whole site plus Stripe Checkout update.

## Run it on your computer

Requires Node.js 20+.

```bash
git clone https://github.com/mattcomp2020-ops/dealwithyourex.git
cd dealwithyourex
npm install
cp .dev.vars.example .dev.vars   # then fill in BETTER_AUTH_SECRET (and Stripe keys if you have them)
npm run db:migrate               # creates the local D1 database in .wrangler/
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

Without Stripe keys the site works, and the booking page says payments aren't switched on yet.

1. In the [Stripe dashboard](https://dashboard.stripe.com/test/apikeys) (test mode first) copy the **Secret key** → `STRIPE_SECRET_KEY`.
2. **Developers → Webhooks → Add endpoint**
   - URL: `https://YOUR-SITE/api/stripe/webhook`
   - Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.expired`, `charge.refunded`
   - Copy the **Signing secret** → `STRIPE_WEBHOOK_SECRET`
3. Redeploy. Test with card `4242 4242 4242 4242`, any future date, any CVC.
4. When ready to take real money, switch Stripe to live mode and replace both keys with the live ones.

Locally you can forward webhooks with the Stripe CLI: `stripe listen --forward-to localhost:3000/api/stripe/webhook`.

## Before launch

- Have a lawyer write the **Terms of Service** and **Privacy Policy** (`src/app/terms`, `src/app/privacy` are placeholders).
- Replace placeholder prices in `src/lib/services.ts`.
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

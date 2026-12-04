# Deal With Your Ex

Website for a breakup-logistics service: public marketing site, client accounts, and online payments with Stripe.

**Stack:** Next.js 16 · TypeScript · Tailwind CSS 4 · Better Auth (email + password) · Drizzle ORM + SQLite/libSQL (Turso in production) · Stripe Checkout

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
cp .env.example .env.local     # then fill in BETTER_AUTH_SECRET (and Stripe keys if you have them)
npm run db:migrate             # creates local.db
npm run dev                    # http://localhost:3000
```

## Deploy to Vercel

1. **Import the repo:** go to [vercel.com/new](https://vercel.com/new), sign in with GitHub and import `dealwithyourex`. Don't deploy yet.
2. **Add a database:** in the new project open **Storage → Create / Marketplace → Turso** and connect it to the project. This sets `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` for you. (A Vercel server can't keep a local database file, so this step is required.)
3. **Add environment variables** (Settings → Environment Variables):
   - `BETTER_AUTH_SECRET`: a long random string (`openssl rand -base64 32`)
   - `BETTER_AUTH_URL`: your site's URL, e.g. `https://dealwithyourex.vercel.app` (set this once you know the URL, or once you add your own domain)
   - `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`: optional at first; see below
4. **Deploy.** Each build automatically creates/updates the database tables (`drizzle-kit migrate` runs before `next build`). Every push to `main` redeploys.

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
- Contact-form messages are stored in the `contact_message` table (view with `npm run db:studio`); email notifications aren't wired up yet.

## Useful scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Apply DB migrations + production build |
| `npm run db:generate` | Create a migration after editing `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations |
| `npm run db:studio` | Browse the database |

import { defineConfig } from "drizzle-kit";

// Only used to generate migrations (`npm run db:generate`). Wrangler applies them to D1:
// `npm run db:migrate` (local) and `npm run db:migrate:remote` (production).
export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "sqlite",
});

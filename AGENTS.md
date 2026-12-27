<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Bechedaw.com (web/)

This client is the **Bechedaw.com — Community Buy & Sell Marketplace** frontend
(converted from the earlier PizzaHub/AidCircle apps). Full documentation:
`../README.md`. Backend lives in `../app/` (Express on port 8000).

Key facts:

- **No Next.js API routes.** Better Auth runs on the Express server at
  `/api/auth`; `lib/auth-client.ts` points at `NEXT_PUBLIC_API_URL`.
- Client `.env` holds **only** public values (`NEXT_PUBLIC_API_URL`,
  `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`). All secrets (Mongo, Better Auth,
  Stripe secret, ImgBB, Gemini) live in `../app/.env`.
- API calls go through `lib/api.ts` (`apiFetch`): it gets a Better Auth JWT
  via `authClient.token()` and sends it as `Bearer` to Express, which verifies
  it against its own JWKS and always reads role/sellerStatus from MongoDB.
  A failed request **never clears the session** (see the note in `lib/api.ts`).
- Routes: `/`, `/browse`, `/listings`, `/listings/[id]`, `/categories`,
  `/about`, `/contact`, `/login`, `/signup`, `/become-seller`,
  `/payment-success`, `/payment-cancel`, `/unauthorized`, plus role dashboards
  `/dashboard/user/*`, `/dashboard/seller/*`, `/dashboard/admin/*`.
  `/dashboard` redirects to the correct role dashboard. Dashboard chrome is
  `components/dashboard/shell.tsx`; `/products/[id]` redirects to `/listings/[id]`.
- Payments: Buy Now POSTs `{ listingId, shippingAddress }` to
  `/api/payments/create-checkout-session` (price from DB), redirects to Stripe,
  then `/payment-success` calls `/api/payments/verify`. **No webhooks.**
- Brand primary is emerald (`--primary` hue 165 in `app/globals.css`); UI
  primitives are Base UI / shadcn (`components/ui/*`, imports from
  `@base-ui/react/*`); class merging uses `cn` from `lib/utils.ts`.
- Tailwind v4 CSS-first (no tailwind.config). Dark mode = `.dark` class on
  `<html>`, persisted under localStorage `aidcircle:theme` (legacy key kept
  so existing users keep their preference — do not rename casually).
- Path alias `@/*` maps to this folder root (no `src/` here).
- Commands: `npm run dev`, `npm run build` (typecheck), `npm run lint`.
  Note: `next build` may stop on a Next.js security-upgrade gate on first
  run in a fresh checkout — retrying the same command continues the build.
- The installed `lucide-react` version has **no brand icons**
  (no Facebook/Instagram/Linkedin/Twitter) — footer social icons are inline
  SVGs in `components/footer.tsx`, including the new X logo.

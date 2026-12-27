# BechaBuy — Community Buy & Sell Marketplace (Frontend)

This is the Next.js frontend for **BechaBuy**, a community buy & sell marketplace where
people buy and sell pre-loved products. It talks to the separate Express + Better Auth
backend in [`../app`](../app) — there are **no Next.js API routes** in this app.

👉 **Full project documentation (features, backend API, payments, deployment): [`../README.md`](../README.md)**

## Quick start

```bash
# 1) Start the backend first (../app) on http://localhost:8000
#    cd ../app && npm install && npm run seed && npm run dev

# 2) This frontend
npm install
cp .env.example .env   # NEXT_PUBLIC_API_URL + publishable key only, no secrets
npm run dev            # http://localhost:3000
```

Environment (`.env`, see `.env.example`): only public values belong here —
`NEXT_PUBLIC_API_URL` (backend base URL) and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
All secrets (MongoDB, Better Auth, Stripe secret, ImgBB, Gemini) live in `../app/.env`.

## Tech stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS 4** (CSS-first, no tailwind.config) + **shadcn/Base UI** components (`components/ui/*`)
- **Better Auth** client (`lib/auth-client.ts`) with the JWT client plugin
- **lucide-react** icons (this version has no brand icons — footer social icons are inline SVGs)

Package name: `bechabuy-client`.

## How the frontend talks to the backend

- All API calls go through the central client in `lib/api.ts` (`apiFetch`): it requests a
  Better Auth JWT via `authClient.token()` and sends it as `Bearer` to Express, which
  verifies it against its own JWKS (`/api/auth/jwks`) and always reads role /
  sellerStatus fresh from MongoDB.
- **Session stability:** a failed request never clears the session/JWT. Network or
  payment errors surface as a retryable `ApiError` — users stay signed in across
  refreshes, Stripe redirects and cancellations.
- `/api/me` is the source of truth for the logged-in user's role, so after sign-in or
  sign-up the app goes straight to the correct dashboard
  (`/dashboard/user`, `/dashboard/seller` or `/dashboard/admin`) without flashing the
  wrong one. `/dashboard` redirects the same way.

## Routes

Public:

- `/` — hero, popular categories (live from DB), featured listings (live, approved only),
  how-it-works, why-choose-BechaBuy, testimonials and selling CTA
- `/browse` (alias `/listings`) — Browse Listings: server-side search by title/description,
  category, condition, location, min/max price, sort (newest, price ↑↓, most popular) and
  pagination, all kept in sync with the URL query string
- `/listings/[id]` — listing detail: photo gallery, seller/location/condition/views,
  wishlist, delivery form + **Buy Now** (Stripe Checkout), reviews, similar listings
  (`/products/[id]` redirects here for legacy links)
- `/categories` — all categories with live listing counts
- `/about` — about BechaBuy + terms summary
- `/contact` — contact form (stored by the backend)
- `/login`, `/signup` — email/password (+ optional Google). Sign-up offers **Buy**
  (buyer, active immediately) or **Sell** (seller, pending admin approval); password rules:
  min 6 characters, at least one uppercase and one lowercase letter
- `/become-seller` — seller application form (business name/description, NID/document
  upload) and application-status tracking
- `/payment-success`, `/payment-cancel` — Stripe return pages (see Payments below)
- `/unauthorized` and the built-in 404 page

Dashboards (role-guarded in `components/dashboard/shell.tsx`; backend enforces RBAC too):

- `/dashboard/user` — overview (orders, amount spent, wishlist, recent orders/reviews)
- `/dashboard/user/orders`, `/dashboard/user/orders/[id]` — orders, payment retry,
  mark-as-delivered, receipt download, leave/review a delivered order
- `/dashboard/user/wishlist`, `/dashboard/user/reviews`, `/dashboard/user/notifications`
- `/dashboard/user/become-seller`, `/dashboard/user/profile`
- `/dashboard/seller` — overview incl. pending/rejected application states
- `/dashboard/seller/listings`, `/dashboard/seller/listings/create`,
  `/dashboard/seller/listings/[id]/edit` — listing management (approved sellers only)
- `/dashboard/seller/sales` — incoming orders (confirm / mark shipped / cancel)
- `/dashboard/seller/purchases`, `/dashboard/seller/notifications`, `/dashboard/seller/profile`
- `/dashboard/admin` — platform analytics (MongoDB aggregation on the backend)
- `/dashboard/admin/users`, `/dashboard/admin/sellers`, `/dashboard/admin/applications`
- `/dashboard/admin/listings`, `/dashboard/admin/categories`, `/dashboard/admin/orders`,
  `/dashboard/admin/transactions`, `/dashboard/admin/reviews`

## Payments (frontend side)

There are **no Stripe webhooks**. Buy Now sends only `{ listingId, shippingAddress }` to
`POST /api/payments/create-checkout-session`; the backend reads the real price from
MongoDB, creates the order + Stripe Checkout Session, and the browser redirects to Stripe.
After payment, `/payment-success?session_id=…` calls `POST /api/payments/verify` so the
**backend** re-checks the paid session with Stripe before the order is confirmed.
Verification is idempotent and safe to retry; cancellation returns to `/payment-cancel`
with the login session intact.

## BechaBuy Assistant (chatbot)

Floating chat widget on all public pages (`components/ai-assistant.tsx`). It sends the
official public site context from `lib/ai/website-context.js` (`WEBSITE_CONTEXT` —
purpose, roles, features, how-to-use steps, pricing notes, FAQs and behavior rules) with
each message to `POST /api/ai/chat`, along with suggestion chips, a typing indicator and
real listing cards. Product recommendations always come from the backend's database
search — the assistant never invents products, prices or fees. Update the site facts in
that one file and the assistant's answers follow.

## Project structure

```
web/
├── app/                    # routes (above), layout.tsx, globals.css (Tailwind v4 theme)
├── components/
│   ├── ui/                 # shadcn/Base UI primitives
│   ├── navbar.tsx          # BechaBuy logo, links, product search, profile dropdown, mobile menu
│   ├── footer.tsx          # links, contact info, social icons (incl. X logo), newsletter form
│   ├── listing-card.tsx    # product card + wishlist heart + skeleton
│   ├── ai-assistant.tsx    # BechaBuy Assistant chat widget
│   ├── listing-form.tsx    # shared create/edit listing form
│   ├── seller-application-form.tsx
│   ├── notifications-list.tsx
│   ├── dashboard/          # shell.tsx (RBAC sidebar layout), ui.tsx, profile-form.tsx
│   ├── site-chrome.tsx     # navbar+footer+assistant on public pages, bare on dashboards
│   ├── theme-toggle.tsx / toaster.tsx / google-button.tsx
├── lib/
│   ├── api.ts              # central API client, types (Me, Listing, Order, …), helpers
│   ├── auth-client.ts      # Better Auth client (points at NEXT_PUBLIC_API_URL)
│   └── ai/website-context.js
├── proxy.ts                # route proxy (dashboard matcher; session guard is client-side)
└── hooks/, public/
```

## Scripts

```bash
npm run dev     # Turbopack dev server (http://localhost:3000)
npm run build   # production build + TypeScript check
npm run start   # serve the production build
npm run lint    # ESLint
```

Note: `next build` may stop once on a Next.js security-upgrade gate in a fresh checkout —
running the same command again continues and completes the build.

## Conventions worth knowing

- UI primitives are **Base UI**, not Radix (`components/ui/*`, shadcn base-nova style);
  imports come from `@base-ui/react/*`. Class merging uses `cn` from `lib/utils.ts`.
- Path alias `@/*` maps to this folder root (there is no `src/` here).
- Dark mode = the `.dark` class on `<html>` (no next-themes), persisted under the legacy
  localStorage key `aidcircle:theme` — kept so existing users keep their preference.
  Use theme tokens (`bg-background`, `bg-card`, `text-foreground`, …) in new components.
- Brand primary is emerald (`--primary` hue 165 in `app/globals.css`).
- Test accounts (after running the backend seed in `../app`): see the credentials table
  in [`../README.md`](../README.md#test-credentials-development-seed-only).

## Deployment

Deploy this folder as its own Vercel project (root directory: `web/`), set
`NEXT_PUBLIC_API_URL` to the deployed backend URL, and build with `npm run build`.
Full deployment notes are in [`../README.md`](../README.md#deployment).

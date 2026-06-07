# RideEase — Project Notes

> **Last updated:** Every file creation/modification is logged below.

---

## Architecture

RideEase is a full-stack ride-booking web app built with:

- **Next.js (App Router)** — server components for fast initial loads, route handlers for API endpoints
- **TypeScript** — end-to-end type safety via shared `lib/types.ts`
- **Tailwind CSS v4** — utility-first dark-mode styling with CSS variable design tokens
- **shadcn/ui** — accessible, composable UI primitives (Card, Badge, Button, Input, etc.)
- **Supabase** — PostgreSQL database + email/password auth via `@supabase/ssr` for cookie-based sessions
- **OpenAI (gpt-4o-mini)** — AI fare estimation and ride priority scoring on every booking

### Data flow

```
User → Next.js Page (client component)
         → fetch("/api/rides")          ← route handler → Supabase DB
         → fetch("/api/ai-fare")        ← route handler → OpenAI API
```

### Auth flow

```
User visits any protected route
  → middleware.ts runs updateSession()
  → Supabase refreshes session cookie
  → If no session → redirect to /login
  → If session + auth route → redirect to /
```

---

## File Index

| File | What it does | Why it exists |
|---|---|---|
| `app/globals.css` | Global styles, dark-mode CSS variables, custom scrollbar | Forces dark theme, overrides shadcn defaults |
| `app/layout.tsx` | Root layout with Geist font, Navbar, dark class on `<html>` | Wraps every page in consistent shell |
| `app/page.tsx` | Home dashboard — greeting, stats, active + past ride lists | Primary user landing page |
| `app/login/page.tsx` | Email/password login form with show/hide password | Auth entry point |
| `app/signup/page.tsx` | Signup form — name, email, password — inserts into users table | New account creation |
| `app/book/page.tsx` | Booking flow — route inputs, AI estimate, confirm booking | Core product action |
| `app/rides/[id]/page.tsx` | Ride detail — status, route, driver, fare, cancel button | Full ride view |
| `app/api/rides/route.ts` | GET all user rides; POST create ride + call AI fare | Rides collection API |
| `app/api/rides/[id]/route.ts` | GET single ride; PATCH status (cancel) | Single ride API |
| `app/api/drivers/route.ts` | GET available drivers | Driver lookup API |
| `app/api/ai-fare/route.ts` | POST → OpenAI gpt-4o-mini → returns fare + priority + reason | AI estimation service |
| `components/navbar.tsx` | Sticky dark header with logo, user name, Book button, logout | Global navigation |
| `components/ride-card.tsx` | Clickable ride card with route, status/priority badges, fare | Reusable ride list item |
| `components/status-badge.tsx` | Colored badge: yellow/blue/green/orange/red by status | DRY status display |
| `components/priority-badge.tsx` | Colored badge: gray/blue/orange/red by priority | DRY priority display |
| `components/ride-skeleton.tsx` | Animated loading skeletons for ride list | Loading UX |
| `components/empty-state.tsx` | Empty state card with icon, message, optional CTA | Zero-data UX |
| `lib/types.ts` | TypeScript interfaces: Ride, Driver, User, AiFareResponse | Shared type contracts |
| `lib/utils.ts` | `cn()`, `formatMoney()`, `formatDate()` helpers | Reusable utility functions |
| `lib/supabase/client.ts` | Browser-side Supabase client via `createBrowserClient` | Client component auth/queries |
| `lib/supabase/server.ts` | Server-side Supabase client via `createServerClient` + cookies | Server component + route handler queries |
| `lib/supabase/middleware.ts` | `updateSession()` — refreshes auth cookie on every request | Session persistence |
| `middleware.ts` | Runs on every request; protects routes; redirects unauthenticated users | Route guard |
| `supabase/schema.sql` | CREATE TABLE statements for users, drivers, rides + 5 seed drivers | Database setup script |
| `.env.example` | Template for required environment variables | Developer onboarding |
| `NOTES.md` | This file | Project documentation |

---

## API Routes

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/rides` | Required | Fetch all rides for logged-in user, newest first, with driver join |
| `POST` | `/api/rides` | Required | Create a ride, then call `/api/ai-fare` internally |
| `GET` | `/api/rides/[id]` | Required | Fetch single ride with driver info |
| `PATCH` | `/api/rides/[id]` | Required | Update ride status (currently only `cancelled` from `requested`) |
| `GET` | `/api/drivers` | Required | List all available drivers |
| `POST` | `/api/ai-fare` | None | Call OpenAI for fare estimate + priority + reason |

---

## Known Limitations (Production Fixes)

1. **RLS disabled** — Row Level Security is off on all tables. Before going to production, enable RLS and add policies so users can only read/write their own rows.
2. **No real driver assignment** — Driver assignment is a UI placeholder. In production, add a background job or webhook that assigns an available driver when a ride is created.
3. **No real-time updates** — Ride status doesn't update live. In production, use Supabase Realtime subscriptions on the ride detail and home pages.
4. **AI fare not validated** — OpenAI could return unexpected values. In production, add Zod parsing and fallback values.
5. **No payment flow** — `fare_estimate` is display only. In production, wire Stripe for payment capture.
6. **No email confirmation** — Supabase email confirmation is not enforced. Enable it in the Supabase Auth dashboard for production.
7. **No rate limiting** — `/api/ai-fare` and `/api/rides` have no rate limiting. Add middleware or use Upstash Ratelimit in production.
8. **No error boundaries** — Pages don't have `error.tsx` files. Add them for graceful error recovery.
9. **Single region** — Supabase project is single-region. For a global product, use edge functions and a read replica strategy.
10. **Fare stored as entered** — The AI fare is stored at booking time and never updated. In production, recalculate on dispatch.

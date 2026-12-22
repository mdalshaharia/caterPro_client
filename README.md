# CaterPro — Catering Service Management Platform

CaterPro connects customers with professional catering businesses. Customers explore catering
packages with full menus and transparent per-person pricing, submit booking requests, track
events, and pay the full amount online only after the catering service is completed.
Catering managers publish packages and manage requests/events from their own dashboard;
admins manage users, categories, packages, bookings, and transactions platform-wide.

- **Live URL:** _add after deployment (see Deployment below)_
- **Server repo:** https://github.com/mdalshaharia/caterPro_server

## Key features

- Role-based accounts (Customer / Catering Manager / Admin) with BetterAuth: email/password + Google sign-in, JWT-secured APIs, server-side RBAC
- Catering packages with embedded menu items; public search, category/price filters, sorting, pagination (all server-side)
- Booking lifecycle: request → manager accept/reject → preparation → in progress → completed; totals always calculated on the server (`pricePerPerson × guests`)
- Pay-after-completion payments via Stripe Checkout - full amount only, verified server-side (session retrieval + signed webhook), duplicate-payment protection
- Aggregation-backed dashboards (totals, monthly revenue, status distribution, popular packages) with charts
- Reviews on completed events + dynamic testimonials
- **CaterPro Assistant** — AI chat (Gemini, key kept server-side) grounded in live package data, short specific replies
- In-app notification bell on all dashboards (booking/payment events for customers & managers; booking-report alerts for admins)

## Tech stack & npm packages

- **Client:** next, react, react-dom, better-auth, tailwindcss, framer-motion, recharts, lucide-react, sonner, clsx, tailwind-merge
- **Server:** express, better-auth (+ @better-auth/mongo-adapter), mongodb, jose, zod, cors, dotenv

## Run locally

```bash
# Server — see the server repo README (needs .env with MONGODB_URI etc.), then:
npm run dev        # http://localhost:5000

# Client:
copy .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm install
npm run dev                    # http://localhost:3000
```

Seed the first admin from the server folder: set `ADMIN_*` in `server/.env`, then `npm run seed:admin`.
Admins then authorize catering managers by promoting customers (Admin → Customers).

## Environment (client)

| Variable | Notes |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the server API, e.g. `https://caterpro-server.onrender.com/api` |
| `NEXT_PUBLIC_SITE_URL` | Public client URL used for metadata/OG (defaults to `http://localhost:3000`) |

## Deployment

Recommended: Vercel (client) + Render/Railway (server) + MongoDB Atlas.

1. **Atlas:** create database `caterpro` and a DB user; use its URI as `MONGODB_URI` (with `/caterpro` db name).
2. **Server:** deploy `caterPro_server` with start command `npm start`. Set all server env vars from its README `.env.example` — importantly `BETTER_AUTH_URL` = the server’s public URL and `CLIENT_URLS` = the client’s public URL. Seed the admin (`npm run seed:admin` with prod env).
3. **Google OAuth:** add redirect URI `<BETTER_AUTH_URL>/api/auth/callback/google` in Google Console.
4. **Payments:** set Stripe test (or live) keys on the server (`STRIPE_SECRET_KEY`); return URLs are built automatically from `BETTER_AUTH_URL`, and `STRIPE_WEBHOOK_SECRET` optionally enables the webhook endpoint.
5. **Client:** deploy `caterPro_client` on Vercel with `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL` set to the production URLs.

Post-deploy smoke checks: home/featured packages load, refresh on a private dashboard route stays logged in, register/login + Google work, wrong-role access is denied, and a sandbox payment completes end-to-end (initiate → gateway → Paid).

## Admin credentials

- **Admin email:** _set via `ADMIN_EMAIL` when seeding (see server README)_
- **Admin password:** _set via `ADMIN_PASSWORD` when seeding — never commit real credentials_

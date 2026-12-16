# MentorLagbe Server

Backend REST API for **MentorLagbe**, a tuition finder and tutor–student matching platform built with Express 5, MongoDB, BetterAuth, JWT, and Stripe.

- **Live API URL:** `https://your-server-domain.vercel.app`
- **Live Client URL:** `https://your-client-domain.vercel.app`

## Admin Credentials (Seeded Demo)

- **Email:** `admin@mentorlagbe.com`
- **Password:** `<SEED_DEMO_PASSWORD>` (defaults to `Mentor@2026` when running `npm run seed` locally; override via `SEED_DEMO_PASSWORD` in `.env` for non-local use)

## Core Features

- **Authentication & RBAC:** BetterAuth (email/password + MongoDB adapter) with cross-domain cookie support, session-to-JWT exchange (`GET /api/jwt`), and role verification middlewares (`verifyToken`, `verifyStudent`, `verifyTutor`, `verifyAdmin`, `verifyStudentOrTutor`) that re-check roles against MongoDB `users`.
- **Tuition Discovery:** Public browsing with escaped regex search (`title`/`subject`), filters (`subject`, `classLevel`, `mode`), pagination, latest tuitions, distinct filter values, and public reviews with average ratings.
- **Tutor Dashboard API:** Create/edit/delete/toggle tuitions (`free` plan capped at 2 posts, `pro` unlimited), view applicants, accept/reject applications, and tutor stats.
- **Student Dashboard API:** Apply to approved active tuitions (unique compound index prevents duplicates), withdraw pending applications, manage bookmarks (`free` max 5, `pro` unlimited), submit/update reviews after acceptance, and student stats.
- **Admin Moderation API:** User management & role updates (with self-demotion guard), tuition approval/rejection, payment history, and platform overview stats.
- **Stripe Pro Upgrades:** Checkout sessions (`$15` Pro Tutor / `$10` Pro Student), session verification, and idempotent raw-body webhook handling.

## Packages Used

| Package | Purpose |
| --- | --- |
| `express` | HTTP server, routing, raw/JSON body parsing, error handling |
| `mongodb` | Native MongoDB driver with serverless-safe client caching |
| `better-auth` | Email/password authentication, session management, MongoDB adapter |
| `jsonwebtoken` | 7-day JWT signing and Bearer token verification |
| `stripe` | Checkout session creation, retrieval, and webhook verification |
| `cors` | Cross-origin resource sharing with credentials for deployed client |
| `dotenv` | Environment variable loading |

## Environment Variables

Copy `.env.example` to `.env` and fill in values:

| Variable | Description |
| --- | --- |
| `PORT` | Server port (default `5000`) |
| `MONGODB_URI` | MongoDB connection string |
| `MONGODB_DB` | Optional database name override (otherwise parsed from URI or `mentor-lagbe-server`) |
| `CLIENT_URL` | Allowed client origin(s), comma-separated for multiple domains |
| `BETTER_AUTH_SECRET` | Secret key used by BetterAuth |
| `BETTER_AUTH_URL` | Public base URL of this server |
| `JWT_SECRET` | Secret key for signing/verifying 7-day Bearer JWTs |
| `STRIPE_SECRET_KEY` | Stripe secret API key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `SEED_DEMO_PASSWORD` | Optional password override used by `npm run seed` |

## Setup, Run & Seed

```bash
npm install
cp .env.example .env
npm run dev      # development with node --watch
npm start        # production start
npm run seed     # idempotent seed (1 admin, 4 tutors, 4 students, 17 tuitions, 10 applications, 4 reviews)
```

### Vercel Deployment

- `vercel.json` rewrites all routes to `api/index.js`, which exports the Express `app` as the serverless handler.
- Set `NODE_ENV=production`, `CLIENT_URL`, `BETTER_AUTH_URL`, and all secrets in Vercel Project Environment Variables.

## API Summary

Base URL: `{API_URL}/api` (`Authorization: Bearer <jwt>` for protected routes).

- **Health & Auth:** `GET /` | `GET /api/health` | `ALL /api/auth/*` | `GET /api/jwt`
- **Users:** `GET /api/users/me` | `PATCH /api/users/me`
- **Public Tuitions:** `GET /api/tuitions` | `GET /api/tuitions/latest` | `GET /api/tuitions/filters` | `GET /api/tuitions/:id` | `GET /api/tuitions/:id/reviews`
- **Tutor (`verifyTutor`):** `GET /api/tutor/stats` | `POST /api/tutor/tuitions` | `GET /api/tutor/tuitions` | `PATCH /api/tutor/tuitions/:id` | `DELETE /api/tutor/tuitions/:id` | `PATCH /api/tutor/tuitions/:id/toggle` | `GET /api/tutor/applicants` | `PATCH /api/tutor/applications/:id/status`
- **Student (`verifyStudent`):** `GET /api/student/stats` | `POST /api/student/applications` | `GET /api/student/applications` | `DELETE /api/student/applications/:id` | `GET /api/student/bookmarks` | `POST /api/student/bookmarks/:tuitionId` | `DELETE /api/student/bookmarks/:tuitionId` | `POST /api/student/tuitions/:id/reviews`
- **Admin (`verifyAdmin`):** `GET /api/admin/stats` | `GET /api/admin/payments` | `GET /api/admin/users` | `PATCH /api/admin/users/:id/role` | `GET /api/admin/tuitions` | `PATCH /api/admin/tuitions/:id/status`
- **Payments:** `POST /api/payments/checkout` (`verifyStudentOrTutor`) | `POST /api/payments/verify` (`verifyToken`) | `POST /api/payments/webhook` (Stripe raw body)

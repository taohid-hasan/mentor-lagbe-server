# MentorLagbe [SERVER] - Agent Handoff

## Project (short)
Tuition finder platform. Roles: student, tutor, admin. Plans: free, pro (Stripe).
Client: Next.js App Router + TypeScript + shadcn/ui + BetterAuth + sonner.
Server (separate repo): Express + MongoDB (collections: users, tuitions, applications, payments).
API base URL comes from NEXT_PUBLIC_API_URL.

## Rules (follow strictly)
1. Read ONLY this file first. Do not scan the whole repo. Open only files you need.
2. Do exactly ONE unchecked task from the checklist below, then STOP.
3. After the task: run `npm run build` (or `npm run lint` if build is slow). Fix errors.
4. Then run: `git add -A` and `git commit -m "<type>: <short message>"`.
   Types: feat, fix, style, refactor, chore, docs. Never commit .env files.
5. Tick the task in the checklist, update "Session Notes", commit that too (docs: update handoff).
6. Do NOT push. Do NOT run `/init`. Do NOT rewrite existing working files.
7. Keep replies short. No long explanations. No repeating code back to me.
8. Secrets only in .env.local (client) / .env (server). Never hardcode keys.
9. UI: one consistent theme, same button style, same heading style, equal-height cards, fully responsive.
10. Use sonner toasts for every submit / CRUD / auth action. Add loading + error states.

## Session Notes (latest first)
- S15: Hardened production config (`trust proxy` and explicit CORS methods/headers in `src/app.js`, trailing-slash normalization and `VERCEL_URL` fallback in `src/config/env.js`, `VERCEL` cookie guard in `src/config/auth.js`, conditional listen + default export in `index.js`), added Vercel serverless handler (`api/index.js`, `vercel.json`), wrote `README.md`, and audited all route role guards + cold-start/404/bad-JSON/CORS responses.
- Support (client C21): `src/controllers/tuitions.controller.js` now attaches additive `tutorPlan: "pro" | "free"` to `GET /api/tuitions`, `GET /api/tuitions/latest` and `GET /api/tuitions/:id` via `attachTutorPlans()` (looks up `users` by the tuition's `tutorEmail`, defaults to `"free"`; `formatTuition` output otherwise unchanged). Lets the client render the Verified Pro tutor badge on cards/details. Verified via live API (`tutorPlan` present for seeded pro + free tutors). No server checklist task ticked (supports client C21).
- S14: Added idempotent `scripts/seed.js` (`npm run seed` in `package.json`) using BetterAuth `signUpEmail` + direct role/plan sync: 1 admin (`pro`), 4 tutors (3 `pro`, 1 `free`), 4 students (1 `pro`, 3 `free`), 17 tuitions (14 approved+active across Math, Physics, Chemistry, Programming, IELTS, English, Biology, ICT + 2 pending + 1 rejected), 10 sample applications, and 4 reviews. Verified idempotency across two runs and BetterAuth sign-in.
- S13: Added tuition reviews (`src/controllers/reviews.controller.js`, `src/utils/reviews.js`, `src/controllers/tuitions.controller.js`, `src/routes/{student,tuitions}.routes.js`) stored in `tuitions.reviews[]`: `POST /api/student/tuitions/:id/reviews` (accepted application required, `rating` 1-5 + `feedback`, one review per student—updates if exists), `GET /api/tuitions/:id/reviews` (public), and `averageRating` + `reviewCount` included in `GET /api/tuitions/:id`. Verified all 9 cases.
- S12: Added student bookmarks (`src/controllers/bookmarks.controller.js`, `src/routes/student.routes.js`) stored in `users.bookmarks`: `POST /api/student/bookmarks/:tuitionId` (approved+active check, no duplicates -> `409`, free plan max 5 -> `403`, pro unlimited), `DELETE /api/student/bookmarks/:tuitionId`, and `GET /api/student/bookmarks` (returns full tuition docs). Verified all 9 cases.
- S11: Added stats & admin payments endpoints (`src/controllers/stats.controller.js`, `getAdminPayments` in `src/controllers/payments.controller.js`, wired into `src/routes/{student,tutor,admin}.routes.js`): `GET /api/student/stats` (`totalApplied`, `accepted`, `pending`, `plan`), `GET /api/tutor/stats` (`totalTuitions`, `activeApproved`, `totalApplicants`, `plan`), `GET /api/admin/stats` (`totalUsers`, `totalTutors`, `pendingTuitions`, `approvedTuitions`, `totalRevenue`), and `GET /api/admin/payments` (newest first). Verified all role guards and aggregations.
- S10: Added Stripe payments (`src/controllers/payments.controller.js`, `src/routes/payments.routes.js`, unique index `{ stripeSessionId: 1 }` in `src/utils/ensureIndexes.js`, `verifyStudentOrTutor` in `src/middlewares/auth.middleware.js`): `POST /api/payments/checkout` (tutor 1500c `"Pro Tutor"`, student 1000c `"Pro Student"`, rejects admin & existing `pro`), `POST /api/payments/verify`, and `POST /api/payments/webhook` (`express.raw` mounted before `express.json()` in `src/app.js`), sharing `fulfillCheckoutSession` to idempotently insert `payments` and set `users.plan = "pro"`. Verified all 9 cases.
- S9: Added Applications API (`src/controllers/applications.controller.js`, `src/routes/student.routes.js`, `src/routes/tutor.routes.js`, unique compound index `{ tuitionId: 1, studentEmail: 1 }` in `src/utils/ensureIndexes.js`): `POST /api/student/applications` (approved+active check, copies tuition/student fields, `409` duplicate block), `GET /api/student/applications`, `DELETE /api/student/applications/:id` (pending only), `GET /api/tutor/applicants`, and `PATCH /api/tutor/applications/:id/status` (`accepted|rejected`, scoped by `tutorEmail`). Verified all 13 cases.
- S8: Added Admin tuitions API (`src/controllers/adminTuitions.controller.js`, `src/routes/admin.routes.js`): `GET /api/admin/tuitions` (all tuitions sorted newest first, optional `?status=pending|approved|rejected` filter) and `PATCH /api/admin/tuitions/:id/status` (`approved|rejected` validation, ObjectId validation). Verified all 403/400/404/200 cases.
- S7: Added Tutor tuitions API (`src/controllers/tutorTuitions.controller.js`, `src/routes/tutor.routes.js`, `name` added to `req.user` in `src/middlewares/auth.middleware.js`): `POST /api/tutor/tuitions` (field validation, `Online|Offline` mode, `tutorName`/`tutorEmail`, `approvalStatus: "pending"`, `isActive: true`, free plan max 2 limit returning `403`, pro unlimited), `GET /api/tutor/tuitions`, `PATCH /api/tutor/tuitions/:id` (blocks changing `approvalStatus`), `DELETE /api/tutor/tuitions/:id`, and `PATCH /api/tutor/tuitions/:id/toggle` (flips `isActive`), all scoped by `tutorEmail`. Verified all cases.
- S6: Added public tuitions API (`src/controllers/tuitions.controller.js`, `src/routes/tuitions.routes.js`, `src/utils/ensureIndexes.js`, `escapeRegex` in `src/utils/validation.js`): `GET /api/tuitions` (regex-escaped `search` on title/subject, `subject`/`classLevel`/`mode` filters, `page`/`limit` default 9, `{ items, total, page, pages }`), `GET /api/tuitions/latest` (6), `GET /api/tuitions/filters` (`subjects`, `classLevels`), and `GET /api/tuitions/:id` (`approved` + `isActive`, ObjectId validation) with `tuitions` indexes. Verified all cases.
- S5: Added Users API (`src/controllers/users.controller.js`, `src/routes/users.routes.js`, `src/routes/admin.routes.js`, `src/utils/validation.js`): `GET /api/users/me`, `PATCH /api/users/me` (allowlist `name`, `phone`, `bio`, `image`), `GET /api/admin/users`, and `PATCH /api/admin/users/:id/role` (`student|tutor|admin`, ObjectId validation, blocks admin self-demotion). Verified all 401/403/400/404/200 cases.
- S4: Added `GET /api/jwt` (`src/controllers/auth.controller.js`) reading BetterAuth session via `auth.api.getSession({ headers: fromNodeHeaders(req.headers) })` and signing a 7d JWT (`id`, `email`, `role`) with `JWT_SECRET`, plus `verifyToken`, `verifyStudent`, `verifyTutor`, `verifyAdmin` in `src/middlewares/auth.middleware.js` (re-checking role in DB `users` collection by email) and `GET /api/protected-test`. Verified 401/403/200 flows.
- S3: Configured BetterAuth in `src/config/auth.js` with `mongodbAdapter` (`user.modelName: "users"`), email+password enabled, `additionalFields` (`role`, `phone`, `bio`, `plan`), `databaseHooks.user.create.before` forcing `role` to `student` unless `tutor` (never `admin`) and `plan` to `free`, `trustedOrigins` from `CLIENT_URL`, production cross-domain cookies (`sameSite: "none"`, `secure: true`), and mounted `toNodeHandler` at `/api/auth/*splat` before `express.json()` in `src/app.js`. Verified sign-up (`tutor` & `admin`->`student`) and sign-in via `curl`.
- S2: Added `src/config/db.js` with `globalThis`-cached reusable `MongoClient`, connect-on-first-request (`connectDB`, `ensureDbConnection`), ping verification, and collection helpers (`getCollection`, `getUsersCollection`, `getTuitionsCollection`, `getApplicationsCollection`, `getPaymentsCollection`). Verified MongoDB ping (`{ ok: 1 }`).
- S1: Set up `src/{config,routes,middlewares,controllers,utils}` and `src/app.js`, updated `index.js` entry (preserving `/test` and `/facilities`), configured `dotenv`, `cors` (`CLIENT_URL`, `credentials: true`), `GET /` health route, 404 JSON + global error handlers, `.env.example`, `.gitignore` (`!.env.example`), and `dev`/`start` scripts.

## Checklist
- [x] S1  Inspect package.json/folder. Set up structure: src/{config,routes,middlewares,controllers,utils}, app entry, dotenv, cors (allow CLIENT_URL, credentials), health route GET /. Add .env.example.
- [x] S2  MongoDB connection helper (reuse single client, works on serverless/Vercel). Export getCollection helpers for users, tuitions, applications, payments. Test ping.
- [x] S3  BetterAuth on server with MongoDB adapter. Email+password. Extra user fields: role (student|tutor, default student), phone, bio, plan (default free). Mount handler at /api/auth/*.
- [x] S4  JWT: endpoint that verifies the BetterAuth session and returns a signed JWT (email, role). Middlewares: verifyToken, verifyStudent, verifyTutor, verifyAdmin.
- [x] S5  Users API: GET /users/me, PATCH /users/me (name, phone, bio, image). Admin: GET /users, PATCH /users/:id/role.
- [x] S6  Tuitions public API: GET /tuitions with server-side search (title/subject), filters (subject, classLevel, mode), pagination (skip/limit) only approved + isActive. GET /tuitions/:id. GET /tuitions/latest (6).
- [x] S7  Tutor tuitions API (verifyTutor): POST (free plan max 2, status pending, isActive true), GET mine, PATCH, DELETE, PATCH toggle active.
- [x] S8  Admin tuitions API (verifyAdmin): GET all, PATCH approvalStatus approved/rejected.
- [x] S9  Applications API: student POST (block duplicate tuitionId+studentEmail), GET mine, DELETE if pending. Tutor: GET applicants, PATCH status accepted/rejected.
- [x] S10 Stripe: POST /payments/create-checkout-session (tutor $15, student $10), POST /payments/verify (session_id) + webhook. Insert payments doc, set users.plan='pro'. No duplicate insert for same session.
- [x] S11 Stats endpoints: student overview, tutor overview, admin overview (users, tutors, pending vs approved, revenue). Admin GET /payments.
- [x] S12 Bookmarks (free max 5, pro unlimited): add/remove/list. Add to users or separate field, keep 4 collections only.
- [x] S13 Reviews/ratings for accepted students (1-5 + feedback), stored inside tuitions or applications.
- [x] S14 Seed script (scripts/seed.js): 3 tutors, 1 admin, 12+ approved tuitions across Math, Physics, Programming, IELTS, English, Chemistry etc, sample applications. Idempotent.
- [x] S15 Production hardening: CORS for deployed client, error handler, 404 JSON, vercel.json if needed, README (purpose, features, packages, env list, admin creds).

## API Contract (source of truth, do not rename)
Base: {API_URL}/api. Auth header for protected routes: `Authorization: Bearer <jwt>`.
Auth: BetterAuth at /api/auth/* (cookie session). GET /api/jwt -> { token } (needs session).
Users: GET/PATCH /users/me | GET /admin/users | PATCH /admin/users/:id/role
Public tuitions: GET /tuitions?search=&subject=&classLevel=&mode=&page=1&limit=9 -> { items,total,page,pages }
  GET /tuitions/latest (6) | GET /tuitions/filters (distinct subjects, classLevels) | GET /tuitions/:id | GET /tuitions/:id/reviews
Tutor (verifyTutor): POST/GET /tutor/tuitions | PATCH/DELETE /tutor/tuitions/:id | PATCH /tutor/tuitions/:id/toggle
  GET /tutor/applicants | PATCH /tutor/applications/:id/status | GET /tutor/stats
Student (verifyStudent): POST/GET /student/applications | DELETE /student/applications/:id (pending only) | GET /student/stats
  GET /student/bookmarks | POST/DELETE /student/bookmarks/:tuitionId | POST /student/tuitions/:id/reviews
Admin (verifyAdmin): GET /admin/tuitions | PATCH /admin/tuitions/:id/status | GET /admin/payments | GET /admin/stats
Payments: POST /payments/checkout (plan from user role) | POST /payments/verify {sessionId} | POST /payments/webhook (raw body)
Only 4 collections: users (bookmarks[] inside), tuitions (reviews[] inside), applications, payments.
Errors: JSON { message }. Status codes: 401 no token, 403 wrong role, 404, 409 duplicate, 402/403 plan limit.
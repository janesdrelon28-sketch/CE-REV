# CELE MASTERY v2.0 — Commercial Civil Engineering Board Exam Review Platform

A production-ready Next.js (App Router), TypeScript, Tailwind CSS v4, KaTeX, and Recharts learning platform built for the **Philippine Civil Engineering Licensure Examination (PRC CELE)** — operating on a **One-Time Payment · Lifetime Access** business model with **zero recurring AI API costs**.

## Verified PRC CELE Coverage (PRC Resolution No. 1 s. 2026)
- **PSAD (35%)**: Principles of Structural Analysis and Design — Day 1 (6 hrs)
- **MSTC (35%)**: Applied Mathematics, Surveying, Transportation & Construction — Day 2 AM (5 hrs)
- **HGE (30%)**: Hydraulics and Principles of Geotechnical Engineering — Day 2 PM (4 hrs)
- **Passing Criteria**: General Weighted Average (GWA) ≥ 70%, with no rating below 50% in any subject.

## Quick Start (Local Development)

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Automated Verification Tests (23 Tests)

```bash
npm test
```

- **19 Engineering Benchmark Tests**: Structural, Hydraulics, Geotechnical, Surveying, Transportation/Construction, Mathematics, and Unit Conversions.
- **4 Lifetime Licensing & Security Tests**: Cryptographic code uniqueness, salted SHA-256 hash-only storage, one-time account binding, device limit enforcement, immediate revocation checks, HMAC-SHA256 tamper rejection, and brute-force rate limiting.

## Lifetime Licensing & Administrator Console
- **Student Activation**: `/activate` — One-time redemption bound to student email with configurable device limits (default 2 devices) and signed `HttpOnly` session cookies.
- **Admin Dashboard**: `/admin` — Authenticated via `ADMIN_ACCESS_SECRET` (server-side `timingSafeEqual`). Supports single/bulk code generation, CSV export, device resets, immediate license revocation, Announcements CMS, Reviewer PDF CMS, and Security Audit Logs.

## Database Migrations (Supabase / PostgreSQL)
Run in order in Supabase SQL Editor:
1. [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql)
2. [`supabase/migrations/002_lifetime_licensing_and_cms.sql`](supabase/migrations/002_lifetime_licensing_and_cms.sql)

## Deploying to Netlify
1. Push to GitHub and connect in Netlify (`netlify.toml` is pre-configured with `@netlify/plugin-nextjs` and Node 22).
2. Set `SESSION_SECRET`, `LICENSE_HASH_SECRET`, and `ADMIN_ACCESS_SECRET` in **Netlify → Environment Variables** (plus optional Supabase keys).
3. Deploy!

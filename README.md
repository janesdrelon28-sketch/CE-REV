# CELE MASTERY — Complete Civil Engineering Board Exam Review Platform

A full-stack Next.js (App Router), TypeScript, Tailwind CSS v4, KaTeX, Recharts, and PWA learning ecosystem built for the **Philippine Civil Engineering Licensure Examination (PRC CELE)**.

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

Open `http://localhost:3000`. The application works immediately out-of-the-box with offline-first local persistence, and upgrades seamlessly when Supabase, Google Drive OAuth, and AI provider keys are added to `.env.local`.

## Running Engineering Accuracy Tests

```bash
npm test
```

Runs 19 automated Vitest benchmark tests validating Mathematics, Surveying, Structural (Beam SFD/BMD/Deflection, Mohr's Circle, Euler Buckling, NSCP 2015 RC Flexure), Hydraulics (Darcy-Weisbach, Manning, Pump Power), Geotechnical (Soil Phase, Consolidation, Rankine), Transportation/Construction (AASHTO SSD, DPWH Concrete Mix), and Unit Conversions.

## Google Drive Integration (`CELE MASTER REVIEWER`)

Primary Drive Folder ID: `14lS1Exx2hfv8EjHYlg2_njpSQuAj2y5l`

To recursively inventory, download, deduplicate (SHA-256), classify into MSTC/HGE/PSAD, and refresh `data/drive-inventory.json`:

```bash
npm run drive:sync
```

You can also upload PDFs, text files, and reviewers directly in **My Materials** (`/materials`) with embedded PDF viewing.

## Database Setup (Supabase / PostgreSQL)
Apply [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) in the Supabase SQL Editor, then configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` or Netlify.

## Deploying to Netlify
1. Push this repository to GitHub/GitLab.
2. Create a new Netlify site pointing to the repository (`netlify.toml` is pre-configured with `@netlify/plugin-nextjs`, Node 22, and PWA headers).
3. Add optional environment variables from `.env.example` in **Netlify → Site Configuration → Environment Variables** (`GEMINI_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`).
4. Deploy!

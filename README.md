# ExamFlow (Academiax)

An online exam platform: instructors author exams, students sit them in a
server-authoritative session, and admins manage users, payments and audit
logs. Built as a portfolio project, deployable to Vercel in minutes.

**Live demo:** https://examflow-app.vercel.app

## What it does

- **Three role dashboards** — Super Admin, Instructor, Student — each with its
  own navigation, plus a dedicated exam-taking flow.
- **Exam authoring** — create and edit exams, manage a question bank, schedule
  exams, and review results and analytics.
- **Server-authoritative exams** — the timer derives from the session deadline
  and scoring happens on submit; answer keys are never sent to the exam-taking
  client.
- **Four languages** — English, Arabic (full RTL), French, German — via a
  JSON translation hook; no hard-coded user-facing strings.
- **Three themes** — light, dark, and Classic (black-and-white "answer sheet"),
  which is the default for first-time visitors.
- **Rich content** — Tiptap rich-text editing, drag-and-drop question ordering,
  charts, tables, and a notification centre.

## Stack

Next.js 16.2.9 (App Router, webpack) · React 19 · Tailwind CSS 4 · Radix UI ·
Zustand · React Hook Form + Zod · TanStack Query/Table · Supabase ·
Vitest + Testing Library · ESLint 9 · TypeScript 5.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Useful commands:

```bash
npm test           # unit tests (Vitest)
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm run build      # production build
npm run check      # lint + typecheck + tests + build (what CI runs)
```

## Data source: mock or Supabase

Copy `.env.example` to `.env.local`. Only three `NEXT_PUBLIC_*` variables exist,
and they are compiled into the browser bundle — never put a service-role key,
database password, or LLM provider key in them.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_DATA_SOURCE` | `mock` (default, in-memory demo data) or `supabase` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (only for `supabase` mode) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key (only for `supabase` mode) |

Without Supabase variables the deployed site runs in **mock mode**. In mock mode
the login page offers one-click demo accounts (no password):

- Super Admin — `admin@examflow.com`
- Instructor — `instructor@acme.com`
- Student — `student1@example.com`

In Supabase mode, authentication is real (Supabase Auth), route guards apply
per role, and Row Level Security is the security boundary — client-side guards
are navigation only.

## Deploy on Vercel

Import the repo in Vercel, keep the defaults (`next build --webpack`), and set
the three variables above if you want Supabase mode; leave them unset for the
mock demo. No `vercel.json` is needed.

## Security

- Security headers in `next.config.ts`: Content-Security-Policy,
  `X-Frame-Options: SAMEORIGIN`, HSTS, `nosniff`, Referrer-Policy,
  Permissions-Policy; `X-Powered-By` is disabled.
- `Input` and `Textarea` sanitise values by default (`src/lib/security.ts`).
- No secrets in the repo and no `.env` committed; CI builds against mock data
  and needs no secrets.
- The data layer is a single seam (`src/services`): app code never imports
  mocks, adapters, or the Supabase client directly, and tests enforce this.

## Project structure

```
src/app/(marketing|auth|dashboard)/   # routes; dashboards per role + exam-taking
src/components/ui|shared|layouts/     # primitives, composed pieces, shells
src/services/                         # data seam: mock + Supabase adapters
src/i18n/locales/{en,ar,fr,de}.json   # translations
src/store/  src/lib/  src/types/      # Zustand stores, helpers, shared types
docs/integration/                     # API contract, runbook, Supabase contract
```

## Status and known gaps

- **Live site:** https://examflow-app.vercel.app — verified live 2026-11-30 13:44 +03 (the ExamFlow landing page loads). The previous `academiax-khaki.vercel.app` URL returns Vercel `404 DEPLOYMENT_NOT_FOUND` because that domain was removed from the Vercel project on 2026-11-30 — the deployment itself was never down, so do not share the old khaki link.
- Supabase integration is merged (`feat/supabase-integration`): real auth,
  role route guards, and server-authoritative exam flow.
- **Domain:** `examflow-app.vercel.app` is the production domain, set in Vercel Dashboard → Academiax → Settings → Domains on 2026-11-30, replacing the removed `academiax-khaki.vercel.app`.
- **Dependencies:** `npm audit` has not yet been verified from this
  environment (the npm audit endpoint is unreachable here); run it from a
  machine with registry access before presenting the project as fully audited.
- Some dashboard pages still render static or hard-coded values in mock mode
  (see `docs/integration/01-audit.md` for the original readiness audit, dated
  2026-11-11 — several of its blockers were resolved by the Supabase merge).

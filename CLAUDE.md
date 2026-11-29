# ExamFlow

Online exam platform. Next.js 16 (App Router, webpack), React 19, Tailwind v4, Radix, zustand. Backend is Supabase, called from the browser with supabase-js; `NEXT_PUBLIC_DATA_SOURCE=mock|supabase` picks the adapter (mock by default). Contract: `docs/integration/05-supabase-contract.md`.

## Working style

- Be brief. Lead with the result; no recap of what was asked, no closing offers.
- Make the change, then verify it. Do not write plans or analysis docs unless asked.
- Read only the files a task needs. Use Grep/Glob before opening files; do not re-read files already in context.
- Keep diffs small. Do not refactor, rename or reformat code outside the task.
- Never commit or push unless asked. The tree usually has uncommitted work: do not discard it.
- Ask only when a decision is genuinely the user's; otherwise pick the conventional option and say so in one line.

## Commands

- Shell: use PowerShell. Git Bash cannot fork on this machine.
- `npm run dev` · `npm test` · `npm run lint` · `npm run typecheck` · `npm run check` (all four plus build; what CI runs). All must stay green: lint has 0 errors, warnings are fine.
- Playwright has no bundled browser: launch with `chromium.launch({ channel: "msedge" })`.
- Never read, print or commit `.env`.

## Layout

- `src/app/(marketing|auth|dashboard)/` routes; dashboards are per role: `admin/`, `instructor/`, `student/`, plus `exam-taking/`.
- `src/components/ui/` primitives · `shared/` composed pieces · `layouts/` shells.
- `src/i18n/locales/{en,ar,fr,de}.json` copy · `src/store/` zustand · `src/constants/` nav, plans.
- `src/services/`: `types.ts` interfaces · `index.ts` adapter switch · `mock-service.ts`, `mock-sessions.ts` · `supabase/` · `mappers.ts` dates · `errors.ts`.
- `src/lib/supabase.ts` the only client · `src/types/db.ts` database types (replace with `supabase gen types`).

## Data access

- App code imports data only from `@/services`. Never import `@/mocks`, an adapter, or `@/lib/supabase` outside `src/services` (tests enforce this).
- A new data need = method on an interface in `types.ts`, implemented in both adapters. Mock mode must keep working.
- Timestamps are `Date` in the app and strings on the wire; convert in the adapter with `mappers.ts`. Format with `format.date` / `format.dateTime` from `useTranslation`.
- Exams are server-authoritative: students use `examSessionService` (no answer keys in its types), the timer derives from `session.deadlineAt`, scoring comes from `submitSession`. Never grade or keep time in the browser.
- No secrets in the front end: only the three `NEXT_PUBLIC_*` variables in `.env.example`. AI goes through `aiService` (Edge Function).
- Route guards (`ProtectedRoute`, `RoleRoute`) are navigation only; RLS is the security boundary.

## Design system ("the answer sheet")

Tokens live in `src/app/globals.css`; fonts are wired in `src/app/layout.tsx`.

- Colour: use semantic tokens only (`bg-card`, `text-muted-foreground`, `bg-primary`, `text-success`, `bg-ink`, `border`). No hex values, no Tailwind palette colours (`blue-500`), no gradients.
- Roles: ink blue = primary and actions; red (`destructive`) = errors and examiner marks; green = pass; amber = warning; `highlight` = one highlighter stroke per page at most.
- Type: `h1`/`h2` are automatically the display serif; use `font-display` for other titles and big numerals, default sans for UI, `font-mono` for timers, scores and question numbers. Add `figures` to any number that counts or changes.
- Headings: `font-medium` or `font-semibold` with `tracking-tight`, not `font-bold`.
- Surfaces: `Card` or `rounded-xl border bg-card shadow-[var(--shadow-card)]`; raised items use `--shadow-lift`.
- Motifs, used sparingly: `paper-ruled` (decorative, `aria-hidden` layer), `mark-highlight`, `rise-in`, `draw-stroke`, `<AnswerSheet />`, `<Brand />` / `<BrandMark />` (never the lucide `GraduationCap` as a logo).
- Every theme must work: light, dark and `classic` (black and white). Check light and dark at least.

## Rules that are easy to break

- Copy: no hard-coded user-facing strings. Add the key to all four locale files and read it with `useTranslation()`.
- RTL: logical utilities only (`ms-`/`me-`/`ps-`/`pe-`/`start-`/`end-`/`text-start`). Flip directional icons with `rtl:-scale-x-100`. Wrap numbers, emails and code in `dir-ltr`.
- Responsive: must hold at 320px with no horizontal scroll; `min-w-0` on flex children that hold text or tables.
- Accessibility: WCAG AA contrast, visible `focus-visible` ring, `aria-label` on icon-only buttons, `aria-hidden` on decoration. Motion must be fine with `prefers-reduced-motion` (handled globally; do not override).
- Tests pin some class names: `bg-destructive` and `h-10` (button), `bg-success/15`, `text-success`, `text-warning` (badge), `text-success`/`text-destructive` (stats card), `bg-success` (progress). Keep them.
- `Input` and `Textarea` sanitise values by default (`src/lib/security.ts`); do not bypass.

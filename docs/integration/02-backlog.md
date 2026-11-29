# 2. Remediation backlog

Front-end work, in the order it should be done. Effort is person-days for one front-end engineer and is an estimate. IDs in "Fixes" refer to `01-audit.md`. Nothing in this backlog has been implemented yet.

Total: about 33 person-days (P0 13.5, P1 14.5, P2 5).

## P0 — before integration starts

| # | Task | Fixes | Effort | Acceptance criteria |
|---|---|---|---|---|
| 1 | API client. One `src/lib/api-client.ts` wrapping `fetch`: base URL from `NEXT_PUBLIC_API_BASE_URL`, `credentials: "include"`, `X-CSRF-Token` on writes, parses `application/problem+json` into a typed `ApiError { status, code, errors, traceId }`, 401 clears the session and redirects to `/login`. | A1, A5 | 2 | Unit tests cover 200, 204, 401, 422 with field errors, 5xx and network failure. No other file calls `fetch`. |
| 2 | Service seam. Define the service interfaces once; provide `http` and `mock` implementations chosen by `NEXT_PUBLIC_API_MOCKING`. Route the three direct mock imports through it. | A1, A2 | 2 | `grep "@/mocks" src --include=*.tsx` and the two stores return nothing. With mocking off, the production bundle contains no mock data. |
| 3 | Types from the contract. Generate DTO types from `openapi.yaml` (`openapi-typescript`); timestamps become `string`; all display goes through `format.date` from `useTranslation`. | C1, C5 | 1.5 | No `Date` in API types. No `.toLocaleDateString()` on API values. Pages render when given the JSON in `samples/`. |
| 4 | Authentication. `login`, `logout`, `me`, `register`, `forgot`/`reset` against the API; session from the httpOnly cookie; store keeps the user in memory and re-reads `/auth/me` on load; localStorage no longer decides who is signed in. Role guard per route group plus a redirect in `proxy.ts`. | S1–S4, S6 | 3 | Wrong password is rejected. A student requesting `/admin/users` is redirected and the API returns 403. Editing localStorage does not change access. Demo cards absent when `NEXT_PUBLIC_APP_ENV=production`. |
| 5 | Exam attempt flow. Start or resume via `POST /exams/{id}/attempts`; render `QuestionPublic`; countdown to `expiresAt` corrected by `serverTime`; debounced autosave; submit with `Idempotency-Key`; results from `GET /attempts/{id}/result`. | C2, C3, C4 | 4 | Reloading mid-exam restores answers, flags and the remaining time. No answer key in any response a student receives. Double-clicking submit creates one submission. Submission screen counts match the exam. Expiry auto-submits. |
| 6 | Build safety and CI. Remove `ignoreBuildErrors`; fix `src/test/setup.ts` types; pipeline runs lint, `tsc --noEmit`, tests and build on every pull request. | Q1, Q2, Q4 | 1 | Pipeline is green on main and fails on a deliberate type error. |

## P1 — before staging sign-off

| # | Task | Fixes | Effort | Acceptance criteria |
|---|---|---|---|---|
| 7 | Reads on React Query; loading, empty and error states on every data page; server pagination, search and sort in `DataTable`. | A5, A6, A7 | 4 | Every list page sends `page`, `pageSize`, `search`. A failed request shows a translated message and a retry, never an endless spinner. |
| 8 | Forms with `react-hook-form` and `zod`: register, forgot/reset password, exam create and edit, profile, settings. 422 field errors map onto fields; 412 on exam edit prompts a reload. | A4, S5 | 4 | Each form performs a real request, disables while pending, and shows server field errors next to the field. |
| 9 | Static pages. Inventory the 20 dashboard pages with no data source; bind each to an endpoint or record that it stays static. Includes the three role dashboards and the results page. | A3 | 3 | Inventory table committed. No hard-coded business numbers remain in `src/app/(dashboard)`. |
| 10 | Sanitiser policy. `sanitize` off by default on `Input` and `Textarea`; keep `sanitizeUrl` for links and sanitise only where HTML is rendered. | X1 | 0.5 | Typing `<script>alert(1)</script>` into a coding answer is sent unchanged and rendered as text. Existing security tests updated to the new policy. |
| 11 | Error codes and enum labels translated in all four locales. | C7 | 1 | Every `Problem.code` in the contract and every enum value has a key in `en`, `ar`, `fr`, `de`. |
| 12 | Observability. Error reporting with release and `traceId`; web-vitals reporting; `traceId` shown on the error screen. | O1 | 1 | A forced error in staging appears in the error tracker with the backend's `X-Request-Id`. |
| 13 | Hardening. Security headers and CSP in `next.config.ts`; avatars served by the backend; LLM keys removed from the front-end `.env`. | X2, X3, X4 | 1 | Headers present on every response in staging. No request to `ui-avatars.com`. |

## P2 — before production

| # | Task | Fixes | Effort | Acceptance criteria |
|---|---|---|---|---|
| 14 | Contract and end-to-end tests. Validate mock fixtures and `samples/` against `openapi.yaml` in CI; Playwright specs for the six journeys in `03-handoff.md`. | Q3, S7 | 3 | Both suites run in CI. A contract change that breaks the UI fails the pipeline. |
| 15 | Coverage targets: 80% lines on `src/lib`, `src/store`, `src/services`, `src/hooks`; 60% overall. | Q3 | 0.5 | Thresholds enforced by `vitest --coverage` in CI. |
| 16 | Deployment artefacts with DevOps: container or platform config, per-environment variables, rollback tested once. | Q2 | 1 | Staging deploys from CI. Rollback rehearsed and timed. |
| 17 | Dependency clean-up and README. | A7, Q5 | 0.5 | No unused runtime dependency. README covers setup, env, scripts. |

## Decisions needed before P0 item 4 and 5

1. Cookie session with CSRF token (proposed) or bearer tokens.
2. Whether the UI calls the API directly (needs CORS with credentials) or through a same-origin path rewrite (proposed; simpler cookies, no CORS).
3. Whether proctoring (browser lock, copy-paste prevention) is in scope for launch (X5).

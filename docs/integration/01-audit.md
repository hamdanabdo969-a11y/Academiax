# 1. Readiness audit

Audited 2026-11-11 against the working tree (one commit plus uncommitted changes). Evidence is `path:line`. Severity: **Blocker** = integration cannot start or is unsafe without it; **High** = must be done before staging sign-off; **Medium** = before production; **Low** = tidy-up.

Not audited, because nothing exists in this repo: backend code, database, migrations, infrastructure, deployment manifests, CI, monitoring. Those rows are marked "absent" and assigned in `03-handoff.md`. No Lighthouse or bundle analysis was run.

## Summary

| Area | State | Blockers |
|---|---|---|
| Architecture / data layer | Mock only, no HTTP client, no env config | 1 |
| API contract and schemas | Types exist; three are unsafe to ship as-is | 3 |
| Authentication / authorization | Simulated; no password check, no role guard | 2 |
| Error handling | Happy path only | 0 |
| Security | Client-only controls; unused secrets in `.env` | 0 |
| Build, tests, CI/CD | 180 unit tests pass; type errors ignored at build; no CI | 0 |
| Performance | Not measured | 0 |
| Infra, deployment, DB migrations | Absent (backend/DevOps owned) | n/a |
| Observability | Absent | 0 |

Six blockers in total: A1, C1, C2, C3, S1, S2.

## Architecture and data layer

| ID | Sev | Finding | Evidence |
|---|---|---|---|
| A1 | Blocker | No HTTP client and no environment configuration. `src` contains no `fetch`, no `process.env`, no `NEXT_PUBLIC_*`. All data is in-memory mock data behind artificial delays. | `src/services/mock-service.ts:16`, whole file |
| A2 | High | The service layer is bypassed in three places that import mock data directly, so swapping the service would not reach them. | `src/store/auth-store.ts:42`, `src/store/notification-store.ts:45`, `src/app/(dashboard)/instructor/certificates/page.tsx:8` |
| A3 | High | 19 of 39 dashboard pages read from the service or mocks. The other 20 render static or hard-coded values and have no data source to swap. | `student/dashboard/page.tsx:19-31` (stats and lists), `exam-taking/[examId]/results/page.tsx:16` (score fixed at 78) |
| A4 | High | Writes are simulated or missing. Exam edit sleeps 600 ms then reports success. The new-exam wizard never calls `createExam`. The register form has no submit handler. Submitting an exam only navigates. Marking notifications read is local state. | `instructor/exams/[examId]/edit/page.tsx:79-82`, `instructor/exams/new/page.tsx`, `(auth)/register/page.tsx:16`, `exam-taking/[examId]/submission/page.tsx:60`, `store/notification-store.ts:30` |
| A5 | Medium | No failure path. Calls are `.then()` with no `catch`, no retry, no per-page error or empty state; a rejected request leaves a permanent spinner. | `admin/users/page.tsx:27-30` (pattern repeats) |
| A6 | Medium | List pages request the default first page and never send `page`, `pageSize` or `search`; anything past row 10 is unreachable once data is real. | `admin/users/page.tsx:27` |
| A7 | Medium | `@tanstack/react-query`, `react-hook-form`, `zod`, `next-intl`, `@tiptap/*` and `@dnd-kit/*` are installed but not imported anywhere in `src`. Adopt (recommended for the first three) or remove. | `package.json:14-64` |

## API contract and data schemas

| ID | Sev | Finding | Evidence |
|---|---|---|---|
| C1 | Blocker | Every timestamp is typed `Date`, but JSON delivers strings. At least 9 call sites invoke `Date` methods directly and will throw on real responses. The persisted auth user already round-trips to strings through localStorage. | `src/types/index.ts:59-60` (and throughout), `admin/users/page.tsx:50-51`, `admin/payments/page.tsx:51`, `admin/audit-logs/page.tsx:46` |
| C2 | Blocker | The exam a student sits includes the answer key: `isCorrect`, `correctAnswer`, `acceptableAnswers`, `explanation`. With a real API these would be readable in the network tab. | `src/types/index.ts:125-151`, `mock-service.ts:165-172`, `exam-taking/[examId]/page.tsx:28` |
| C3 | Blocker | The exam session is owned by the browser. The timer starts from `duration * 60` on the client and restarts on reload; answers live only in memory; `currentExam` is never set, so the submission screen reports 0 questions and a negative unanswered count; the result is a constant. | `exam-taking/[examId]/page.tsx:34-46`, `store/exam-store.ts:23`, `submission/page.tsx:17-19`, `results/page.tsx:16` |
| C4 | High | `getExamById` ignores the exam's own questions and returns the first five from the bank; exam lists carry full question arrays. The contract splits `ExamSummary` (lists) from `Exam` (authoring). | `mock-service.ts:169` |
| C5 | Medium | Two analytics responses are typed `any`. | `mock-service.ts:267`, `mock-service.ts:283` |
| C6 | Medium | Entities carry denormalised display names (`courseName`, `instructorName`, `studentName`, `organizationName`, `userName`). Backend must confirm it will supply them or the UI needs lookups. | `src/types/index.ts:105-107, 169-173` |
| C7 | Medium | Enum values and status words are shown raw or hard-coded in English instead of translated. | `admin/users/page.tsx:48-51` |
| C8 | Low | Conventions to settle: `-1` means unlimited; money is in major units; `Course.duration` is free text; `ExamStatus` is upper case while course and ticket statuses are lower case; ids are built from `Date.now()` on the client. | `constants/index.ts:89`, `mock-service.ts:182` |
| C9 | Low | Mock defect: `showResults: data.showResults \|\| true` is always true. Do not copy into the backend. | `mock-service.ts:196` |

All of the above are resolved on paper in `openapi.yaml`; the code changes are in `02-backlog.md`.

## Authentication and authorization

| ID | Sev | Finding | Evidence |
|---|---|---|---|
| S1 | Blocker | Login ignores the password: any registered email signs in. The store does not use `authService`. | `store/auth-store.ts:38-51` |
| S2 | Blocker | No role-based route protection. The dashboard shell checks only `isAuthenticated`, so a student can open `/admin/*` and `/instructor/*`. Client checks are UX only: the API must enforce every permission. | `components/layouts/dashboard-layout.tsx:17`, `app/(dashboard)/layout.tsx` |
| S3 | High | The session is the user object in localStorage (`examflow-auth`). It has no token, expiry or refresh, and editing `role` there changes what the UI shows. | `store/auth-store.ts:78-80` |
| S4 | High | No `proxy.ts` (called `middleware.ts` before Next 16) and no server components, so no redirect happens before client code runs; protected pages flash a spinner and ship their JavaScript to signed-out visitors. | no such file in `src` |
| S5 | Medium | The mock `register` accepts `role` from the caller. The real endpoint must not. | `mock-service.ts:42-48` |
| S6 | Low | Demo-account cards on the login page sign in without a password and do not redirect. Gate them out of production builds. | `(auth)/login/page.tsx:15-19, 76` |
| S7 | Low | `tests/security/authorization.test.ts` asserts only the store's role helpers, not that a route is refused. It should not be read as coverage of S2. | `tests/security/authorization.test.ts` |

## Security (other)

| ID | Sev | Finding | Evidence |
|---|---|---|---|
| X1 | Medium | The client sanitiser rewrites user text on every keystroke (`Input` and `Textarea` default to it) and again in the mock service. It deletes `<script>…`, `on…=` and `javascript:` from the value, which corrupts legitimate answers in coding and essay questions, and it offers no protection once requests go to an API. React already escapes on render. Keep it only where HTML is rendered; validate on the server. | `lib/security.ts:54-103`, `components/ui/input.tsx:15-23`, `mock-service.ts:183-193` |
| X2 | Medium | `.env` holds three LLM provider keys (`GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`) that no code in `src` reads. The file is git-ignored and untracked. Remove them or move them to the backend; never give them a `NEXT_PUBLIC_` prefix; rotate if the file has been shared. | `.env`, `.gitignore:34` |
| X3 | Medium | No security headers or Content-Security-Policy. | `next.config.ts` |
| X4 | Medium | Avatars are generated by a third party from the user's name, which sends names off-site. | `lib/utils.ts:66`, `next.config.ts:5-8` |
| X5 | Medium | Marketing copy promises browser lock and copy-paste prevention; the exam-taking page implements neither. Product decision needed before launch. | `exam-taking/[examId]/page.tsx` |
| X6 | — | No user-supplied HTML is injected: the only `dangerouslySetInnerHTML` is a static inline script. | `app/layout.tsx:96` |

## Build, tests, CI/CD

| ID | Sev | Finding | Evidence |
|---|---|---|---|
| Q1 | High | `typescript.ignoreBuildErrors: true`: a build succeeds with type errors. `tsc` currently fails only in `src/test/setup.ts` (`vi` not found). | `next.config.ts:10-12` |
| Q2 | High | No CI, no Dockerfile, no deployment manifest. One commit; most work is uncommitted. | repo root |
| Q3 | Medium | 26 test files, 180 tests, all unit level and all passing. No coverage measurement. Playwright is installed with no config and no specs. No contract tests. | `vitest.config.mjs`, `package.json:68` |
| Q4 | Low | Lint reports two `set-state-in-effect` errors. | `components/shared/theme-toggle.tsx:13`, `components/layouts/marketing-layout.tsx:63` |
| Q5 | Low | README is the create-next-app default. | `README.md` |

## Performance

| ID | Sev | Finding |
|---|---|---|
| P1 | Medium | Every page is a client component and the mock dataset is bundled with the app. Once integrated, mock data must be excluded from production builds. |
| P2 | — | Not measured. Set budgets after first staging deploy (see sign-off criteria). |

## Observability

| ID | Sev | Finding | Evidence |
|---|---|---|---|
| O1 | High | None: no error reporting, no request correlation, no web-vitals reporting. `error.tsx` displays the error and nothing records it. | `app/error.tsx` |

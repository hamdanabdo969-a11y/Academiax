# 4. Environment, release and operations

Front-end scope only. Sections marked **To build** describe the target; they do not exist yet. API, database and infrastructure runbooks belong to the backend and DevOps teams (`03-handoff.md`, items 7–9).

## Local setup (works today)

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev        # http://localhost:3000, mock data
npm test           # 180 unit tests
npm run lint
```

Demo sign-ins (mock mode only; any password): `admin@examflow.com`, `instructor@acme.com`, `student1@example.com`.

## Environment variables

Defined in `.env.example`. **To build:** no code reads these yet; backlog items 1, 2 and 12 introduce them.

| Variable | Local | Staging | Production | Purpose |
|---|---|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:8080/api/v1` | staging API | production API | Base URL for the API client |
| `NEXT_PUBLIC_API_MOCKING` | `enabled` | `disabled` | `disabled` | Selects mock or HTTP services |
| `NEXT_PUBLIC_APP_ENV` | `development` | `staging` | `production` | Hides demo accounts; tags error reports |
| `NEXT_PUBLIC_ERROR_REPORTING_DSN` | empty | set | set | Error reporting; empty disables it |

`NEXT_PUBLIC_*` values are compiled into the browser bundle. Never put a secret in one.

## Release (to build)

1. Pull request: CI runs lint, `tsc --noEmit`, unit tests, contract tests, build.
2. Merge to main: deploy to staging automatically; Playwright scenarios run against staging.
3. Production: manual approval, outside any scheduled exam window. Tag the release.
4. Order when the API changes: backend ships backwards-compatible change first, then the front end, then the backend removes the old shape.

## Rollback (to build)

- Front end: redeploy the previous tagged build. Target under 10 minutes; rehearse once before go-live.
- A front-end rollback is safe only if the API is still compatible with the previous build, which the release order above guarantees.
- Database migration rollback: backend-owned. Requirement from the front end: migrations are expand-then-contract so that either UI version works during a release.

## Monitoring and alerts (to build)

| Signal | Source | Alert when |
|---|---|---|
| Unhandled UI errors | Error reporting | New issue in production, or rate over 1% of sessions in 15 min |
| API errors seen by the UI | API client (`ApiError` with `traceId`) | 5xx over 1% of requests in 5 min |
| Failed autosave | API client | More than 3 consecutive failures for any attempt |
| Failed submit | API client | Any |
| Sign-in failures | API | Spike over baseline (backend alert) |
| Web vitals | Browser reporting | LCP p75 over 2.5 s, INP p75 over 200 ms for a day |

## Incident notes

| Symptom | First checks |
|---|---|
| Everyone is sent to `/login` | API `/auth/me` status; cookie domain and `Secure` flag; clock skew; recent auth deploy |
| Spinner never ends on a page | Browser network tab for the failing request; `traceId` to backend logs; API health |
| Students report lost answers | Autosave error rate; attempt `expiresAt` against `serverTime`; whether a deploy overlapped the exam |
| Exam shows wrong remaining time | `serverTime` in the attempt response; device clock; backend time source |
| Text shows as raw keys (`dashboard.x.y`) | Missing key in one of `src/i18n/locales/*.json` |
| Layout mirrored or not mirrored | `dir` on `<html>`; persisted language under `examflow-language` |

During a live exam: do not deploy, do not restart; extend the affected attempts on the server and communicate through the instructor.

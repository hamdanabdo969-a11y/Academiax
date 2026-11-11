# 3. Handoff: backend artefacts, risks, sign-off

Everything in this file is a proposal from the front-end side. Owners, dates and SLA numbers are placeholders until the people named agree to them.

## What the backend team receives

| Artefact | Location |
|---|---|
| Draft API contract (35 paths, 39 operations, 52 schemas) | `openapi.yaml` |
| Sample payloads | `samples/` |
| Source of truth for current UI data shapes | `src/types/index.ts`, `src/services/mock-service.ts` |
| Seed-quality example data (users, courses, exams, questions, submissions) | `src/mocks/data/` |
| Environment variables the UI will read | `.env.example` |
| Findings behind each contract decision | `01-audit.md` |

## What the front end needs from the backend team

| # | Artefact | Needed for | Owner |
|---|---|---|---|
| 1 | Review of `openapi.yaml`: accept, or return a marked-up version. Particular attention to the attempt endpoints, `QuestionPublic`, and the auth scheme. | Everything | Backend lead |
| 2 | Auth decision: cookie session + CSRF, or bearer; session lifetime; lockout and rate-limit rules. | Backlog 4 | Backend lead, Security |
| 3 | Permission matrix: role × endpoint, plus tenancy rules for ORGANIZATION_OWNER, INSTRUCTOR and ASSISTANT_INSTRUCTOR. | Backlog 4, 9 | Backend lead, Product |
| 4 | Error catalogue: the full list of `Problem.code` values. | Backlog 11 | Backend |
| 5 | Grading rules: partial credit for multiple choice, short-answer matching (case, whitespace, `acceptableAnswers`), how manual grading changes status, when certificates are issued. | Backlog 5 | Backend, Product |
| 6 | Staging base URL, seeded test accounts for all five roles, and a data-reset procedure. | Staging validation | Backend, DevOps |
| 7 | Database schema, migration plan and rollback plan. | Sign-off | Backend |
| 8 | Deployment manifests, CI/CD for the API, environment matrix. | Sign-off | DevOps |
| 9 | Monitoring and alerting configuration, on-call rota, API runbook. | Sign-off | DevOps, Backend |
| 10 | File upload design (FILE_UPLOAD answers, avatars, certificate PDFs): direct or presigned, size and type limits, virus scanning. | Post-P0 | Backend |
| 11 | Realtime decision for notifications: polling interval or push. | Backlog 7 | Backend |

Items 7–9 cannot be produced from this repository; it contains no backend, database or infrastructure.

## Risks

Impact and likelihood: H/M/L. Effort is to mitigate, in person-days, front end unless stated.

| # | Risk | Impact | Likelihood | Mitigation | Effort | Priority |
|---|---|---|---|---|---|---|
| R1 | Exam integrity: answer keys or client-owned timing reach production. | H | H if unaddressed | Contract withholds keys (`QuestionPublic`); server owns `expiresAt` and grading; contract test asserts no key fields in attempt responses. | 4 FE + backend | P0 |
| R2 | Privilege escalation through client-only authorisation. | H | H | Server enforces every permission; UI guard is cosmetic; e2e test per role. | 3 FE + backend | P0 |
| R3 | Contract drift between teams during build. | M | H | Types generated from `openapi.yaml`; contract tests in both pipelines; changes by pull request to the spec only. | 1.5 | P0 |
| R4 | Lost answers on network failure or reload mid-exam. | H | M | Autosave with retry and a visible "saved" state; resume endpoint; idempotent submit. | in backlog 5 | P0 |
| R5 | Date handling crashes on first real response. | M | H | Backlog 3 before any endpoint is wired. | 1.5 | P0 |
| R6 | Half the dashboard has no data source, so scope is larger than the service layer suggests. | M | H | Inventory (backlog 9) in week 1 so missing endpoints are found early. | 3 | P1 |
| R7 | Sanitiser silently alters submitted answers. | M | M | Backlog 10 before the attempt flow is tested. | 0.5 | P1 |
| R8 | Type errors ship because the build ignores them. | M | M | Backlog 6. | 1 | P0 |
| R9 | Deploying during a live exam window interrupts candidates. | H | M | Deploy freeze around scheduled exams; backwards-compatible API changes; rollback rehearsed. | process | P1 |
| R10 | LLM keys in the front-end `.env` are exposed if someone prefixes them `NEXT_PUBLIC_`. | M | L | Remove from this repo; backend holds them. | 0.1 | P1 |

## Test scenarios for staging validation

Each runs as a Playwright spec (backlog 14) and once by hand at sign-off.

1. **Sign-in and roles.** Each of the five roles signs in and lands on its dashboard; wrong password is refused; a student requesting an admin URL is redirected and the API returns 403; sign-out ends the session in a second tab.
2. **Sit an exam.** Student starts an exam, answers, reloads mid-way (answers and time restored), flags a question, submits, sees the result. Network tab shows no answer keys.
3. **Timing.** Attempt auto-submits at expiry; saving after expiry is refused; a second attempt is refused when `maxAttempts` is reached.
4. **Author an exam.** Instructor creates, edits and publishes an exam; a concurrent edit from a second session gets a conflict; a student then sees it.
5. **Grade.** Instructor grades an essay answer; the student's result changes from pending to graded; a certificate appears when passed.
6. **Lists.** Users, exams and submissions paginate, search and sort on the server; empty and error states render; all four languages, including Arabic right-to-left.

Negative checks: API down (error state, no spinner), 422 on a form (field messages), expired session mid-task (redirect, then return).

## Sign-off criteria

| Gate | Criteria | Signs |
|---|---|---|
| Contract freeze | `openapi.yaml` v1.0 agreed; permission matrix and error catalogue delivered. | Backend lead, Front-end lead |
| Integration complete | Backlog P0 and P1 done; all six scenarios pass in staging; no Blocker or High finding open. | Front-end lead, QA |
| Security | No client-held secrets; role tests pass; headers and CSP in place; dependency audit clean of high severity. | Security owner |
| Operations | CI/CD green; rollback rehearsed; dashboards and alerts live; runbook reviewed. | DevOps |
| Product | Scope decisions recorded (proctoring, static pages); UAT by one instructor and one student. | Product owner |

## Proposed service levels

To be agreed with the backend team; none of these is measured today. The marketing site already advertises 99.9% uptime (`src/app/page.tsx`), so that figure is a public commitment.

| Measure | Target |
|---|---|
| API availability | 99.9% per month |
| Read endpoints, p95 | under 300 ms |
| Write endpoints, p95 | under 500 ms |
| Autosave, p95 | under 300 ms |
| Submit and grade objective questions, p95 | under 1 s |
| Server error rate | under 0.1% of requests |
| Largest Contentful Paint, p75 (dashboard) | under 2.5 s |
| Deploys during a scheduled exam window | none |

## Meetings and timeline

Relative weeks from kickoff; assumes one front-end engineer and a backend team working in parallel.

| When | Meeting | Outcome |
|---|---|---|
| Week 0 | Kickoff, 60 min: walk through audit and contract | Owners assigned; decisions 1–3 in `02-backlog.md` made |
| Week 1 | Contract review, 90 min | `openapi.yaml` v1.0 frozen; permission matrix agreed |
| Weeks 1–3 | Twice-weekly 15 min sync | P0 built against mocks, then against staging auth and attempts |
| Week 3 | Staging smoke, 60 min | Scenarios 1–3 pass end to end |
| Weeks 4–6 | Weekly sync | P1 complete; scenarios 4–6 pass |
| Week 7 | Security and operations review | Security and Operations gates signed |
| Week 8 | Go/no-go | Production release or dated list of what blocks it |

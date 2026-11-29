# Backend integration readiness

> **Update, 2026-11-11.** The backend is Supabase (Postgres, Auth, RLS, Edge Functions), called directly from the browser with supabase-js. The front end has been prepared for it: all six blockers below are closed on the front-end side, and it connects once the database matches **`05-supabase-contract.md`**. Start there. `openapi.yaml`, the cookie/CSRF proposal and the REST backlog items (1, 4, 5) describe an approach that was not taken; they are kept for the record. The audit findings remain accurate as a description of the starting point.

Audited 2026-11-11. Status at audit time: **not ready**. The front end was a complete UI on mock data; it had no API client, simulated authentication and a browser-owned exam session. Six blockers had to be closed before integration was safe.

## Contents

| File | What it is |
|---|---|
| `01-audit.md` | Findings with evidence and severity, by area |
| `02-backlog.md` | Prioritised remediation with effort and acceptance criteria |
| `openapi.yaml` | Draft API contract (OpenAPI 3.1): 35 paths, 39 operations, 52 schemas |
| `samples/` | Example request and response bodies for the contract |
| `03-handoff.md` | What backend must supply, risks, test scenarios, sign-off gates, proposed SLAs, timeline |
| `04-runbook.md` | Local setup, environment variables, release, rollback, monitoring, incident notes |
| `05-supabase-contract.md` | **Current.** Tables, columns, RLS, RPCs and Auth settings the front end expects; every assumption; what is not covered |
| `../../.env.example` | Environment variable template |

## The six blockers

| ID | Problem | Fixed by |
|---|---|---|
| A1 | No HTTP client or environment configuration | Backlog 1, 2 |
| C1 | Timestamps typed as `Date`; real JSON will crash at least 9 call sites | Backlog 3 |
| C2 | Students receive the answer key with the exam | Backlog 5, contract `QuestionPublic` |
| C3 | Timer, answers and result live only in the browser | Backlog 5, contract attempt endpoints |
| S1 | Login accepts any password | Backlog 4 |
| S2 | No role check on routes: a student can open admin pages | Backlog 4, backend enforcement |

## What is done and what is not

Done in this package:
- Audit of the front-end codebase, with every finding tied to a file and line.
- A contract that parses and whose references all resolve, derived from the existing types and services.
- Sample payloads, environment template, backlog, risk register, sign-off gates, runbook.

Not done:
- No application code was changed. Every backlog item is open.
- The contract is a front-end proposal; the backend team has not reviewed it.
- Samples were written by hand and not machine-validated against the contract (backlog 14 adds that).
- Database migrations, deployment manifests, CI/CD and monitoring configuration cannot be written from this repository: there is no backend, database or infrastructure here. They are assigned in `03-handoff.md` (items 7–9).
- Owners, dates and SLA numbers are proposals awaiting agreement.
- Performance was not measured.

## Next step

Send `openapi.yaml` and `03-handoff.md` to the backend lead and hold the kickoff. Backlog items 1–3 and 6 do not depend on the backend and can start immediately.

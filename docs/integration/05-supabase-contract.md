# 5. Supabase contract

What the front end expects from the Supabase project, written 2026-11-11 before the database exists. Every name below is an assumption taken from the brief or added by the front end; where your schema differs, the place to change is given.

This document supersedes the REST and cookie-session proposal in `openapi.yaml` and the environment table that was in `04-runbook.md`. The audit findings in `01-audit.md` still stand; see "Audit status" at the end.

## Turning it on

```
NEXT_PUBLIC_DATA_SOURCE=supabase
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon / publishable key>
```

Put these in `.env.local` and rebuild; the value is read at build time. With `NEXT_PUBLIC_DATA_SOURCE` unset or `mock`, the app runs on in-memory data and needs nothing else. No other variable is read, and a test fails the build if one is added.

When the schema exists, replace the hand-written types:

```
npx supabase gen types typescript --project-id <ref> --schema public > src/types/db.ts
```

Then re-add the two small helper types at the bottom of the current file (`StartExamSessionResult`, `SubmitExamSessionResult`) and run `npm run typecheck`; any mismatch between this contract and your schema shows up as a compile error in `src/services/supabase/`.

## Checklist: what must exist

### Tables and columns

Required columns are what the code reads. "Optional" columns are used if present and safely ignored if absent (the adapter selects `*`).

| Table | Required | Optional (used if present) |
|---|---|---|
| `profiles` | `id uuid` PK = `auth.users.id`, `full_name text`, `role text` | `email`, `avatar_url`, `created_at`, `updated_at` |
| `exams` | `id`, `title`, `duration_minutes` | `description`, `passing_score` (percent 0–100), `is_published`, `starts_at`, `ends_at`, `created_at`, `updated_at` |
| `questions` | `id`, `exam_id` FK → `exams.id`, `text` | `position`, `points` |
| `options` | `id`, `question_id` FK → `questions.id`, `text` | `position` |
| `question_answer_keys` | `question_id`, `correct_option_id` | |
| `exam_sessions` | `id`, `exam_id` FK → `exams.id`, `user_id`, `started_at`, `deadline_at`, `submitted_at` (null while open), `score` (null while open) | |
| `session_answers` | `session_id`, `question_id`, `option_id`; unique on (`session_id`, `question_id`) | |

Rules the front end depends on:

- [ ] **No answer-key column on `questions` or `options`** (no `is_correct`, `correct_option_id`, `explanation`). The adapter selects `*` from both, so such a column would travel to the student's browser even though the UI discards it. Keys live only in `question_answer_keys`.
- [ ] The three foreign keys above exist. The adapter uses PostgREST embedding (`questions → options`, `exam_sessions → exams`, `exams → questions(count)`), which needs them.
- [ ] `profiles.role` is `student` or `admin`. `instructor` is also understood if you add it. Anything else is treated as `student`.
- [ ] Timestamps are `timestamptz`.

### Row Level Security

RLS enabled on every table. Policies, by intent:

| Table | Student (authenticated) | Admin |
|---|---|---|
| `profiles` | select own row; update own `full_name`/`avatar_url` only | select all |
| `exams` | select published exams | all |
| `questions`, `options` | select for exams they may sit | all |
| `question_answer_keys` | **no access at all** | select; write |
| `exam_sessions` | select own rows; **no insert, update or delete** | select all |
| `session_answers` | select rows of own sessions; **no direct write** | select all |

- [ ] `anon` (signed-out) has no access to any of these tables.
- [ ] A student **cannot change their own `role`**: restrict the update policy to the other columns (column privileges or a trigger). The UI trusts `profiles.role` to decide which pages to show.
- [ ] The admin check does not query `profiles` from inside a `profiles` policy without a `security definer` helper, or the policy recurses.
- [ ] `question_answer_keys` has no policy that matches a student. Verify by signing in as a student and running `select * from question_answer_keys`: it must return zero rows.
- [ ] `questions`/`options` may be limited to students who have a session for the exam. The front end copes: it re-reads the exam after `start_exam_session` and hides the question count on the start screen when it cannot see questions yet.

### RPCs

All three are called with **named arguments exactly as below**. Inside plpgsql these names collide with column names, so qualify columns or use `#variable_conflict use_column`. If you prefer a `p_` prefix, change the three call sites in `src/services/supabase/sessions.ts` and the `Functions` block in `src/types/db.ts`.

Each should be `security definer` with a fixed `search_path`, identify the caller with `auth.uid()` and never accept a user id as a parameter, and be executable by `authenticated` only.

**`start_exam_session(exam_id uuid)`**

- [ ] Creates a session for `auth.uid()` with `started_at = now()` and `deadline_at = now() + duration_minutes`.
- [ ] **Idempotent:** if the caller already has an open, unexpired session for this exam, returns that one unchanged. The front end calls this on every reload to resume.
- [ ] Refuses (raises) if the exam is not open to the caller or attempts are used up.
- [ ] Returns the session as one JSON object or one row: `id` (or `session_id`), `exam_id`, `started_at`, `deadline_at`, `submitted_at`.
- [ ] Recommended: also return `server_now` (`now()`). The countdown uses it to correct a wrong device clock; without it the device clock is trusted for display only.

**`save_answer(session_id uuid, question_id uuid, option_id uuid)`**

- [ ] Upserts on (`session_id`, `question_id`). Called once per changed answer, debounced, and retried on failure, so it must be safe to repeat.
- [ ] Verifies the session belongs to `auth.uid()`, is not submitted, and `now() <= deadline_at`; that the question belongs to the session's exam; and that the option belongs to the question.
- [ ] Returns nothing.

**`submit_exam_session(session_id uuid)`**

- [ ] Verifies ownership, scores the saved answers against `question_answer_keys`, sets `submitted_at` and `score`.
- [ ] **Works after the deadline** (scoring whatever was saved). The front end submits automatically when the clock reaches zero, which is always slightly after `deadline_at`.
- [ ] **Idempotent:** a second call returns the stored result, or raises `ALREADY_SUBMITTED` (the front end then reads the stored session row).
- [ ] Returns a JSON object. Only `score` is required:

```json
{
  "score": 14,
  "max_score": 20,
  "correct_count": 7,
  "total_questions": 10,
  "passed": true,
  "submitted_at": "2026-11-11T10:00:00Z"
}
```

How the fields are read (`resultFromRpc` in `src/services/supabase/mappers.ts`):

| Returned | Result screen shows |
|---|---|
| `score` and `max_score` | percentage = score ÷ max_score |
| `score` only (object or a bare number) | `score` is taken to be a percentage 0–100 |
| `passed` | pass or fail as given |
| no `passed`, but `exams.passing_score` exists | pass if percentage ≥ `passing_score` |
| neither | "Exam submitted" with the score and no verdict |
| `correct_count` and `total_questions` | correct and incorrect tiles; otherwise hidden |

`exam_sessions.score` must use the same unit as the RPC's `score` when `max_score` is absent, because a reloaded results page reads the row, not the RPC: store a percentage there, or accept that a reload shows `score` as a percentage.

**Signalling refusals.** Raise an exception whose message contains one of these words; anything else is shown as a generic, retryable failure:

| Message contains | Front end does |
|---|---|
| `SESSION_CLOSED`, `SESSION_EXPIRED`, `DEADLINE_PASSED`, `ALREADY_SUBMITTED` | stops retrying, locks the inputs, sends the student to submit or to the stored result |
| (RLS refusal, SQLSTATE `42501`) | treated as forbidden, not retried |

### Auth settings

- [ ] Email provider enabled (email and password).
- [ ] **Site URL** set to the deployed origin, and **Redirect URLs** include `<origin>/login` and `<origin>/reset-password` (add `http://localhost:3000/...` for development). Sign-up confirmation links return to `/login`; password-recovery links return to `/reset-password`.
- [ ] "Confirm email": either setting works. On, the sign-up page shows "check your email"; off, the user is signed in immediately.
- [ ] Minimum password length 8, to match the forms.
- [ ] **A trigger on `auth.users` insert creates the `profiles` row** with `role = 'student'` and `full_name` from `raw_user_meta_data->>'full_name'` (the sign-up form sends it there). Without a profile row, sign-in fails with "Your account has no profile yet".
- [ ] The role is never taken from `user_metadata`, which users can edit. The front end reads it only from `profiles`.
- [ ] Admins are created by setting `profiles.role = 'admin'` in the database; there is no UI for it.

### Edge Function (only if an AI feature is built)

- [ ] `generate-questions`: accepts `{ topic, count }`, returns `{ questions: [{ text, options: string[], correctIndex }] }`, verifies the caller's JWT and that they are an admin, and holds the provider key as a function secret. Nothing calls it yet; `aiService` is a placeholder.

## What the front end does and does not do

- Sessions use supabase-js with the session in localStorage and automatic token refresh. There is no cookie session, so there is no server-side redirect: guarded pages render a spinner, then redirect in the browser. The route guards are navigation only; RLS is the security boundary.
- A session that ends on its own (expired or revoked refresh token) sends the user to `/login` with a notice, and returns them to the page they were on after signing in.
- Every question is treated as single choice, because `session_answers` holds one `option_id` per question. Multiple-choice, essay and other types work in mock mode only.
- Flags ("mark for review") are kept in the browser for the visit and are lost on reload; the contract has no column for them.
- Exam listing reads `exams` with a question count. The staff exam view reads `question_answer_keys` and marks the correct option; for a student that read returns nothing.

## Not covered by the contract

These screens have no table to read from. In Supabase mode they render empty and log one console warning each; they work in mock mode.

| Screen or action | Needs |
|---|---|
| Courses, organizations, certificates, notifications, analytics, support tickets, audit logs, payments, question bank | tables, or removal from the navigation |
| Creating and editing exams | an RPC that writes exam, questions, options and keys in one transaction (`createExam` throws "not available") |
| Instructor results and per-exam submissions lists | a view over `exam_sessions` joined to `profiles` |
| Role dashboards (student, instructor, admin) | still hard-coded numbers; audit item A3 |
| User emails in the admin user list | optional `profiles.email`; `auth.users` is not readable from the browser |
| Certificate download | removed from the results screen; nothing issues certificates |

## Audit status

| ID | Finding | Now |
|---|---|---|
| A1 | No data client or env config | Fixed: Supabase client, three public env variables |
| A2 | Mock data imported directly | Fixed, and enforced by a test |
| C1 | `Date` vs JSON strings | Fixed at the service boundary; call sites use a safe formatter |
| C2 | Answer keys sent to students | Fixed in the front end; depends on the RLS rules above |
| C3 | Browser-owned exam session | Fixed in the front end; depends on the three RPCs |
| S1 | Any password accepted | Fixed in Supabase mode. Mock mode still accepts any password by design |
| S2 | No role guard | Fixed for navigation; real enforcement is your RLS |
| S3 | User object in localStorage | Fixed: the app persists nothing; the session belongs to Supabase Auth |
| X5 | Proctoring claims | Copy changed in all four languages |
| Q1, Q2, Q4 | Build ignored type errors, no CI, lint errors | Fixed |
| A3, A4 (most), A5, A6, C7, X1 (default), X3, X4, O1, Q3 (e2e) | | Still open |

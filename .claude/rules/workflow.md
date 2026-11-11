# Workflow

Applies to every request. Project facts and design rules are in `CLAUDE.md`; this file is only the order of work.

## 1. Classify (silently)

| Type | Signals | Depth |
|---|---|---|
| Question | "why", "how", "where", "explain" | Answer from the code. Change nothing. |
| Quick fix | one bug, typo, style tweak, one file | Steps 2–5, minimal. |
| Modification | change or extend existing behaviour | Steps 2–5. |
| Design | new screen, restyle, new component | Steps 2–5 plus the design pass in step 4. |
| Large or unclear | many screens, new architecture, conflicting goals | State the approach in 3–5 lines first, then proceed unless it is destructive. |

If the request fits two types, use the deeper one.

## 2. Locate

- Grep/Glob for the target, then read only those files.
- Find the existing pattern (a sibling page, a `ui/` primitive, a locale key) and follow it. Do not invent a second way to do something the repo already does.
- Check `git status` before touching a file that may hold uncommitted work.

## 3. Change

- Smallest diff that fully solves the request. No drive-by refactors or reformatting.
- Reuse `src/components/ui` and `shared` before writing new components.
- New user-facing text: add the key to all four locale files in the same change.
- Fix the cause, not the symptom. If the cause is outside the request's scope, fix the symptom and report the cause.

## 4. Verify (scaled to the change)

| Changed | Run |
|---|---|
| Logic, stores, services, hooks | `npm test` |
| A component with a `*.test.tsx` | `npm test` |
| Any visible UI | Start dev server, screenshot the page in light and dark |
| Layout or spacing | Also 320px width, and Arabic (RTL) |
| Copy or locale files | Confirm the key exists in en, ar, fr, de |
| Docs or comments only | Nothing |

Design pass, for Design requests only: correct fonts per role, semantic tokens only, one accent moment per page, focus ring visible, nothing overlapping, `classic` theme still legible.

Stop the dev server when done. If a check cannot be run, say so; never report it as passed.

## 5. Report

- First line: what changed and whether it was verified.
- Then only what the user needs: decisions made on their behalf, anything not done, anything that failed.
- Reference files as `path:line`. No walkthrough of the diff, no summary of the request, no closing offer.
- Quick fix: one or two sentences.

## Always

- Never commit, push, delete files or discard changes unless asked.
- Ask only when the choice is the user's and cannot be inferred; otherwise choose, note it in one line, continue.
- If something unrelated is broken, mention it in one line; do not fix it unasked.

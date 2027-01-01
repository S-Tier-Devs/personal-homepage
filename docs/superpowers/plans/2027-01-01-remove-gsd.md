# Remove Project-GSD Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:subagent-driven-development.

**Goal:** Remove the Project-GSD integration completely, then drop its table.

**Architecture:** Deletion, plus one generated Drizzle migration applied by hand after
the code deploy is ACTIVE.

**Tech Stack:** Next.js 16, Drizzle, vitest.

**Spec:** `docs/superpowers/specs/2027-01-01-remove-gsd-design.md`

## Global Constraints

- Never print or select `gsd_config.api_key`; never print `DATABASE_URL`.
- Do NOT run `npm run db:migrate` or connect to any database in Tasks 1–2.
- Do not edit: `components/home/projects-section.tsx`, `design/`, `supabase/migrations/`,
  `drizzle/0000*`–`0002*` and their snapshots, dated files in `docs/superpowers/`,
  `docs/ai/lessons-learned.md`.
- No behaviour change to any other dashboard section. Comments that referenced removed
  files are reworded, not left dangling.
- Gate: `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build`, each exit code
  checked directly (no pipes).

## Review Focus

- Settings with a failed token read: categories still render, tokens card starts empty.
- Overview with a failed notes read: error card still renders, links still load.
- `logQueryError` still has a test proving parameter values never reach the log.
- Nav: no gap or dead entry in the sidebar or the mobile tab bar.

### Task 1: Remove code, tests and schema; generate the migration

**Delete:** `lib/gsd/`, `app/api/tasks/`, `app/api/gsd-key/`, `app/dashboard/tasks/`,
`components/dashboard/tasks/`, `components/dashboard/overview/tasks-brief.tsx`,
`tasks-brief-view.tsx`, `tasks-brief-skeleton.tsx` (same folder),
`components/dashboard/settings/gsd-key-card.tsx`, `lib/dashboard/task-order.ts`,
`lib/dashboard/task-order.test.ts`

**Modify:**
- [ ] `app/dashboard/page.tsx`: drop the "Needs attention" card and its imports
  (including `Suspense`). Keep `dynamic = "force-dynamic"`; fix both comments.
- [ ] `app/dashboard/settings/page.tsx`: drop the key card, `KEY_STATUS_FIELDS`, the key
  query, and `keyStatus`. Keep `Promise.allSettled` for categories + tokens; the comment
  must now give the token list as the non-fatal read.
- [ ] `components/dashboard/shell.tsx`: drop `"tasks"` from `DashboardSection`, the nav
  entry and the import; correct the "six tabs" comment to five.
- [ ] `components/dashboard/icons.tsx`: delete `TaskIcon`, `RefreshIcon`, `RepeatIcon`,
  `FlagIcon` (no other users).
- [ ] `lib/dashboard/overview.ts` and its test: delete `localTodayIso`, `selectDueTasks`,
  `capRows`. Keep `formatShortDate` (used by `relativeTime`), `noteSnippet`, `relativeTime`.
- [ ] `lib/dashboard/types.ts`: delete `GsdKeyStatus`.
- [ ] `lib/dashboard/api.test.ts`: keep both tests' assertions; change the example from
  `gsd_config`/`api_key` to `api_tokens`/`token_hash` and the labels/secret to match.
- [ ] `lib/db/schema.ts`: delete `gsdConfig` and the now-unused `smallint` import.
- [ ] Comment-only: `app/dashboard/loading.tsx`, `lib/db/client.ts` ("other apps on the
  cluster" instead of gsd), `components/dashboard/overview/overview-card.tsx`,
  `components/dashboard/overview/recent-notes.tsx`, `lib/dashboard/read-api-error.ts`,
  and any other comment naming a deleted file.
- [ ] `npm run db:generate -- --name drop_gsd_config` (offline: diffs snapshots). Expect
  `drizzle/0003_drop_gsd_config.sql` whose only statement drops `gsd_config`.
- [ ] Verify: `git grep -niE gsd -- app components lib` returns only
  `components/home/projects-section.tsx`; then run the gate.
- [ ] Commit: `feat!: remove the Project-GSD integration`

### Task 2: Living docs and version

- [ ] `README.md`: drop the Tasks row and the `gsd_config` row.
- [ ] `AGENTS.md`: "it leaked the GSD API key once" → "it leaked a stored API key once".
- [ ] `.github/instructions/frontend.instructions.md`: replace the Tasks example with a
  generic "a slow *external* API call"; keep the rule.
- [ ] `docs/ARCHITECTURE.md`: same for the `loading.tsx` paragraph; "(which also hosts
  `gsd`)" → "(shared with other apps)"; correct the stale local-dev note claiming
  `0002_*` is unapplied — production has 0000–0002 applied, and migrations are applied by
  hand, a destructive one only after the deploy that stops using the table is ACTIVE.
- [ ] `docs/FEATURES.md`: remove F-012 from Unassigned; mark F-005 and F-006
  `removed (v0.3)`; note on F-007 that its tasks card was removed in v0.3; add Shipped row
  F-014 "Remove Project-GSD" citing this plan and spec.
- [ ] `docs/ai/backlog.md`: delete the "Tasks page: stream the GSD list" item and its
  trailing separator.
- [ ] Version 0.3.0: `package.json`, `package-lock.json` (both root fields),
  `CHANGELOG.md` section dated 2027-01-01, `docs/ROADMAP.md` history row.
- [ ] Run the gate; commit: `docs: record the Project-GSD removal (v0.3.0)`

### Task 3 (controller): ship, then drop the table

- [ ] Final review → PR → CI green → merge → that commit's deployment ACTIVE.
- [ ] Verify live: `/` 200, `/dashboard` and `/dashboard/settings` redirect to login
  unauthenticated, `/api/tasks` and `/api/gsd-key` 404.
- [ ] Confirm the target is `homepage` and only 0003 is pending; `npm run db:migrate`;
  confirm `to_regclass('public.gsd_config')` is null and the other 8 tables remain.

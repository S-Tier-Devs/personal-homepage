# Remove the Project-GSD integration — design

**Why:** Project-GSD is being permanently shut down. The dashboard calls its API
server-side; the feature is unused and needs no replacement or data export. The
shutdown waits on this change being live.

**Goals**
- Remove the feature completely: `/dashboard/tasks`, the Overview "Needs attention"
  card, `/api/tasks/**`, `/api/gsd-key`, `lib/gsd`, the Settings key card, and every
  helper, type, icon and test that existed only for them.
- Everything else on the dashboard and in Settings behaves as before.
- Drop `gsd_config` from the `homepage` database, only after the code that reads it
  is no longer live.

**Constraints**
- Never print or select `gsd_config.api_key`.
- `apps-pg` is shared: touch only the `homepage` database.
- No change to the project-gsd repo, its hosting, or the key on its side.

**Approaches**
1. *(chosen)* One PR removes the code and the Drizzle table definition and commits the
   generated `DROP TABLE` migration. Migrations are applied by hand here (deploys never
   run them), so the migration is applied once the deployment is ACTIVE.
2. Two PRs, code then schema. Same ordering guarantee, but a second production deploy
   and an interim dead table definition for no added safety.

**UI:** pure removal, so no mockup. Overview becomes Recent notes + Frequent links;
Settings becomes Categories + API tokens; nav loses Tasks (mobile tab bar: 6 → 5
`flex-1` tabs).

**Out of scope, flagged to the owner**
- The public homepage's "Get Stuff Done" project card, and its entry in `design/`.
- The `gsd_config` copy in the frozen Supabase rollback database.
- Dated specs/plans, lessons-learned, and already-applied migrations: history, unchanged.

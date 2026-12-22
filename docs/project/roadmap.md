# Production roadmap

Drafted 2026-10-17. Per-item status and commits live on the [production roadmap board](https://github.com/orgs/sciart-org/projects/4).
- Execute **one phase at a time**, each with its own detailed plan and approval.
- Branching: short-lived branches from `develop`, merged by pull request with CI and a test baseline, deleted once merged (D-055).
- Bug numbers (#…) are the public issues; requirement IDs (UC/BRU/FRQ/IRQ/NFRQ) → `srs-coverage.md`.

## Phase 0 — Repo baseline
- [x] 0.1 Store analyses (local, private) + memories
- [x] 0.2 Make WIP safe: `resend.js` recipient + `EMAIL_REDIRECT_TO` (non-production only); `userHackathonsService` emit `previousGroupId`; testing seeder `down()` scoped to seeded users; `.gitignore` (`docs/*` + `!docs/diagrams/`, `.vscode/`, `.claude/analysis/`)
- [x] 0.3 Conventional Commits (gitignore · CLAUDE.md+settings · evaluators endpoint · error default msg · group-removal emit · seed enum+TODOs · seeders · email redirect · remove `oas-file.yaml.old`)
- ~~0.4 Fast-forward `develop` to `bachelor_thesis_submision`~~ replaced by `release/v1.0.0` (D-007), itself replaced by short-lived branches (D-055)
- Not in Phase 0: push (ask first), release merge to `main` (after Phases 1–2), deleting the local `.env.old_development`

## Real data in production (D-097)
Production shows the past and current editions with their seeds, flowers and fruits, then fruits and team budgets
are built. Each step is planned in its own session. Tracks run in parallel; inside a track, steps go in order.

- [x] Drive error fix (tracked privately)
- [x] Production Drive back on its earlier Google account and root folder

**Track A: the seeder path** (priority 1, the critical path)
1. [ ] User profiles without email for past authors (D-098, #369): nullable email, lookups by email
2. [ ] Flowers and fruits: a main image plus a Drive folder with more images, like seeds (UC-007, #368, #265)
3. [ ] Seeder #279 in `seeders/production/`, idempotent: past editions (`PUBLISHED`, catalogue link), each with a
   `FINISHED` hackathon holding the authors' participations; seeds, flowers, fruits and their Drive folders; the
   current edition's seeds. Needs A1, A2 and the data file (B1)
4. [ ] Run on pre-production, check the product pages, then production. Needs C1 and the privacy-policy section (D1)

**Track B: data** (priority 1, no code; starts now)
1. [ ] Data file (gitignored) from the catalogues and seed files in `TEMP_FILES/`: editions, seeds and their
   scientists, flowers, fruits, authors, images; reviewed by the user. Its shape follows A1 and A2

**Track C: product pages** (priority 1; done before A4)
1. [ ] Decide who sees flowers and what each role sees (#367): re-decides D-042/D-043/D-046; then the flower lists
   and details follow it. Touches the same flower code as A2: not in parallel with it
2. [ ] Hide likes until they are implemented (#366): independent, any time
3. [ ] Product response bugs that affect what is shown (#264–#273), where the pages need them: after A2

**Track D: legal** (priority 1; done before A4)
1. [ ] Privacy policy: section on past authors loaded from the catalogues (D-098, #370)

**Track E: fruits and team budgets** (priority 2)
1. [ ] Questions to ASTER+S, sent now so answers arrive in time: team budget specification; whether the funding
   decision (UC-069) and continuing in the team (UC-073) come before fruits; rights to show past works online
2. [ ] Fruits: develop, submit, review, reopen, publish, curator's vision, exhibition images (#371; UC-074, UC-075,
   UC-071, UC-081, UC-079, UC-077, UC-076). After A2 (fruit images) and E1; can start while A3–A4 run
3. [ ] Team budgets (#372): after ASTER+S's specification

**Track F: backups** (priority 3; independent, any time)
1. [ ] Database backups #237 (D-077): before any real hackathon

Then the rest of the after-deploy list below (3.19, 3.15, #218, …).

| Step | Waits for | Can run alongside |
|---|---|---|
| A1 profiles without email | — | B1, C2, D1, E1, F1 |
| A2 product images | — | A1, B1, D1, E1, F1 (not C1) |
| C1 who sees flowers | the decision | A1, B1, D1, E1, F1 (not A2) |
| A3 seeder | A1, A2, B1 | C3, D1, E2, F1 |
| A4 pre-production, then production | A3, C1, D1 | E2, F1 |
| E2 fruits | A2, E1 | A3, A4, F1 |
| E3 team budgets | ASTER+S's specification | anything |

- Parallel sessions work on separate branches from `develop`; each takes its decision number when it records one
  (next free when it commits), and merges `develop` in before its PR.
- Open: production Drive stays on a personal Google account for now, while 3.19 moves it to an organisation's
  Workspace account before any edition with real participants. Past authors' works are real data: confirm the
  order with the Data Protection Officer form.
- Verify: seeder re-run changes nothing; product pages show the seeded editions for guests, participants and staff.

## Hackathon in production (D-052, D-056, D-078, D-079)
The flow CLOSED / PREPARING → FINISHED is ready in production. Listed in work order; every fix ships with a test
that reproduces it. First deploy as soon as possible (D-078).
- [x] Branching and CI: lint, frontend build, full backend suite with a test baseline (D-055), #235

Before the deploy:
- [x] Security fixes for this flow (tracked privately), released in #352
- [x] #296: facilitator screens miss live updates after a reconnect (found in the pre-production test, 2026-11-13)
- [x] A privacy fix for the production logs (tracked privately), quick form; the rest after the deploy
- [x] Walkthrough fixes that block the deploy: #332 (team and group numbers can differ between screens), #334
  (ratings submitted with a seed unrated or off the 1–5 scale)
- [x] Walkthrough checklist #275 on pre-production (the gate): run with browser automation; first run
  2026-12-01, re-run after the fixes passed 2026-12-04 (Safari pass skipped for the first deploy)
- [x] Registration and login fixes from the pre-release check #348 (Google sign-up hidden for now; tests go with
  the UC-005a acceptance tests #182)
- [x] Production env check (no sample account), then production deploy: #350, 2026-12-04
  - Staff accounts (D-079) not created at the deploy (user's call); none exist in production yet
  - Released security fixes listed in #352 (D-060)

After the deploy, each before its deadline (D-078), after the real data above (D-097):
- [ ] 3.15 First testers' guide: check in production that every feature it describes works and can be used
  there, then write the guide and an email with it: right after the deploy
- [ ] Drive root folder in `app_configs`, changeable at runtime (D-088, #354, code done): verified on pre-production first, then
  released to `main` together with the frontend rework and 3.16; then the production edition and hackathon are
  deleted and created again
- [x] 3.16 Legal documents the app needs (D-091, D-092; texts in `docs/legal/`): texts, legal pages, accessibility
  statement, required terms acceptance on sign-up
- [ ] 3.19 Remaining legal tasks in the app (emails, hackathon age declaration, deletions, self-hosted fonts, hidden
  content, terms changes): before the testers' email is sent
  - Before the processing form goes to the University's Data Protection Officer, and before any edition with real
    participants: the production Drive folders move to an organisation's Google Workspace account, so Google works
    under a data processing agreement (GDPR art. 28). Until then, testers use only fictitious content
- [ ] Journey test #218, CLOSED / PREPARING → FINISHED (`testing/plan.md` §4.9b): before the next release
- [ ] DB backup #237 (D-077): before real participants' data reaches production
- [ ] Seeder #279 in `seeders/production/` (D-079): staff (data in a gitignored file, idempotent) and the
  next-edition and hackathon block, or PLANNED → CLOSED (#225): before the next hackathon. The past editions'
  real data come first, in "Real data in production" (D-097)
- [ ] #323: open conceptual maps are stored so a restart loses nothing (D-010): before the next hackathon
- [ ] Maps and flowers store their hackathon (D-080): before two hackathons share a seed
- [ ] Other walkthrough findings: #335, #336, #337, #340, #342 (bugs); #338, #339, #341 (to decide)
- [ ] `.env.example` per package (#236)
- [ ] Emails unique regardless of letter case in the database (unique index on `lower(email)` or `citext`); today
  the models store them lowercase
- [ ] Rest of the hardening for this milestone (tracked privately)
- [ ] Stretch: PLANNED → CLOSED (#225)
- Out of scope: #228, #226, ratings persistence (#229), minor bugs, loading past editions (Phase 5d)
- Open: product owner question on real participants' personal data
- Verify: CI green; checklist passes on pre-production; seeder re-run changes nothing; journey test green before the
  next release

## Hackathon MVP (2026-11-03) — done
Ongoing hackathon from CLOSED / PREPARING to FINISHED on pre-production (D-048, D-049, D-051).
- [x] Product owner answers for the flow (D-049)
- [x] Demo seeders (#274, D-050)
- [x] Pre-production deploy and seeding
- [x] Walkthrough on local and pre-production, flow fixes (#227, #275)
- Moved to the production milestone: journey test, security fixes for this flow, `.env.example`, checklist
- Cut (for now): UC-065 submit rubric

## Phase 1a — Acceptance tests from the SRS
Black-box test safety net before any fix (D-012). Plan and steps: `testing/plan.md`.

## Phase 1 — Security fixes
Tracked privately; described here only once released, in one issue per production release (D-060).

## Phase 2 — Functional bugs
- [ ] #225 State classes return `{ canAdvance, errorMessage }`; fix `phase`/`state` message
- [ ] #226 `isOnSite` inversion
- [ ] #227 Scope maps keyed by `role.name` (internal role is already `ROLES.STAFF`)
- [ ] #228 Migration: drop `evaluators_userProfileId_unique`
- On hold (D-062): #229 `seed_ratings` table; ratings stay in memory until a reason to store them appears
- [ ] #230 Migrations: seed state enum/default (convert `IN_BLANK` rows), `Edition.name` unique, `user_profiles.id` default, FK indexes. The `handle_new_user` trigger is dropped (D-087) and comes back only with
  Google sign-up
- [ ] #231 Frontend `socket.off` cleanups + functional `setState` in `HackathonManagement`
- [ ] #232 `authService` null guard; email regex (escape `-`); `customErrorHandler` null body; `joinMeHackathon` nesting; `EditionActionButton`; `Carousel`
- Verify: PLANNED→OPEN→CLOSED→phases→FINISHED; meet link only ONLINE/HYBRID; evaluator in 2 hackathons; ratings survive restart; `db:migrate:test` + down/up round-trip

## Phase 3 — Production foundations
- [ ] Backend integration tests (Vitest + Supertest) on `testing` DB; regression tests for Phases 1–2
- [ ] Playwright smoke tests (`baseURL`, `webServer`), run in CI (chromium); delete template spec
- [x] Root `.github/workflows/ci.yml` (lint, build, backend tests, D-055, #235); `frontend/.github` deleted
- [ ] Deploy config (hosting: D-008) + `.env.example` per package
- [ ] DB with backups + restore drill (NFRQ-017) — Supabase paid plan or alternative
- [ ] `engines`/`.nvmrc`; `concurrently` for root scripts; root README (NFRQ-003)
- [ ] Production hardening (tracked privately)
- [ ] Seeders idempotent; fix broken migration `down()`s (document, never rename applied migrations)

## Phase 4 — Finish mocked basics
- [ ] TODO first: reassess `srs-coverage.md` in full (snapshot of 2026-10-17, rows updated only as fixes land)
- [ ] UC-009/010 profile edit/view + FRQ-004 visibility (`visibility` JSON column)
- [ ] UC-012 contributions; UC-014–016 likes
- [ ] UC-011 withdraw (BRU-020, FRQ-006)
- [ ] UC-030/045 delete edition/hackathon (BRU-003/013, FRQ-012)
- [ ] UC-027 role management (FRQ-002); UC-028 delete user + data export (NFRQ-009)
- [ ] Staff link and unlink accounts with user profiles (D-053); profiles without email are linked by choosing them (D-098)
- [ ] Non-binary gender option (D-061)
- [ ] Private, temporary rating notes per seed (D-062)
- [ ] Seed numbers per edition; groups and teams take their seed's number (D-063)
- [x] Staff and evaluators take part in the same hackathon, one view at a time (#343, D-086)
- [ ] Frontend: `AuthContext`, `<ProtectedRoute role>`, `useFetcher` (loading, `response.ok`, AbortController)
- [ ] Session refresh: HTTP calls refresh the session before it expires, then real-time connections reconnect
  silently with the refreshed session instead of sending the user to sign in
- [x] Edition colour themes: the newest active edition's two colours theme the site, roles chosen by contrast
  (#360, D-095)

## Phase 5 — Complete SRS workflows (sub-plan each)
- [ ] 5a Seed lifecycle
  - deliver/review/reopen (UC-025/039/040/080, BRU-016–019, FRQ-009/010); delete (UC-026)
  - collaboration invitations with status (UC-021–023, IRQ-012, FRQ-008); applications (UC-017, BRU-033); notes (UC-013)
- [ ] 5b Edition/hackathon rules: close edition (UC-032, BRU-005/006/008), BRU-010/011/012/038/039 in transitions, rubrics table + submit/lock + end condition (UC-065/067, BRU-014/043)
- [ ] 5c Suggested groups/teams (FRQ-023/024) as pure service functions + existing DnD UI
- [ ] 5d Post-hackathon
  - funding (UC-069); continue/leave (UC-073, BRU-027, FRQ-026)
  - fruit CRUD + develop/submit/review/reopen/publish (UC-074/075/071/081/079, BRU-028/029/035)
  - curator's vision (UC-077), exhibition images (UC-076), deadlines (IRQ-006), follow-up (UC-070/078)
  - evaluation results (UC-068), catalogue upload (UC-072, BRU-030)
- [ ] 5e Notifications: `notify(event, recipients, data)` + EJS templates via `addAfterCommit`; FRQ-005–015; retry/outbox table
- [ ] 5f Inspiring scientists during the hackathon: they may take part in some way; not decided or implemented yet
  (product owner question). Until then they can't join a hackathon's real-time rooms unless enrolled (BRU-048)

## Phase 6 — Quality & scale
- [ ] Repositories own all model access; break Roles cycle; states emit events instead of importing sockets
- [ ] Batch/cache Drive image lookups; pagination; per-request role cache
- [ ] Persist diagram state periodically; plan socket.io Redis adapter for multi-instance (NFRQ-005/010)
- [ ] Frontend: dedupe Group/Team & Edition/Hackathon components; a11y + `eslint-plugin-jsx-a11y` (NFRQ-001/016); lazy routes; strings module for i18n (NFRQ-011)
- [ ] Remove unused deps (`zod`, `@google-cloud/local-auth`, `reactflow`, `dotenv`); replace `cls-hooked` with `AsyncLocalStorage`; upgrade `googleapis`
- [ ] Hackathon screens, from the 2026-11-13 review: gender-neutral default avatar; group voice and team speaker
  badges and a labelled control; "Delivered" in green; team creation layout redesign

## Every phase
- CI green (lint, build, `npm run test:back`, `npx playwright test --project=chromium`)
- New tests per implemented use case; manual walkthrough with SRS use-case steps as acceptance script
- Record each step with the `/log-step` skill

# Decisions

Append-only log of project decisions, numbered `D-nnn` in date order.
- **Before adding a row:** check this log and `clarifications/` for an answer that already covers the point, also
  implicitly (e.g. a field list that only makes sense if access is allowed). If one exists, cite it instead.
  - Record rows with the `decision` skill: a row goes in the same commit as the change it governs (D-068).
- **Rows are never edited**, details included. A change of mind is a new row naming the replaced one in
  **Supersedes**; only the replaced row's **Status** changes (`superseded by` / `partly superseded by`), and the
  docs citing the replaced row are updated in the same commit (D-071).
- **Rows are applied in the docs they change** (D-071): each living doc whose current truth a row changes states the
  rule and cites the row; the why, the options and the sources stay here.
  - Living docs: `CLAUDE.md`, `backend/tests/HELPERS.md`, `docs/project/` (except this log and
    `testing/history.md`), `.claude/rules/`, `.claude/skills/`, `.claude/agents/`.
  - `tools/check_decision_citations.py` fails while a living doc cites a fully superseded row, unless the same line
    also cites the row that replaced it.
- **What gets a row** (D-068, D-081): a choice that limits future work, is costly to reverse, or an answer that forces
  a design choice costly to reverse. Other answers go only into `clarifications/` (D-081). Not a fact about how something works (it goes into the doc for that thing, e.g. `backend/tests/HELPERS.md`), nor
  tracking admin (the board), nor a one-off approval (the commit or PR).
- **Long decisions** get a one-line summary in the table and their full content under [Details](#details): the
  decision, why, and the options not adopted, about 15 lines at most. Steps and plans live in `roadmap.md` or
  `testing/plan.md`, linked from the row (D-068).
- **Topic** (D-068): a product owner answer takes its use case ID (`UC-006/007`), or `Product owner` when it spans
  several. Otherwise one of: Repository, Branching, Environments, Hosting, Priority, Testing, Test infrastructure,
  Fixtures, Tracking, Docs, Tooling, CI, Auth, Requirement, Security, Architecture, Legal. Add a topic here only when none fits.
- **Answers in `clarifications/`** (D-081): the current answers live there. This log keeps the history only of the
  answers that got a row; the others' history is git.
  - An answer with a row goes into `clarifications/` in the same commit as its row, never "later".
  - `tools/check_clarifications.py` fails while an answer in force is cited in no clarification file.
- **Missing numbers** are security-related decisions, kept private until the related fixes are released.

| ID | Date | Topic | Decision | Supersedes | Status |
|---|---|---|---|---|---|
| D-001 | 2026-10-17 | Repository | Security-sensitive analysis (review findings and their locations) is kept out of the repo, because the repo is public. | — | superseded by D-032 |
| D-002 | 2026-10-17 | Repository | `docs/diagrams` stays tracked; rest of `docs/` (memoir, `API_interactions.md`) local. | — | partly superseded by D-032 (`docs/project/` is tracked) |
| D-003 | 2026-10-17 | Repository | `.vscode/` stays local. | — | in force |
| D-004 | 2026-10-17 | Branching | Branching: git-flow, `develop → main`; release merge only after Phases 1–2. | — | partly superseded by D-055 (git-flow; `develop → main` stays) |
| D-006 | 2026-10-19 | Priority | Priority: ship what is already implemented (Phases 0–3), new SRS features after the first release. | — | in force |
| D-007 | 2026-10-19 | Branching | Branch `release/v1.0.0` (from `bachelor_thesis_submision`) holds all production prep until the merge to `main`. | — | superseded by D-055 |
| D-008 | 2026-10-19 | Hosting | Hosting as defined in the memoir (§4.6): Netlify, Render, Supabase Cloud, Google Drive, Resend; pre-production auto-deploys. ([details](#d-008)) | — | in force |
| D-009 | 2026-10-19 | Environments | Environments: **pre-production = `develop`**, **production = `main`**. Flow: `release/v1.0.0` → `develop` (verify on pre-prod) → `main`. | — | partly superseded by D-055 (flow) |
| D-010 | 2026-10-19 | Hosting | **Free plans only** on every service for now; their limits shape Phases 2–3. ([details](#d-010)) | — | partly superseded by D-062 |
| D-012 | 2026-10-19 | Priority | Tests come first: Phase 1a (testing foundation) before any fix, focused on what already works. | — | in force |
| D-013 | 2026-10-19 | Testing | Testing plan v2: black-box from the SRS, bugs show red, silent cases asked to the user first (v1 from code rejected). | — | in force |
| D-014 | 2026-10-20 | Product owner | Testing §9 answered: staff hierarchy (designer ⊃ facilitator), required fields for announcing, meet link only before start, facilitator marks assistance, reopen maps/flowers is a requirement. Open: 3b, 4b, 7b, 8, 9. | — | in force |
| D-015 | 2026-10-20 | Product owner | Edition order PLANNED → ACTIVE → CLOSED → PUBLISHED (published: catalogue compulsory, no edits). Meet link not needed to announce. Gap tests deferred, listed in plan §4.11. | — | in force |
| D-016 | 2026-10-20 | Product owner | §9 closed: admins can do designer+facilitator tasks; tests written by a fresh agent without source access; CLOSED editions visible to guests with the ongoing ones. | — | in force |
| D-017 | 2026-10-20 | Test infrastructure | A1 test infrastructure: branch `tests/acceptance`, Vitest 5, third-party services swapped by a Node resolve hook. ([details](#d-017)) | — | in force |
| D-019 | 2026-10-20 | Test infrastructure | Testing DB seeding is not tracked (no `SequelizeData`), so `db:seed:test` must not be re-run on a seeded DB. The test reset keeps the 60 base users and restores their staff roles. | — | in force |
| D-020 | 2026-10-20 | Testing | Tests go one requirement at a time: ask validation constraints first (the YAML validation is incomplete, not a source), add fixtures if needed, then write the tests. First: UC-002. | — | in force |
| D-021 | 2026-10-20 | UC-002 | UC-002: one list with state, no order; guest `?state=PLANNED` → 401, participant → 403; staff see PLANNED unfiltered; items carry name, year, short description, logo link (compulsory for non-planned). Logo also required to announce (BRU-004). | — | in force |
| D-022 | 2026-10-20 | Testing | Response shapes are tested exactly (required + allowed optional, nothing else). UC-002 item: id, state, name, year, shortDescription, logo, optional fruitLogo. | — | in force |
| D-023 | 2026-10-20 | UC-002 | UC-002: staff list items also carry driveLink (edition Drive folder); never sent to guests or participants. | — | in force |
| D-024 | 2026-10-20 | UC-003 | UC-003: details fields = list public set + longDescription + catalogLink (published only), staff + driveLink; finished = PUBLISHED; fruit summary moves to a separate fruits-by-edition endpoint (tested with UC-006); PLANNED by id → 404 for guest/participant, unknown → 404. | — | partly superseded by D-025 |
| D-025 | 2026-10-20 | UC-003 | Correction to UC-003: fruits ARE in the details of a PUBLISHED edition, each {id, mainImage, title}, same for staff; guests/participants get only published fruits. | part of D-024 | partly superseded by D-041 |
| D-026 | 2026-10-20 | Fixtures | State consistency rules for fixtures (plan §9 Q14): closed/published editions only have finished hackathons; fruits only for finished hackathons + published flowers, any state; unpublished fruits hidden from everyone in edition details. | — | in force |
| D-027 | 2026-10-22 | Tracking | GitHub tracking: board #4 for repo issues, private board #5 for security drafts, synced from a manifest. ([details](#d-027)) | — | in force |
| D-028 | 2026-10-22 | UC-004 | UC-004 list: visibility, filters and exact item shape (plan §9 Q15). ([details](#d-028)) | — | partly superseded by D-029 |
| D-029 | 2026-10-23 | UC-004 | UC-004 filters changed: the hackathon list has no filter. Only `closest` and `active` remain; both return one hackathon and are tested with hackathon details. `incoming` (and `previous`) dropped. | part of D-028 | in force |
| D-030 | 2026-10-23 | Testing | Acceptance tests are written by the `acceptance-test-writer` agent from one brief per test file. ([details](#d-030)) | — | partly superseded by D-032 (agent tracked) |
| D-032 | 2026-10-23 | Docs | Project docs restructured: public docs in `docs/project/`, security-sensitive material private and untracked. ([details](#d-032)) | D-001 and parts of D-002 and D-030 | in force |
| D-033 | 2026-10-23 | Docs | The SRS text export stays private (untracked); the memoir PDF is kept only in the thesis OneDrive folder, not in the checkout. | — | in force |
| D-034 | 2026-10-23 | Docs | Product owner answers live in `docs/project/clarifications/` (one file per use case, current truth only, edited in place; this log keeps the history). Briefs link their clarification file instead of quoting it, and the test-writing agent may read that folder. | — | in force |
| D-035 | 2026-10-23 | Tracking | Issue #258 (board item 3.9, Phase 3) tracks the docs restructure. | — | in force |
| D-036 | 2026-10-23 | Product owner | Participant = authenticated user without a staff role. Guests and participants see every announced edition (`ACTIVE`, `CLOSED`, `PUBLISHED`). | — | in force |
| D-039 | 2026-10-23 | UC-002/003 | Staff `?state=PLANNED` → only `PLANNED` editions. Non-published edition details: `fruits` absent or empty, either is fine. | — | partly superseded by D-041 |
| D-040 | 2026-10-23 | UC-003 | A fruit's `mainImage` in edition details is a link, like the edition `logo`. | — | in force |
| D-041 | 2026-10-23 | UC-003 | Every non-planned edition (`ACTIVE`, `CLOSED`, `PUBLISHED`) can have fruits; its details list only the published ones (extends the SRS, which names only finished editions). | fruits part of D-025; non-published part of D-039 | in force |
| D-042 | 2026-10-23 | UC-006 | UC-006: list per type by `editionId`; guests and participants see published products only, staff every state; private hackathon doesn't hide published products; exact item fields. ([details](#d-042)) | — | in force |
| D-043 | 2026-10-23 | UC-007 | UC-007: published details for everyone; unpublished → staff and its authors, others `404`; exact fields per type, `driveLink` and `template` for staff and authors only. ([details](#d-043)) | — | partly superseded by D-044 |
| D-044 | 2026-10-30 | UC-007 | UC-007: related products in details are the related product's own details for the same viewer (flower `seed`; fruit `flower` without its `seed`, fruit `seed` plus the fruit's `description`). ([details](#d-044)) | related items of D-043 | in force |
| D-045 | 2026-10-30 | UC-006/007 | Evaluators see products of every state in lists and details, like staff. `driveLink` and `template` stay for staff and the product's authors only, on every product and related item. | — | partly superseded by D-046 |
| D-046 | 2026-10-30 | UC-006/007 | Evaluators see unpublished flowers and fruits only of the hackathons they evaluate, and get their `driveLink` and `template`. Seeds: like participants. Inspiring scientists get `driveLink` and `template` only of their own seeds. | evaluator part of D-045 | in force |
| D-048 | 2026-11-01 | Priority | Hackathon MVP before the 2026-11-03 product owner meeting: an ongoing hackathon runs from CLOSED / PREPARING to FINISHED on pre-production, tested internally by the team. Phase 1a pauses after UC-006/007 and resumes after the meeting. ([details](#d-048)) | — | partly superseded by D-049 |
| D-049 | 2026-11-02 | Product owner | Hackathon MVP flow answered (PREPARING → FINISHED): staff drive phases and can force them, only staff mark assistance, any enrolled participant can enter, groups and teams each take a different seed, UC-065 in scope but not needed to end. Milestone plan compressed. ([details](#d-049)) | D-048 (scope: UC-065 added) | partly superseded by D-051, D-052 |
| D-050 | 2026-11-03 | Tooling | Seed data is organised by purpose, not by environment: one sample dataset (`seeders/sample/`, built from shared factories, real Drive folders) for development and pre-production, rebuilt with `db:reset`; production gets no sample data. ([details](#d-050)) | — | partly superseded by D-052 |
| D-051 | 2026-11-03 | Priority | Hackathon MVP order changed on meeting day: a local walkthrough found and fixed the flow bugs, and the journey test moves to after the meeting. ([details](#d-051)) | D-049 (milestone order) | in force |
| D-052 | 2026-11-06 | Priority | Hackathon in production: a real hackathon runs from CLOSED / PREPARING to FINISHED in production, loaded by a real-data seeder whose data stays out of the repo. Every fix ships with a test that reproduces it. ([details](#d-052)) | D-049 (cut order), D-050 (no data in production) | partly superseded by D-056 |
| D-053 | 2026-11-06 | Requirement | Future requirement, not scheduled now: staff link and unlink an auth account with a user profile (matched by email), so profiles created before their owners sign up get claimed by them. ([details](#d-053)) | — | partly superseded by D-098 (matching by email) |
| D-054 | 2026-11-08 | Docs | The project docs get a Docusaurus site in `website/` that reads `docs/project/` and `docs/diagrams/` in place (allowlist, plain Markdown), is built on every pull request that touches them, and is deployed to GitHub Pages from `develop`. ([details](#d-054)) | — | partly superseded by D-059 |
| D-055 | 2026-11-08 | Branching | Short-lived branches from `develop`, merged by pull request and deleted once merged. CI runs lint, the frontend build and the full backend suite on every pull request; a committed baseline of passing tests makes any regression, or any new pass left unrecorded, fail the check. ([details](#d-055)) | D-004 (git-flow), D-007, D-009 (flow) | in force |
| D-056 | 2026-11-08 | Priority | Hackathon in production, re-planned: no real hackathon to load yet, so production gets staff and, when known, the next edition's hackathon from the seeder. New order: CI, security fixes, journey test, seeder, ops, checklist and deploy; PLANNED → CLOSED is a stretch goal. ([details](#d-056)) | D-052 (order, seeder scope) | partly superseded by D-078 (order, gate) |
| D-057 | 2026-11-08 | Auth | The backend accepts access tokens from both Supabase signing systems: asymmetric keys (ES256/RS256), checked against the project's published keys, and the legacy shared secret (HS256). Done before the CI workflow, whose stack is created fresh. ([details](#d-057)) | — | in force |
| D-058 | 2026-11-10 | CI | Every workflow pins its actions to a full commit SHA, with the version in a comment. Dependabot proposes updates weekly into `develop`, grouped into one pull request, after a 7-day cooldown; CI and the docs build test them before merging. ([details](#d-058)) | — | in force |
| D-059 | 2026-11-10 | Docs | The docs site also publishes `CLAUDE.md` and `backend/tests/HELPERS.md` in place. Architecture and commands stay in `CLAUDE.md` and are not moved into `docs/project/`: `CLAUDE.md` is loaded into Claude's context every session, `docs/project/` is only read on demand. | D-054 (scope) | in force |
| D-060 | 2026-11-12 | Security | Security fixes leave a public record once released: at each production release, one issue on the roadmap board lists the released fixes in generic terms with their commits, and is closed. Nothing about them is public before that: no issue, no commit trailer. ([details](#d-060)) | — | in force |
| D-061 | 2026-11-13 | Product owner | Gender gets a non-binary option, next to female, male and other. ([details](#d-061)) | — | in force |
| D-062 | 2026-11-13 | Product owner | Seed ratings stay in server memory until team creation and aren't stored in the database until there's a reason to. While rating, a participant can write a private note per seed, kept in server memory like the ratings. ([details](#d-062)) | D-010 (ratings may rely on memory) | in force |
| D-063 | 2026-11-13 | Product owner | Every seed of an edition has a number, computed by sorting the edition's seeds by creation date. A group or team takes its seed's number; if several in one hackathon ever share a seed, they get 1.1, 1.2… ([details](#d-063)) | — | in force |
| D-065 | 2026-11-14 | Email | When the email service is down, a request that sends an email still succeeds: the email is lost, recorded as not delivered and logged, and the server keeps running. Retrying lost emails is later work (Phase 5e outbox). | — | in force |
| D-068 | 2026-11-16 | Docs | Only choices that limit future work, are costly to reverse, or answer the product owner get a row; facts go into the doc they describe. Details stay short (decision, why, options not adopted) and link plans instead of holding them. Topics come from a fixed list in the header. A row is committed with the change it governs. ([details](#d-068)) | — | partly superseded by D-081 |
| D-071 | 2026-11-24 | Docs | A decision is applied in every living doc whose current truth it changes: the doc states the rule and cites the row, while the why stays in this log. A superseding row also updates the docs citing the replaced one, and `tools/check_decision_citations.py` fails while a living doc cites a fully superseded row. ([details](#d-071)) | — | in force |
| D-072 | 2026-11-24 | Architecture | A request's response reaches the client only after its transaction has committed; if the commit fails, the client gets a `500` instead. Handlers keep calling `res.send`: the controller wrapper holds the finished response until the commit. ([details](#d-072)) | — | in force |
| D-074 | 2026-11-27 | Architecture | Each ongoing hackathon has three kinds of real-time rooms: a participants room (everyone who entered: participants, evaluators and staff), a management room (evaluators and staff) and one room per exploring group's map (its members, plus staff and evaluators watching it). A socket is in one hackathon's rooms at a time. Cluster rooms are removed. ([details](#d-074)) | — | in force |
| D-075 | 2026-11-24 | Requirement | A participant enrolled in the ongoing hackathon can view the presenting flower (UC-055), assisting or not. The SRS precondition "the participant is assisting" was wrong: assistance is only an indicator for staff (UC-057, D-049). | — | in force |
| D-078 | 2026-11-27 | Priority | First production deploy as soon as possible: before it, only the security fixes for the flow, a staff-only production seeder, the walkthrough checklist on pre-production as its gate, and the production env check. The journey test, the database backups, the next-edition seeder block, `.env.example` and the rest of the hardening move after it, each with the point it must be done by. ([details](#d-078)) | D-056 (order, gate) | partly superseded by D-079 (staff seeder), D-097 (after-deploy order) |
| D-079 | 2026-11-27 | Priority | The staff seeder (#279) moves after the first production deploy: the user creates the staff accounts in production by hand, and the production env check confirms no sample account is there. Done before the next hackathon, with its next-edition block. | D-078 (before-deploy list) | partly superseded by D-097 (seeder scope) |
| D-080 | 2026-11-27 | Architecture | Conceptual maps and flowers store the hackathon they belong to (`hackathonId`). Every lookup by hackathon filters on it instead of going through the seed, which can be in several hackathons (D-063). Done after the first deploy, before two hackathons share a seed. ([details](#d-080)) | — | in force |
| D-081 | 2026-11-30 | Docs | Answers about requirements (who may, when, what a response holds) go only into `clarifications/`, each section naming who answered and when; their history is git. Only answers that force a design choice costly to reverse also get a row. ([details](#d-081)) | the product owner answer part of D-068 | in force |
| D-082 | 2026-11-30 | Testing | Access rules are tested only in each use case's brief (a guest case and a wrong-role case per restricted operation); no separate RBAC matrix. Plan §4.10 becomes a checklist that every restricted operation has both cases in some brief. ([details](#d-082)) | — | in force |
| D-086 | 2026-12-02 | Architecture | A user who is staff or evaluator and also enrolled in a hackathon uses one view at a time in the hackathon page, with a switch (Management / My participation). Each real-time connection enters the hackathon as one role, asked for by the screen and accepted by the server only if the user holds it there; with none asked for, the highest role is used (staff > evaluator > participant). The view is kept in the URL, so separate tabs also work. REST rights stay the sum of the user's roles. ([details](#d-086)) | — | in force |
| D-087 | 2026-12-04 | Auth | Google sign-up is hidden in the first release: the button is removed from sign-in and sign-up, while the component, the backend route and the callback page stay. User profiles are created only by the backend: a reversible migration drops the hand-made `on_auth_user_created` trigger and `profiles.handle_new_user()`, which the hosted databases still ran in different versions, so every environment matches the migrations. Google sign-up comes back with its own profile step (#230). ([details](#d-087)) | — | in force |
| D-088 | 2026-12-07 | Environments | The Google Drive root folder moves from the `DRIVE_FOLDER_ID` env variable to the `DRIVE_FOLDER_ID` row of `app_configs`. The app reads it on every edition creation, so a change in Supabase Studio applies without a redeploy. ([details](#d-088)) | — | in force |
| D-089 | 2026-12-04 | Hosting | The backend is served from its own subdomains, `api.appsciart.ovh` (production) and `api.pre.appsciart.ovh` (pre-production), as custom domains of the Render services. It is not served under `appsciart.ovh/api` through a Netlify proxy. The docs site is served from `docs.appsciart.ovh` (GitHub Pages, domain verified in the organisation). ([details](#d-089)) | — | in force |
| D-090 | 2026-12-18 | Architecture | Frontend code is organised as `app/` (shell and routes), `components/` (shared: `ui/`, `form/`, `layout/`, `domain/`) and `features/<domain>/` (pages and parts used only there); shared code never imports from features. Styles come from design tokens (`styles/tokens.css`, CSS custom properties) with a fluid type scale, components use CSS Modules, and modals use the native `<dialog>`. ([details](#d-090)) | — | in force |
| D-091 | 2026-12-18 | Legal | The app shows a privacy policy, terms of use, a short privacy notice on the sign-up forms and an accessibility statement, in Spanish and English; if they differ, the Spanish text prevails. The texts live in Markdown files in `docs/legal/`, read by the app and reusable in the docs. ([details](#d-091)) | — | in force |
| D-092 | 2026-12-18 | Legal | Authors keep the ownership and moral rights of the work they publish on AppSciArt. Each author gives the University of Seville a free, non-exclusive licence to reproduce, distribute and publicly show the work, and to adapt its format, on AppSciArt and in ASTER+S catalogues, exhibitions, publications and promotion, worldwide, for as long as the rights last; the authors are always named. ([details](#d-092)) | — | in force |
| D-093 | 2026-12-18 | Architecture | The frontend renders the legal texts (D-091) with `react-markdown`, loaded only on the legal pages, with raw HTML dropped (`skipHtml`) and links between the texts kept inside the app. Each text's "last updated" date is the date of the last commit that changed its file, read when the app is built; the build fails if a date is missing. ([details](#d-093)) | — | in force |
| D-094 | 2026-12-20 | Legal | The accessibility statement (D-091) rests on a self-assessment following the OAW simplified monitoring method (UNE-EN 301549:2022): a sample of representative screens, checked with axe-core and by hand (keyboard, visible focus, reflow at 320px, contrast, forms, page titles and language). The results are kept in `docs/legal/accessibility-assessment.md`; failures are listed in the statement and tracked as board items. Repeated at least once a year. ([details](#d-094)) | — | in force |
| D-095 | 2026-12-20 | Architecture | Editions get two optional colours from their cover, `primaryColor` (lettering) and `secondaryColor` (background), stored as `#rrggbb`. Staff set them when creating or modifying an edition. Every role gets them in the edition list and details, like the logo. The newest active edition with both colours themes the site; the frontend picks it from `GET /editions`, with no endpoint of its own. Only the two colours are stored: every other shade is derived, chosen by contrast. ([details](#d-095)) | — | in force |
| D-096 | 2026-12-20 | Legal | Each user profile stores when its owner accepted the terms of use (`termsAcceptedAt`), set when the account is created. Only the date is kept: the accepted version is the one in force on that date (the terms' git history, D-093), and no IP address or browser data is kept. ([details](#d-096)) | — | in force |
| D-097 | 2026-12-22 | Priority | Production gets the real data of past and current editions next: editions with their seeds, flowers and fruits, authors and images, loaded by a production seeder whose data stays out of the repo, after the product pages and decisions it needs. Then fruits, from development to publication, and team budgets. Database backups come last of these, before any real hackathon. The remaining legal tasks, the testers' guide, the journey test and the rest of the after-deploy list follow. ([details](#d-097)) | D-078 and D-079 (after-deploy order, seeder scope) | in force |
| D-098 | 2026-12-22 | Architecture | A user profile's email is optional: past authors are loaded from the catalogues as profiles with a name and no email or account. Only the name and their part in each work are stored. Staff link such a profile to an account by choosing it, since there is no email to match. Emails stay unique and lowercase when present. ([details](#d-098)) | D-053 (matching by email) | in force |

## Details

### D-008
- Frontend: **Netlify** (`frontend/public/_redirects` exists).
- Backend: Express + Socket.IO as a **Render** web service (`npm start`).
- Postgres + Auth on **Supabase Cloud**; Google Drive (US Google Workspace); Resend (`info@appsciart.ovh`).
- A pre-production environment auto-deploys on push (§5.7).

### D-010
- Consequences for Phase 2–3 (verify current limits then):
  - Render free sleeps when idle (cold starts, in-memory socket state lost on every sleep/redeploy → seed ratings (#229) and diagram sync must not rely on memory).
  - Render free monthly instance hours are shared by pre-prod and prod services.
  - Supabase free pauses idle projects (`keep_supabase_alive.yml`) and has no backups → NFRQ-017 needs our own scheduled `pg_dump` stored somewhere **private** (not public-repo artifacts; e.g. the Drive workspace).
  - Resend free has a daily email cap.

### D-017
- Branch `tests/acceptance` (`test/acceptance` impossible, a `test` branch exists).
- oas-tools imports controllers natively, so `vi.mock` can't reach services: `src/` is externalized and `googleapis` / `resend` are swapped by a Node resolve hook (`tests/support/fakes/hooks.js`).
- The run aborts if the app didn't load both fakes. Google creds are blanked in the test env as a second guard.

### D-027
- #4: repo issues for normal work; the board itself stays private.
- #5: private; security work is tracked only as drafts there.
- Old project #1 and the US-xx issues untouched. Both new boards linked to the repo.
- Manifest `github-project.json` + `sync_project.py` keep them in sync after each step.

### D-028
- Visibility: guests/participants see non-planned, non-private hackathons (ongoing count as incoming); private and planned ones staff only, also within filters.
- Filters: none = all, incoming = ends after now, previous = ended, active = enrolled + started + not ended (guest → 401); `closest` deferred to hackathon details. No order.
- Item: id, state, phase, type, startDate, endDate, shortDescription, location, logo, editionName, + isEnrolled (auth only, participation only, evaluators don't count).
- Staff: + internalName, isPrivate, driveLink. Never meetLink.

### D-030
- Agent in `.claude/agents/`, model inherit, launched with only a brief file (`briefs/<ID>.md`).
- A PreToolUse hook enforces the black-box sources; the agent writes only the test file and its coverage map; fixtures stay with the main session.
- Each file is checked against its brief: `check_brief_coverage.py` (structural) + main session's per-case review.

### D-032
- Public: `docs/project/` (index and status, decisions, roadmap, SRS coverage, product owner clarifications, testing plan and briefs, tools).
- Private, untracked: security-sensitive material in a private folder; private working instructions in `CLAUDE.local.md`.
- Tracked in `.claude/`: the test-writing agent, its hook, the skills and the path-scoped rules.
- Migrated in steps, each approved.

### D-042
- `GET /seeds|flowers|fruits?editionId=`: missing → `400`, unknown → `404`, `PLANNED` edition → `404` for guests and participants.
- Published only for guests and participants (authors included); staff see every state, unlike edition details (D-041).
- Item: seed `id, state, title, mainImage, branchesOfKnowledge, authors`; flower and fruit `id, state, title, mainImage, authors`. Author `{id, name, surname}`.

### D-043
- Unpublished details: staff and the product's authors `200`, others `404`.
- Seed: `id, title, state, branchesOfKnowledge, seedPDF, mainImage, authors` + optional `videoLink, presentationLink, podcastLink, otherImages`.
- Flower: `id, title, concept, state, seed {id}, mainImage, authors` + optional `prototypeImages, inspirationImages, presentation, video`.
- Fruit: `id, title, state, authorVision, curatorVision, flower {id}, seed {id, description}, mainImage, authors` + optional `otherImages`.
- `driveLink` and `template`: staff and authors only.

### D-044
- Flower `seed`: the body `GET /seeds/{id}` returns to the same viewer, so `driveLink` and `template` only for staff and the seed's authors.
- Fruit `flower`: the body `GET /flowers/{id}` returns to the same viewer, without its `seed` (the fruit has its own `seed`).
- Fruit `seed`: the body `GET /seeds/{id}` returns to the same viewer, plus `description`, the seed description stored for that fruit.

### D-048
- Scope: UC-044 start and UC-047–067 except UC-065. Creating, announcing, closing and joining are out of scope;
  the demo hackathon is prepared by seeders.
- Tests: one journey test (plan §4.9) from PREPARING to FINISHED, checking postconditions only. Per-UC tests for
  these use cases follow after the meeting.
- Only bugs the journey test or the walkthrough show are fixed now.
- Priority over D-012 (tests before any fix) for this milestone only.
- Board: the milestone's items carry the label `hackathon-mvp`.

### D-049
Answers for the Hackathon MVP flow. They go into per-UC files in `clarifications/` after the meeting (D-034).

**General**
- The journey test checks postconditions only; exact shapes stay for the per-UC tests (exception to D-022).
- Facilitators, designers and admins advance phases, one at a time, never backwards.
- Staff control the phases, not participants. Where a phase change only warns, the warning is in the UI; the API
  allows it.

**PREPARING (UC-044, UC-047, UC-057)**
- Entering doesn't mark assistance; only staff set it, in any phase while the hackathon is ongoing. May change after
  staff feedback.
- Any enrolled participant can enter, assisting or not (BRU-048); assistance is only an indicator for staff.
- Starting needs ≥1 enrolled participant (BRU-037).

**Groups (UC-058, UC-048, UC-049, UC-059)**
- ≥1 group. Each group has a different seed; seeds without a group are allowed but not preferred.
- GROUP_WORK can't start with an assisting participant without a group (new rule) or a group without a voice
  (BRU-032). A second voice replaces the first.
- A map is readable by its members, staff and evaluators; other participants read only delivered maps of the
  hackathons they're enrolled in.
- GROUP_PRESENTATION can start with undelivered maps (UI warning only).

**Ratings (UC-050, UC-052, UC-060)**
- Only presented seeds are rated; ratings can change until submission.
- A participant submits after all groups have presented, with every presented seed rated. Not every participant
  must submit before TEAM_CREATION.
- Ratings are seen by staff (facilitators, designers, admins) and evaluators; each participant sees their own.

**Teams and flowers (UC-061, UC-053, UC-054, UC-062)**
- One seed per team; teams in the same hackathon can't share a seed; not every seed needs a team. May change later.
- Same membership and speaker rules as groups.
- A member sees the seed, its conceptual map(s) and the team's flower document, where the flower is filled in.
- TEAM_PRESENTATION can start with undelivered flowers (UI warning only).

**Rubrics and end (UC-063–067)**
- One rubric per evaluator × delivered flower from the start of TEAM_PRESENTATION; each evaluator sees only theirs.
- UC-065 (submit rubric) is in scope. Ending doesn't need submitted rubrics.
- After FINISHED, evaluators can still open, edit and submit unsubmitted rubrics; a submitted one is read-only.
- The management view shows evaluators the same as facilitators, read-only (BRU-025).
- The hackathon ends only from TEAM_PRESENTATION, after at least one team has presented.

**SRS changes:** Q2, Q4, Q5, Q12, Q19, Q21 and Q23 change SRS items; recorded with the SRS export.

**Milestone plan (time is short)**
- Order: demo seeder first (local, then pre-prod), journey test and fix loop, redeploy, walkthrough on pre-prod as
  the rehearsal. The local walkthrough is dropped.
- Cut first to last: UC-065, #229, frontend cleanups not seen in the walkthrough, security fixes for this flow
  (tracked privately; if cut, the pre-prod URL stays within the team). Never cut: demo seeder, deploy, flow reaching
  FINISHED.
- Fallback: if pre-prod fails on 2026-11-03, the seeded flow is demoed locally.

### D-050
- Why: the old seeders were split by environment, mixed real catalog data with fake states, depended on each other
  through hard-coded IDs, and pre-production (`NODE_ENV=production` on the server) had no safe folder.
- `NODE_ENV` → seeders folder (`.sequelizerc`): `development` and `pre-production` → `sample/`, `testing` →
  `testing/`, `production` → `production/` (empty). `sampleData.js` refuses to load in any other environment.
- Seeder runs are recorded (`seederStorage: 'sequelize'`), so `db:reset` (undo all, seed all) and
  `db:reset:preprod` rebuild the dataset, Drive folders included.
- Pre-production is seeded from a local `.env.pre-production` (`NODE_ENV=pre-production`); `.env.production` is
  the real production.
- The previous seeders stay in `seeders/old/` as reference; later steps fold them into the sample dataset and share
  the factories with the test fixtures.

### D-051
- The journey test, brief and fix loop of D-049 didn't fit before the meeting. Instead, the team walked the seeded
  hackathon locally from PREPARING to FINISHED and fixed what blocked it (#227, #275).
- The pre-production walkthrough stays the rehearsal. The journey test (#218) comes after the meeting.
- Routine for every run: `db:reset`, restart the backend (presentation and rating state is in memory, #229), reload
  every tab and sign in again.

### D-052
- Why: the product owner wants the first real hackathons in production. They start already closed, so PLANNED →
  CLOSED (#225) isn't needed yet.
- Out of scope:
  - PLANNED → CLOSED: the hackathon is loaded at CLOSED / PREPARING
  - Ratings persistence (#229): ratings are only used until team creation
  - Minor bugs (#276–#278, #231, #232) and response-shape findings
- In scope, in order:

| # | Step | Test |
|---|---|---|
| 1 | Real-data seeder in `seeders/production/` | Two runs on the test DB give the same data |
| 2 | #228: an evaluator in two hackathons | Acceptance test, red before the fix |
| 3 | Security fixes for this flow (tracked privately) | One regression test per fix |
| 4 | Journey test (#218), CLOSED / PREPARING → FINISHED | The production gate |
| 5 | Ops: production env, `.env.example` (#236), DB backup | Smoke on pre-production |
| 6 | Walkthrough checklist (#275) on pre-production, then production deploy | Manual run |

**Real-data seeder**
- The code is tracked; the data (people, seeds, hackathon) is read from a gitignored file. A tracked example file
  with fake values documents the shape.
- Idempotent: find-or-create by natural keys (email, titles), so a re-run never duplicates or deletes. No `down()`
  that wipes real data.
- Participants get user profiles without auth accounts; they claim them by signing up with the same email (D-053).

**Tests for every fix**
- A fix starts with a test that fails for the reason of the bug, then passes. No fix is published without one.
- Security tests are pushed together with their fix, never before it (as in D-038 and D-047).

**Sources**
- Twelve-Factor App, "XII. Admin processes": one-off admin tasks are code shipped with the app and run in the same
  environment.
- Rails Guides, "Active Record Migrations" § "Migrations and Seed Data": seeds should be idempotent.
- *Software Engineering at Google* (Winters, Manshreck, Wright), ch. 11–12: a bug fix comes with a test that
  reproduces it. Feathers, *Working Effectively with Legacy Code*: pin behaviour with tests before changing it.
- GDPR art. 5(1)(f): personal data needs appropriate security, so real names and emails stay out of a public repo.

### D-053
- Terms:
  - **Account:** the real auth data (Supabase `auth.users`)
  - **User profile:** the user's relations with products (authorships, participations, roles)
- Need: past participants are loaded as user profiles before they have an account (D-052). Staff must be able to
  link a profile with an account, or unlink it, by email.
- Today: signing up with direct registration reuses a profile with the same email. Quick registration refuses an
  email that already has a profile.
- Recorded as a new SRS requirement (pending in the SRS changes); planned with role and user management (Phase 4).

### D-054
- Why: the docs were only readable as Markdown on GitHub; a site gives navigation, search-friendly pages and the
  diagrams in one place, with no second copy to keep in sync.
- Layout follows the Docusaurus monorepo convention (a `website/` package next to the apps, as in Jest).
- The docs plugin reads `../docs` with an `include` allowlist (`project/**/*.md`, `diagrams/**/*.md`), so local or
  private material in `docs/` can never be published by accident.
- `markdown.format: 'detect'` parses `.md` as CommonMark, so the existing docs build unchanged.
- CI and deploy follow the Docusaurus guide: one workflow builds on pull requests, another builds and deploys with
  GitHub's official Pages actions (`upload-pages-artifact`, `deploy-pages`), not a `gh-pages` branch.
- Deployed from `develop`, where the docs change day to day; `main` only moves on releases.
- Sources: [Docusaurus deployment, GitHub Actions](https://docusaurus.io/docs/deployment#triggering-deployment-with-github-actions),
  [docs plugin options](https://docusaurus.io/docs/api/plugins/@docusaurus/plugin-content-docs),
  [Markdown format](https://docusaurus.io/docs/api/docusaurus-config#markdown),
  [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages),
  [Jest `website/`](https://github.com/jestjs/jest/tree/main/website).

### D-055
- Why: work was piling up on long-lived branches (`release/v1.0.0`, `tests/acceptance`), and "every fix ships with a
  test" (D-052) only holds if the tests run on every change.
- Branches:
  - `feat/<issue>-<slug>`, `fix/…`, `test/…`, `docs/…`, `chore/…`, cut from `develop` and merged back by pull request.
  - Kept short: one roadmap step or less, merged as soon as its checks pass.
  - Deleted once merged:
    - Remote: the repository setting "Automatically delete head branches" removes it when the pull request merges.
    - Local: `git fetch --prune`, then delete the local branches whose upstream is gone.
  - `develop` = pre-production and `main` = production stay as in D-009; `main` only moves on releases.
- Branch protection on `develop` and `main`: the CI checks must pass, and the branch must be up to date with its base.
- CI (`.github/workflows/ci.yml`, on pull requests to `develop` and `main`): lint, frontend build, and the full
  backend suite against a local Supabase stack started in the job.
  - Full suite, no test selection: it runs in about 25 s (962 tests, measured 2026-11-08), far under the
    ten-minute feedback target. Selection pays off only for suites of hundreds of thousands of tests.
  - Revisit when the UI tests (#221) push the run towards ten minutes: API tests on every pull request, UI tests in
    a later stage.
- Test baseline (a ratchet):

| Situation | `npm run test:baseline` (local) | CI |
|---|---|---|
| A test passes and isn't in the baseline | adds it | fails: record it |
| A test in the baseline fails | refuses, lists it | fails: regression |
| A test must leave the baseline | only with a flag naming it, visible in the diff | — |

- Baseline rules:
  - `backend/tests/baseline.json` lists only passing tests (file + full name), sorted, committed and reviewed.
  - Tests stay where they are; no `skip` or `it.fails` marks.
  - Flaky tests are fixed, never recorded. None found: three full runs on 2026-11-08 gave identical results.
  - Only passing tests are named, so no tracked file lists open security tests.
- Not adopted:
  - Test selection (Google, Meta, `vitest --changed`): all our tests are black-box and load the whole app, and
    import graphs miss changes to the API spec and migrations.
  - Merge queue: it solves concurrent merges by many people; with one developer, the up-to-date rule gives the same
    guarantee.
- Sources:
  - [DORA, trunk-based development](https://dora.dev/capabilities/trunk-based-development/) and
    [test automation](https://dora.dev/capabilities/test-automation/) (current): short-lived branches; test feedback
    in under ten minutes, locally and in CI.
  - [GitHub flow](https://docs.github.com/en/get-started/using-github/github-flow) (current docs);
    [Driessen, "A successful Git branching model", note of reflection](https://nvie.com/posts/a-successful-git-branching-model/)
    (2020): git-flow's author recommends GitHub flow for continuously delivered web apps.
  - [Managing the automatic deletion of branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-the-automatic-deletion-of-branches)
    (current GitHub docs): the head branch is deleted on merge and can be restored from the pull request.
  - Expectation files: [Chromium web test expectations](https://chromium.googlesource.com/chromium/src/+/HEAD/docs/testing/web_test_expectations.md),
    [web-platform-tests metadata](https://web-platform-tests.org/tools/wptrunner/docs/expectation.html),
    [Betterer results file](https://phenomnomnominal.github.io/betterer/docs/results-file),
    [pytest `xfail_strict`](https://docs.pytest.org/en/stable/how-to/skipping.html) (all current docs).
  - Test selection at scale: [Future of Google Testing, ICST](https://conf.researchr.org/details/icst-2024/cciw-2024-papers/3/Future-of-Google-Testing)
    (2024), [Regression Test Selection at Scale](https://research.google/pubs/regression-test-selection-at-scale-4/)
    (Google, 2026), [Predictive Test Selection](https://arxiv.org/abs/1810.05286) (Meta, 2019, background),
    [Vitest `--changed`](https://vitest.dev/guide/cli.html) (current).
  - [How GitHub uses merge queue](https://github.blog/engineering/engineering-principles/how-github-uses-merge-queue-to-ship-hundreds-of-changes-every-day)
    (2024).

### D-056
- Why: the Genetics 2026 edition has already finished and the next edition isn't open yet, so there is no real
  hackathon to load at CLOSED / PREPARING (D-052).
- Goal unchanged: the flow CLOSED / PREPARING → FINISHED is ready in production, with the security fixes and a
  test for every fix.
- Order:

| # | Step | Test |
|---|---|---|
| 1 | Branching and CI (D-055) | CI green on its own pull request |
| 2 | Security fixes for this flow (tracked privately) | One regression test per fix |
| 3 | Journey test (#218), CLOSED / PREPARING → FINISHED | The production gate |
| 4 | Seeder in `seeders/production/`: staff, plus an optional block for the next edition and its hackathon | Two runs on the test DB give the same data |
| 5 | Ops: production env, `.env.example` (#236), DB backup | Smoke on pre-production |
| 6 | Walkthrough checklist (#275) on pre-production, then production deploy | Manual run |
| 7 | Stretch: PLANNED → CLOSED (#225) | Acceptance tests |

- Seeder:
  - Staff get profiles and role rows without accounts; they claim them by signing up with the same email (D-053).
  - The next-edition block (edition, seeds, scientists, hackathon, participants) loads the next real hackathon at
    CLOSED / PREPARING if PLANNED → CLOSED isn't ready in time. The seeder creates its Drive folders.
  - The rest of D-052 still holds: data in a gitignored file, a tracked example, find-or-create by natural keys.
  - Built last, when the next edition's data exists, so its shape follows real data, not guesses.
- Validation without a real hackathon: the journey test, plus the rehearsal on pre-production (D-051).
- Out of scope, added to D-052's list:
  - #228 (an evaluator in two hackathons): there is only one hackathon at a time for now.
  - #226 (meet link on on-site hackathons).
  - Loading past editions, their hackathons and works: later, with the post-hackathon stage (Phase 5d), and once
    profiles without an email are decided.
- Open: a product owner question on real participants' personal data in production (privacy notice, legal basis).
- Sources: D-052's sources for the seeder still apply.

### D-057
- Why: Supabase stacks created by current CLI versions sign tokens with an asymmetric key (ES256), while the backend
  only accepted the legacy secret (HS256). On such a stack, which is what CI starts, authenticated sockets failed
  (#284). The hosted projects still use the legacy secret, so both must work.
- How:
  - The token header's `alg` picks the check: HS256 with the secret, ES256/RS256 with the keys at
    `<SUPABASE_URL>/auth/v1/.well-known/jwks.json`, anything else rejected. The issuer is checked in both cases,
    and a token must carry an expiry and a subject.
  - The server doesn't start without `SUPABASE_URL`, `JWT_SECRET` and `JWT_ISSUER`.
  - Keys are fetched and cached by `jose` (`createRemoteJWKSet`, 10-minute cache, refetch on an unknown key id),
    within Supabase's advice not to cache them longer than its own edge cache.
  - One verifier serves HTTP (oas-tools security handler) and sockets (handshake).
- Below the expert bar, on purpose: Supabase advises against checking HS256 tokens locally and recommends moving to
  asymmetric keys. The local HS256 check stays until both hosted projects migrate (ops step, D-056 step 5); the
  HS256 path is then removed.
- Sources:
  - [Supabase, JWT signing keys](https://supabase.com/docs/guides/auth/signing-keys) and
    [JSON Web Tokens](https://supabase.com/docs/guides/auth/jwts) (current docs): verify with the published keys,
    legacy secret "no longer recommended", both trusted during migration.
  - [Supabase changelog, asymmetric keys support](https://supabase.com/changelog/29289-supabase-auth-asymmetric-keys-support-in-2025)
    (2025).
  - [jose, `createRemoteJWKSet`](https://github.com/panva/jose/blob/main/docs/functions/jwks_remote.createRemoteJWKSet.md)
    (current, v6).

### D-058
- Why: a tag like `@v4` can be moved to other code, so a compromised action repository would run in our workflows
  unnoticed. A commit SHA can't change. Pins don't update themselves, though, and the old workflows had fallen three
  majors behind (`checkout`, `setup-node` v4 while v7 was current).
- How:
  - `uses: <action>@<sha> # vX.Y.Z` in every workflow, same versions across workflows.
  - `.github/dependabot.yml`: ecosystem `github-actions` only, weekly, `target-branch: develop`, all actions in one
    group, `cooldown.default-days: 7` (skips releases pulled or patched within days).
  - Every update is tested on its own pull request: `ci.yml` uses the same actions, and `docs-test.yml` also builds
    the Pages artifact and runs when `docs-deploy.yml` changes. Only `deploy-pages` and the keep-alive script run
    after the merge (manual "Run workflow"); a failed Pages deploy keeps the previous site live.
- Not adopted:
  - Automatic revert of a failing update: a revert pull request opened with `GITHUB_TOKEN` starts no workflow, so
    the required checks never run; it would need a GitHub App, too much for a handful of updates a year.
  - Dependabot for npm packages: separate decision, far noisier.
- Sources:
  - [Security hardening for GitHub Actions](https://docs.github.com/en/actions/reference/security/secure-use)
    (current GitHub docs): pin actions to a full-length commit SHA.
  - [OpenSSF Scorecard, Pinned-Dependencies](https://github.com/ossf/scorecard/blob/main/docs/checks.md#pinned-dependencies)
    (current).
  - [Dependabot options reference](https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference)
    (current GitHub docs, read 2026-11-10): `groups`, `target-branch`, `cooldown` (only `default-days` for GitHub
    Actions).
  - [Triggering a workflow from a workflow](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)
    (current GitHub docs): events made with `GITHUB_TOKEN` don't start new runs.

### D-060
- Why: the docs promise a generic description of security work once released; without a public record the board never
  shows that work, nor which commits did it.
- At each production release:
  1. Open one issue on the roadmap board, e.g. "Security fixes released in v1.1.0". One generic line per fix, with its
     commit SHAs, which GitHub links to the commits.
  2. Close it, and link it from Phase 1 in `README.md`.
- Before the release, nothing about these fixes is public: no issue, and no `Refs #n` trailer, which would mark the
  pushed commits as security fixes while production still runs the old code.
- Considered: GitHub repository security advisories. Rejected for this project:
  - There's no field that links commits; links go in the free-text description.
  - The temporary private fork runs no CI and enforces no branch protection, which bypasses D-055.
  - For a web app (ecosystem `other`) the advisory stays in the repository, so it adds little over an issue.
- Sources (current GitHub docs, read 2026-11-12):
  - [About repository security advisories](https://docs.github.com/en/code-security/security-advisories/working-with-repository-security-advisories/about-repository-security-advisories)
  - [Temporary private forks](https://docs.github.com/en/code-security/security-advisories/working-with-repository-security-advisories/collaborating-in-a-temporary-private-fork-to-resolve-a-repository-security-vulnerability):
    "integrations, including CI, cannot access temporary private forks"
  - [Repository security advisories REST API](https://docs.github.com/en/rest/security-advisories/repository-advisories)
    (API version 2026-03-10): no field for commits or pull requests

### D-061
- Source: review of the pre-production hackathon test, 2026-11-13 (product owner and team).
- The SRS only says gender is stored if the user wants to share it (IRQ-001); it doesn't list the values, so this
  changes no SRS text.
- Values become female, male, non-binary and other. The field stays optional.

### D-062
- Source: review of the pre-production hackathon test, 2026-11-13 (product owner and team).
- Ratings are only used until team creation (as in D-052), so server memory is enough to meet IRQ-007 ("stored, in
  order to take them into account during team creation"). A database table waits until a reason for it appears.
- Accepted risk: a server restart before team creation (a redeploy, or a free-tier host sleeping when idle, see
  D-010) loses the ratings, and participants rate again.
- Rating notes:
  - Optional, one per seed, written while rating, so a participant remembers why they liked each seed.
  - Private to their author: staff and evaluators don't see them.
  - Temporary, like the ratings: kept in server memory until team creation, never stored in the database, and lost
    on a restart.
  - A new step of UC-050: pending SRS change.
- #229 (ratings table) is put on hold, not done.

### D-063
- Source: review of the pre-production hackathon test, 2026-11-13 (product owner and team).
- Why: the same seed should keep the same number on every screen and in every hackathon of an edition, so the team
  can name groups, teams and seeds by number.
- Rule:
  - A seed's number is its position among the edition's seeds sorted by the seed's creation date (oldest is 1);
    seeds created at the same time are sorted by title. Numbers are computed when read, never stored.
  - Numbers are per edition: the same seed can have another number in another edition.
  - A group or team takes its seed's number. In one hackathon each group and each team has its own seed (D-049),
    so numbers don't repeat; in different hackathons the same seed gives the same number.
  - If several groups or teams of one hackathon ever share a seed (not allowed now, may change), they are numbered
    1.1, 1.2, 1.3…
- Consequence: the order uses the seed's creation date, not the date it joined the edition. Adding an older seed to
  an edition later shifts the numbers of newer ones, so numbers are stable once the edition's seeds are set.
- Today groups and teams are numbered by their position in the list, which can differ between screens and
  hackathons.

### D-068
- Why: the log is read before every product question and decision ("check for an existing answer"). Rows that are
  facts (D-019), board admin (D-035) or long plans (D-049, D-055: about 50 lines each) make that check slower, and
  plans inside never-edited rows go stale while staying "in force".
- Rule: the three header bullets "What gets a row", "Long decisions" and "Topic". Existing rows stay as they are.
- When: a row goes in the same commit as the change it governs; a decision with no code gets its own docs commit in
  the current step. The `decision` skill records it as soon as it's made. Before, rows other than product owner
  answers waited for `/log-step`, so between the commit and that step a decision existed only in chat.
- Not adopted:
  - One file per decision with a generated index: more churn than a one-developer log needs.
  - Renaming existing topics: rows are never edited.
- Sources:
  - [When should I write an Architecture Decision Record](https://engineering.atspotify.com/2020/4/when-should-i-write-an-architecture-decision-record)
    (Spotify Engineering, 2020; background): record decisions whose reasons matter later.
  - [Documenting decisions](https://playbook.platformdev.amdigital.co.uk/Ways-of-Working/Toolkit/Architectural-Design/Documenting-Decision)
    (AM Digital playbook, current): one decision per record, link supporting design material instead of copying it.
  - [The purpose of an architectural decision record](https://www.infoq.com/articles/architectural-decision-record-purpose)
    (InfoQ): putting every decision in the log dilutes it.

### D-071
- Why: this log is the history and the other docs are the current truth (as D-034 set up for clarifications). Only
  clarifications had a rule and a check, so the other docs were updated from memory, and one cited a superseded row
  (`roadmap.md`, D-007).
- Rule: the header bullets "Rows are never edited" and "Rows are applied in the docs they change".
  - A living doc states the rule as a present fact and cites the row, without copying the why, options or sources.
  - The check skips a fully superseded row cited on the same line as its replacement: that line is a history note.
- Not adopted:
  - Copying the why into each doc: the two copies drift apart, and the never-edited row is the one that goes stale.
  - An "Applied in" list per row: rows are never edited, so the list goes stale with the next doc.
  - Checking partly superseded rows: a script can't tell which part a citation means. The supersede step covers them.
- Sources:
  - [Architecture decision record](https://learn.microsoft.com/en-us/azure/well-architected/architect-role/architecture-decision-record)
    (Microsoft Azure Well-Architected, as of 2026): append-only log; the record isn't a design guide, supporting
    material is linked.
  - [ADR process](https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html)
    (AWS Prescriptive Guidance, 2022): accepted records are immutable, replaced only by a newer one.
  - [Architecture decision records overview](https://docs.cloud.google.com/architecture/architecture-decision-records)
    (Google Cloud, as of 2026): keep records next to what they govern.
  - [How to create ADRs — and how not to](https://ozimmer.ch/practices/2023/04/03/ADRCreation.html) (Olaf
    Zimmermann, 2023): the "Mega-ADR" anti-pattern.
  - [Architecture decisions](https://gds-way.digital.cabinet-office.gov.uk/standards/architecture-decisions.html)
    (UK GDS Way, as of 2026): mark superseded records and link to the replacement.

### D-072
- Source: finding F6 (#310), production error handling review, 2026-11-15.
- Why: handlers sent their response inside the transaction, so a commit that failed left the client with a success
  response and nothing stored.
- Rule:
  - `withTransaction` holds `res.end` while the transaction runs. The response, including its OpenAPI response check,
    is built inside the transaction: an invalid response still rolls the change back.
  - After the commit the held response is sent, then the after-commit work (emails, sockets) runs.
  - If the commit fails, the held response is dropped and the error handler sends one `500` with the real cause.
  - A response sent in pieces (`res.write`, streaming) inside a transaction is an error: its first piece would reach
    the client before the commit. An endpoint that must stream commits first and streams afterwards.
  - If a response has already started when an error arrives, the error handler closes the connection instead of
    sending a second response.
- Not adopted: handlers return `{ status, body }` and the wrapper sends it after the commit. It is more explicit, but
  the response check would then run after the commit (an invalid response would leave the change stored), and it
  changes every controller.
- Cost: the order is implicit (handlers look like they respond inside the transaction). A test fails if it breaks.
- Sources:
  - [Database transactions](https://docs.djangoproject.com/en/6.0/topics/db/transactions/) (Django 6.0, 2025): the
    view builds the response inside the transaction; it is delivered after the commit.
  - [Transactions](https://sequelize.org/v6/manual/transactions.html) (Sequelize v6, 6.37 current): a managed
    transaction commits when its callback ends; respond after awaiting it.
  - [Error handling](https://expressjs.com/en/guide/error-handling/) (Express 5.x, as of 2026): when
    `res.headersSent`, don't send again; the connection is closed.
  - Precedent for holding `res.end`: [`express-session`](https://github.com/expressjs/session/blob/master/index.js)
    (1.19.0, 2026) delays it until the session is saved; `compression` (1.8.2, 2026) overrides `res.write` and
    `res.end`.

### D-074
- **Why one participants room:** the SRS has no clusters. Every hackathon used cluster 0, and `clusterNumber` was
  already marked for deletion.
- **Why staff are in both rooms:** socket.io treats a send to several rooms as one set of recipients, so each socket
  gets an event at most once. An "everyone" update goes once to both rooms, and staff aren't sent duplicates.
- **Not adopted:**
  - Keeping the cluster rooms for later: the SRS has no feature that needs them.
  - A room per role: participants, evaluators and staff get the same presentation events, so it would only add rooms
    to keep in sync.
- **Sources:** socket.io v4 docs, current as of 2026:
  - [Rooms](https://socket.io/docs/v4/rooms/): rooms exist only on the server; a send to several rooms reaches each
    socket once.
  - [Server API](https://socket.io/docs/v4/server-api/): `to([...])`, `except`.

### D-078
- Source: user, 2026-11-27: production must be deployed as soon as possible.
- Before the deploy, in order:

| # | Step | Test |
|---|---|---|
| 1 | Security fixes for this flow (tracked privately), with #296, which comes with them | One regression test per fix |
| 2 | Seeder #279, staff only | Two runs on the test DB give the same data |
| 3 | A privacy fix for the production logs (tracked privately), only if its quick form holds | Its check |
| 4 | Walkthrough checklist #275 on pre-production | Manual run: the gate for this deploy |
| 5 | Production env check, then deploy from `main` | Smoke on production |

- After the deploy, each done before:

| Item | Done before |
|---|---|
| Journey test #218 | The next release, whose gate it becomes |
| Database backups #237 (D-077) | Real participants' data reaches production (the next edition's sign-ups) |
| Seeder next-edition block, or PLANNED → CLOSED #225 | The next hackathon |
| `.env.example` #236 | No deadline: developer convenience |
| Rest of the hardening, and the logs fix if it didn't go before (tracked privately) | Real participants' data, where it applies |

- Accepted: the first deploy is gated by a manual checklist, not the automated journey test; production has no
  backups until #237, while it holds only staff.
- Not adopted: D-056's order (journey test and ops before the deploy): a later deploy, with no protection the
  first deploy needs.
- Unchanged from D-056: the goal, one test per fix, #225 as a stretch.

### D-080
- **Why:** a map or a flower belongs to one hackathon, but today it only stores its seed. Since a seed can be in
  several hackathons (D-063), a lookup "by hackathon" through the seed also returns the other hackathon's maps and
  flowers.
- **How:** a `hackathonId` foreign key on `conceptual_maps` and `flowers`, filled for existing rows by the
  migration, part of their keys, and used by every lookup by hackathon.
- **Not adopted:**
  - Keep deriving the hackathon through the seed and the participations: maps and flowers with no participants yet
    have no participation to go through.
  - Forbid a seed in two hackathons: against D-063.
- **Sources:** the usual way to scope shared tables is a scoping column on every row, not one derived through joins:
  - Citus docs, [Multi-tenant schema migration](https://docs.citusdata.com/en/v12.1/develop/migration_mt_schema.html)
    (v12.1, 2023): add the tenant column to tables that reach it only through a foreign key, backfill it, and
    include it in keys.
  - AWS Well-Architected SaaS Lens,
    [Preventing cross-tenant access](https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/preventing-cross-tenant-access.html)
    (2023): each row carries the key that scopes access to its own data.
- **Timing:** production has one hackathon at first, so the fix waits until after the first deploy.

### D-081
- Why: each answer was written twice, as a row and as a clarification. Its date and earlier wordings are already in
  git (`git log -p docs/project/clarifications/`), and the existing-answer check reads `clarifications/` anyway.
- Rule: the header bullets "What gets a row" and "Answers in `clarifications/`"; `clarifications/README.md`.
- Kept: a row for an answer that forces a design choice costly to reverse (e.g. D-062, D-074). Existing rows stay,
  and `check_clarifications.py` still checks they are cited.
- Not adopted: a row per answer (D-068): two copies of every answer.
- Sources:
  - [Architecture Decision Record](https://www.martinfowler.com/bliki/ArchitectureDecisionRecord.html) (Martin
    Fowler, updated 2026): a record captures one significant decision with its context and consequences.
  - [ADR process](https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html)
    (AWS Prescriptive Guidance, 2022, current): requirements are inputs to architecturally significant decisions,
    not records themselves.
  - Specification by Example (Gojko Adzic, 2011; background): the specification is living documentation, kept
    current in one place.

### D-082
- Why: the per-use-case tests already check 401/403 from their briefs (6 test files). A matrix would test the same
  rules twice, so one bug shows red twice and a rule change means editing two places. The use case's actor column is
  where access is defined, so its brief is the natural home.
- Rule: plan §4.10 (checklist) and the briefs README (every brief with a restricted operation has a guest case and a
  wrong-role case). Replaces the FRQ-001 plan line "every restricted operation rejects a guest (401)".
- Not adopted:
  - A matrix replacing the per-use-case access tests: access cases would leave the briefs that define the actors.
  - A matrix only for operations no brief tests: its scope shrinks as briefs grow and is hard to see.
- Sources:
  - [Long Live the Test Pyramid](https://www.smashingmagazine.com/2023/09/long-live-test-pyramid/) (Smashing
    Magazine, 2023): don't test the same behaviour at several levels; each check has one home.
  - [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) (Ham Vocke, 2018;
    background, confirmed by the 2023 source): avoid test duplication across suites.

### D-086
- Why: the SRS lets a user hold several roles at once (BRU-001, FRQ-003). In internal hackathons the designer is
  usually facilitator, evaluator and participant (user, 2026-12-02). The real-time connection always took the
  highest role, so a staff member who took part could neither edit their group's live map nor vote seeds.
- Why one role per connection: every real-time check reads a single role per connection (D-074 rooms), so they
  stay as they are. Switching opens a new connection; closing the old one stores the open group maps.
- Rule: `clarifications/general.md` "Actors".
- Not adopted:
  - Both screens on one page (e.g. a "My group" panel in management): two connections or a multi-role connection,
    and the screens weren't built to sit together. Large rewrite.
  - All the user's roles on one connection: every real-time check would have to handle a set of roles.
  - The view chosen by the phase: the facilitator needs management in every phase to move phases.
  - A second account per role: a second login, and one person's work split in two.
- Sources:
  - [Switch roles](https://docs.moodle.org/502/en/course/switchrole) (Moodle 5.0 docs, 2025): a user with several
    roles switches the course view to one of them from the user menu.
  - NIST RBAC model, ANSI/INCITS 359 (2004, revised 2012; background, confirmed by the current
    [NIST CSRC RBAC page](https://csrc.nist.gov/groups/SNS/rbac/index.html)): a user activates a subset of their
    roles in each session, and can hold several sessions.
  - [Middlewares](https://socket.io/docs/v4/middlewares/) and
    [The Socket instance](https://socket.io/docs/v4/server-socket-instance/) (socket.io v4 docs, current as of
    2026): authorization and state belong to each connection (`socket.data`), checked on the server.

### D-087
- Why: a new Google account got no profile, so that email could never register.
  - The trigger was left out of the migrations in July 2025.
  - Pre-production's version only adds a pre-registration; production's inserts a profile without `authId`.
  - Rebuilding the flow before the first deploy would take about half a day and touch the account-check middleware
    (user, 2026-12-04).
- Rollback: the migration's `down()` recreates a corrected trigger (fills `authId`, lowercases the email,
  `ON CONFLICT DO NOTHING`, adds the provider pre-registration).
- Not adopted:
  - Keeping a trigger (Supabase's documented pattern): if it fails, every sign-up fails, and the backend already
    creates the profile within the registration's transaction.
  - Building Google sign-up now: see Why.
- Sources: [Supabase, User Management](https://supabase.com/docs/guides/auth/managing-user-data) (docs, 2026): the
  trigger pattern, and its warning that a failing trigger blocks sign-ups.

### D-088
- Source: user, 2026-12-07. Production's root folder was wrong, and changing it needed a redeploy.
- How it works:
  - A migration copies each environment's env value into the row; `down` removes it.
  - If the row is missing, edition creation answers 503 and stores nothing.
  - The Drive refresh token is read the same way, from the same table.
- Not adopted:
  - Keeping the env variable: every change needs a redeploy.
  - Caching the value in memory: a change would need a restart.
  - A config service (AppConfig and similar): too much for one value.
  - An admin endpoint: Studio is enough for staff for now.
- Accepted: no validation step before a change applies. A wrong ID only fails at the next edition creation.
- Sources: [AWS Well-Architected, DevOps Guidance DL.EAC.4](https://docs.aws.amazon.com/wellarchitected/latest/devops-guidance/dl.eac.4-implement-continuous-configuration-for-enhanced-application-management.html)
  (docs, 2024): static vs dynamic configuration; [AWS Cloud Operations blog, decision-making framework for
  configuration](https://aws.amazon.com/blogs/mt/decision-making-framework-for-configuration-with-aws-appconfig)
  (2023): values worth changing at runtime are dynamic, environment-level values stay static.

### D-089
- Why: the hackathon's real-time features run on Socket.IO, which needs a direct WebSocket.
  - Netlify rewrites don't forward WebSocket upgrades. Socket.IO would fall back to long-polling.
  - Proxied requests time out after about 26 s. A long-poll is held for up to 25 s, and a Render free
    cold start takes longer than 26 s.
  - On the subdomain, the upgrade answers 101 (checked on both environments, 2026-12-11).
- Setup: DNS at OVH (CNAMEs `api`, `api.pre`, `docs`); `VITE_API_URL` per Netlify site; site `url` and
  `baseUrl: '/'` in `website/docusaurus.config.js`. GitHub redirects the old
  `sciart-org.github.io/AppSciArt/…` links on its own.
- Not adopted: `appsciart.ovh/api` through a Netlify proxy: same origin, but the WebSocket and timeout limits above.
- Sources:
  - Netlify Docs, "Rewrites and proxies", limitations (2026).
  - Netlify Docs, "Real time" (2026): WebSockets only for code that runs on Netlify itself.
  - Netlify Support Forums, "Does Netlify support Websocket proxying", staff answer (undated; matches the 2026 docs).
  - Socket.IO Docs v4, "Behind a reverse proxy" (2026): the proxy must forward `Upgrade`.
  - Render Docs, "Custom domains" (2026); GitHub Docs, "Verifying your custom domain for GitHub Pages" (2026).

### D-090
- Why: shared parts were scattered by kind (`buttons/`, `cards/`, `messages/`) and styled with global class names,
  raw colours and `vw` widths, so styles collided and screens broke on phones.
- Rules: a part used by one feature lives in it and moves to `components/domain/` when a second feature needs it;
  no barrel (`index.js`) files; inline `style={{}}` moves to modules when a screen is touched.
- Below the bar: no brand palette yet (it needs the product owner); the accent is the existing heading ink colour.
- Not adopted: Tailwind (new dependency, utility classes against the "plain CSS next to the component" rule);
  runtime CSS-in-JS (falling out of use, runtime cost); folders by kind of component (see Why).
- Sources:
  - [Bulletproof React docs](https://github.com/alan2207/bulletproof-react/tree/master/docs) (maintained, read
    2026-12): `app` / `components` / `features`, import direction, no barrel files.
  - [Vite, CSS Modules](https://vite.dev/guide/features#css-modules) (docs, 2025): built in, no new dependency.
  - [W3C Design Tokens Format Module 2025.10](https://www.designtokens.org/tr/2025.10/format/) (2025): tokens by role.
  - [Utopia](https://utopia.fyi/) (2021, guides 2023–2024): fluid `clamp()` type steps instead of breakpoints.
  - [MDN, `<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog) (2025): `showModal()` gives
    Escape, focus and an inert background.

### D-091
- Why these texts: ASTER+S is a University of Seville research project, and the University's instructions make it
  the controller of any research processing personal data, application design included (decided 2026-12-04). Its
  information clause sets the legal basis, the Data Protection Officer and the supervisory authority (CTPDA). The
  accessibility statement is required of public universities' websites and apps (RD 1112/2018).
- Both languages: the app's interface is in English. Spanish prevails: the provider is a Spanish public body.
- Markdown files: edited without touching the code; values such as the support address and the date are filled in
  by the app. Minimum age 14: LOPDGDD art. 7.
- Not adopted: ASTER+S or the developer as controller (against the University's rules); a commercial template
  generator; Spanish only (unreadable for part of the audience, GDPR art. 12).
- Sources:
  - University of Seville DPO, [personal data in research activities](https://osi.us.es/sites/osi/files/doc/pd/directrices/instruccionesactividadesinvestigacionpd.pdf)
    (undated, current in 2026); [information clause ARS6/2023](https://osi.us.es/sites/osi/files/doc/pd/ciinvestigacionuniversitaria.pdf) (2023).
  - CRUE, [data protection in research projects](https://www.crue.org/wp-content/uploads/2024/09/Doc.-2-Guia-Proyectos-Investigacion.pdf)
    (2024): the university is the controller; minors consent from 14.
  - EDPB, [transparency guidelines WP260 rev.01](https://www.edpb.europa.eu/system/files/2023-09/wp260rev01_en.pdf)
    (2018, current): layered notices.
  - PAe, [model accessibility statement](https://administracionelectronica.gob.es/pae_Home/va/dam/jcr:da4785f6-6c22-4d67-a466-3b62c4f10056/RECOMENDACIONES-MODELO-EUROPEO-ACCESIBILIDAD-acc.pdf) (2020).

### D-092
- Why: a licence must state the rights, uses, duration and territory, or Spanish law limits it to 5 years and Spain
  (LPI art. 43). The privacy policy already lists catalogues and exhibitions as a purpose.
- Group work: each author grants the licence for their own part (LPI art. 7). Hackathon participants aged 14–17 need
  a parent's or guardian's authorisation (`clarifications/general.md`).
- Not adopted:
  - Platform only: each catalogue or exhibition would need a separate agreement; widening it later needs every
    author to accept again.
  - An open licence (CC BY-NC): it cannot be withdrawn once works are published.
- Sources: [OpenAI hackathon terms](https://openai.com/policies/hackathon-terms/) (current in 2026): entrants keep ownership,
  moral rights included; [Google Open Source, participating in hackathons](https://opensource.google/docs/hackathons/)
  (current in 2026): assignment of IP as a condition of entry is grounds to decline.

### D-093
- Why `react-markdown`:
  - Safe by default: it builds React elements, with no `dangerouslySetInnerHTML`, so it needs no sanitizer.
  - Its `components` option turns the links between texts into router links, so they don't reload the app.
  - It belongs to the remark family that the docs site's Docusaurus also uses (D-054), so the texts can be reused
    there (D-091).
- Cost: a bigger bundle, paid only on the legal pages because they load lazily.
- Date from git: it updates itself on every change to a text. Netlify keeps the full history (community answers;
  Netlify's docs don't say). The build fails rather than show a wrong date.
- Not adopted:
  - `marked` + `dangerouslySetInnerHTML`: needs a sanitizer such as DOMPurify, and its links reload the app.
  - Turning the Markdown into HTML at build time with a Vite plugin: the available plugins are small and little
    maintained, or we'd write our own. Same HTML insertion and same reloading links, for little gain on 3 short pages.
- Sources:
  - [react-markdown 10.1.0 readme](https://fastly.jsdelivr.net/npm/react-markdown@10.1.0/readme.md) (2025)
  - [markdown-it security](https://github.com/hackmdio/markdown-it/security) (current)
  - [TanStack Markdown, security](https://tanstack.com/markdown/latest/docs/core-concepts/security) (current)
  - [Vite features: glob import](https://vitejs.dev/guide/features) (current)
  - [Netlify forum: clones are not shallow](https://answers.netlify.com/t/please-confirm-repo-clones-are-not-shallow/86587)
    (2023)

### D-094
- Why:
  - RD 1112/2018 allows a self-assessment.
  - The OAW method is how Spain applies the EU's simplified monitoring (Decision 2018/1524).
  - Automated tools find only part of the issues, so manual checks are needed.
- Failures are listed, not fixed first: the statement can be published sooner as "partially compliant", and the
  fixes are planned on the board.
- Not adopted:
  - An in-depth review of every requirement: too much for one developer before the first testers.
  - A certification by an accredited body (RD art. 17.5): it costs money and isn't required.
- Sources:
  - OAW, [simplified monitoring method](https://working.mde.es/Galerias/defensadocs/ACC-OAW-Metodologia-Seguimiento-Simplificado-UNE-EN301549.pdf)
    (2022)
  - GOV.UK, [public sector monitoring](https://www.gov.uk/guidance/public-sector-website-and-mobile-application-accessibility-monitoring)
    (2024)
  - UK Department for Education, [tools and testing](https://accessibility.education.gov.uk/knowledge-hub/tools-testing)
    (current): tools catch about 30–40% of issues
  - Deque, [automated testing coverage](https://www.deque.com/de/automated-accessibility-testing-coverage/) (2021,
    vendor)

### D-095
- Why: each edition already has its own look on its cover. Two stored colours are all staff enter; everything else
  is generated, so a new edition needs no design work.
- Rules: each colour is optional on its own, and the site is themed only when both are set; values are stored
  lowercase; every role sees them, since every visitor sees the theme. How the theme is built: `CLAUDE.md`,
  "Edition theme".
- Not adopted: a `/editions/active` endpoint (Home already loads the list; user's call); storing a full palette
  (12+ values per edition for staff to enter); colours extracted from the logo image (unreliable, needs a Drive
  fetch); one global theme in `app_configs` (the colours belong to each edition).
- Sources: all derive every colour role from one seed colour, so only the seeds are stored.
  - [Material Design 3, dynamic color](https://m3.material.io/styles/color/dynamic/user-generated-source) (Google,
    2021, docs read 2026-12): roles mapped from tones of a source colour.
  - [Radix Colors](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale) (docs
    2023–2025): 12-step scales, one job per step.
  - [Adobe Leonardo](https://leonardocolor.io/) (2020, maintained 2024): colours generated to reach a target contrast.
  - [WCAG 2.2](https://www.w3.org/TR/WCAG22/) (W3C, 2023): 4.5:1 for text, 3:1 for large text and graphics.
  - [CSS Color 4, `oklch()`](https://www.w3.org/TR/css-color-4/#ok-lab) (W3C, 2025): perceptually even lightness.

### D-096
- Why:
  - Accepting the terms is a contract: relying on it means showing who accepted which version, and when.
  - Re-acceptance after a change to the terms (terms of use §12) needs to know who accepted before the change.
  - The same checkbox declares the user is at least 14, so the date also records that declaration.
- Only the date: the version follows from it, and nothing more is needed to prove acceptance (data minimisation,
  GDPR art. 5.1.c). The privacy policy lists the date among the account data.
- Not adopted:
  - Checking the checkbox without storing anything: nothing to show later, and past acceptances can't be recovered.
  - IP address and user agent, as clickwrap vendors suggest: more personal data than proving acceptance needs.
  - A table of acceptances per terms version: not needed until re-acceptance is built.
- Sources (below the usual bar: no EU or Spanish authority found that addresses acceptance records directly; the
  clickwrap sources are vendors writing on US law):
  - Ironclad, [clickwrap legal cases](https://ironcladapp.com/journal/legal-operations/clickwrap-legal-cases/)
    (current, vendor): proof of a given user accepting a given version at a given time
  - DocuSign, [click legality white paper](https://www.docusign.com/en-ca/sites/default/files/resource_event_files/click_legality_white_paper.pdf)
    (undated, vendor)
  - EDPB, [accountability](https://www.edpb.europa.eu/topics/accountability-and-compliance-tools/accountability_en)
    (current)
  - EDPB, [Guidelines 4/2019 on data protection by design and by default](https://edpb.europa.eu/sites/default/files/consultation/edpb_guidelines_201904_dataprotection_by_design_and_by_default.pdf)
    (2020)
  - Mastodon, [TermsOfService entity](https://docs.joinmastodon.org/entities/TermsOfService/) (4.4, 2025): terms
    kept as dated versions

### D-097
- Source: user, 2026-12-22. Steps and their items: `roadmap.md`, "Real data in production".
- Order:

| # | Block | Holds |
|---|---|---|
| 1 | Real data in production | Prerequisites (Drive error fix, production Drive back on its earlier account and root folder), profiles without email (D-098), product images, the data file, who sees flowers, a privacy-policy section on past authors, then the seeder on pre-production and production. Several of these run in parallel (roadmap) |
| 2 | Fruits and team budgets | Fruits from development to publication (Phase 5d); team budgets once ASTER+S specifies them |
| 3 | Database backups #237 | Before any real hackathon (sign-ups) |
| 4 | The rest | Remaining legal tasks (3.19), the testers' guide (3.15), the journey test (#218), the rest of D-078's list |

- Why: ASTER+S wants the platform to show its past editions; their seeds, flowers and fruits are public already in
  the catalogues.
- Backups: the seeded data can be loaded again from its file, so it needs no backup; data entered by real users
  does (D-078's deadline stands).
- Not adopted: keeping D-078's order (legal tasks and the testers' guide first): the user's call.

### D-098
- Why: the catalogues give past authors' names only, and an email is not needed to credit an author. Data
  minimisation (GDPR art. 5.1.c) argues against looking emails up just to fill a column.
- How: `user_profiles.email` becomes nullable. Code that looks users up by email handles profiles without one;
  sign-up never claims them, staff link them (4.7). The SRS item "Email" (users authenticate with it) still holds for
  accounts.
- Lawful ground (to confirm with the University's Data Protection Officer in the processing form):
  - The University is a public body, so its ground is a task in the public interest (art. 6.1.e), spreading
    research and culture; ASTER+S, a private association, would rely on legitimate interest (art. 6.1.f).
  - The names are public already in the catalogues, and authors have a right to be named on their work (Spanish
    intellectual property law, TRLPI art. 14.3).
  - Information duty (art. 14): a privacy-policy section on past authors naming the catalogues as the source;
    individual notice is not required without contact details (art. 14.5.b, disproportionate effort).
  - Objection (art. 21): a past author is removed on request.
- Not adopted:
  - A separate table of credited authors outside user profiles: two ways to be an author, and flowers and fruits
    would need reworking.
  - Placeholder emails: fake data, and a risk of emailing strangers.
- Sources: authors kept apart from accounts, with the name as the only required field:
  - [DataCite Metadata Schema 4.5, Creator](https://datacite-metadata-schema.readthedocs.io/en/4.5/properties/creator/)
    (2024): name required; identifier and affiliation optional.
  - [Linked Art, Actor](https://linked-art.netlify.app/model/actor/) (Getty and partners, current): a work's
    production is carried out by a Person record, not an account.
  - EDPB (WP29), [Guidelines on transparency, WP260 rev.01](https://www.edpb.europa.eu/system/files/2023-09/wp260rev01_en.pdf)
    (adopted by the EDPB, current): Article 14 exceptions, disproportionate effort.

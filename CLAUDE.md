# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

AppSciArt is a monorepo with an Express/Sequelize backend in `backend/` and a React 19/Vite frontend in `frontend/`. The platform manages SciArt editions, hackathons, and the "products" created in them (seeds → flowers → fruits). Auth is handled by Supabase, the database is Postgres, and real-time hackathon features use socket.io.

## Commands

Run from the repo root:
- `npm run dev`: backend (port 3000, `NODE_ENV=development`) and frontend (Vite, `VITE_API_URL=http://localhost:3000`)
- `npm run test:dev`: backend against the **testing** DB, plus the frontend
- `npm run lint` / `npm run lint:fix`: both packages. Husky pre-commit runs lint-staged (`lint:fix`) on staged files.

Run from `backend/`:
- `npm run db:migrate` / `db:migrate:test`
- `npm run db:seed` / `db:seed:test` (and `:undo` variants)
- `npm run db:reset`: undo and re-run every seeder, rebuilding the sample dataset (Drive folders included)
- `npm run db:migrate:preprod` / `db:seed:preprod` / `db:reset:preprod`: the same against pre-production
- `npm run db:migration:create <name>` / `db:seed:create <name>`
- `npm run db:ui` / `db:ui:test`: open Supabase Studio (54323 dev / 54333 test)
- Local Supabase stacks live in `backend/db/dev/supabase` and `backend/db/test/supabase`. Start one with the Supabase CLI from that directory.
- Swagger UI is at `http://localhost:3000/docs` while the server runs.
- `npm test`: acceptance tests (Vitest) against the local testing Supabase stack. `npm run test:watch` runs them in watch mode. See `backend/tests/HELPERS.md`.

Run from `frontend/`:
- `npx playwright test`: e2e tests in `frontend/tests/`
- Single test: `npx playwright test tests/foo.spec.js -g "test name" --project=chromium`

## Environments

`NODE_ENV` is one of `development`, `testing`, `pre-production`, `production`, and it selects:
- the `.env.<env>` file in `backend/` (loaded via `dotenv-flow`)
- the Sequelize config in `src/config/config.cjs`
- the seeder folder (`SEEDERS_FOLDER_BY_ENV` in `.sequelizerc`, D-050):

| `NODE_ENV` | Seeders folder |
|---|---|
| `development`, `pre-production` | `src/seeders/sample/` (sample dataset, built from `factories/`) |
| `testing` | `src/seeders/testing/` |
| `production` | `src/seeders/production/` |

`pre-production` is only used locally, to migrate and seed the pre-production database from `.env.pre-production`.
The deployed pre-production server runs with `NODE_ENV=production`.

Hosted databases (`.env.pre-production`, `.env.production`) connect through Supabase's transaction pooler (port
6543), so a session-level `SET` sticks to a shared connection and leaks into later work. Keep settings
transaction-scoped: `BEGIN READ ONLY … COMMIT` for read-only checks, `SET LOCAL` otherwise.

Seeders that create auth users go through `src/seeders/supabaseAdmin.js` (service-role key).

The Google Drive root folder is the `DRIVE_FOLDER_ID` row of `app_configs`, not an env variable (D-088). The app
reads it each time it creates an edition, so a change in Supabase Studio applies without a restart.

Emails are sent with Resend (`src/emails/resend.js`). Outside production, set `EMAIL_REDIRECT_TO` in `backend/.env.<env>` to send every email to that one address instead of the real recipients. It is ignored when `NODE_ENV=production`.

## Backend architecture

**The OpenAPI spec drives routing.** `src/app.js` (`createApp`) builds the app and initializes `@oas-tools/core` using `.oastoolsrc`, with the spec at `api/oas-file.yaml` plus `api/paths/*.yaml` and `api/components/`. Each path declares `x-router-controller: <file>` and `operationId: <exportedFn>`, which map to `src/controllers/<file>.js`. Request **and response** validation is strict. When adding or changing an endpoint:
- Update the YAML.
- Make sure the response shape matches the schema, or the request fails.
- For public endpoints, set `security: [{}]` in the spec.

The layers are controllers → services → repositories → models:
- **Controllers** wrap handlers in `withController` (`controllerHandlers.js`). It opens a Sequelize transaction exposed as `req.transaction`, maps thrown errors with `.status` to HTTP responses, and supports `addAfterCommit` callbacks (e.g. emails, socket broadcasts).
  - The response reaches the client only after the commit (D-072): send it whole with `res.send`; `res.write` inside the transaction throws.
- **Authorization** happens in controllers via `validateAuthenticated` / `validateStaff` (`middlewares/authMiddleware.js`). The current user is resolved from the JWT email to a `UserProfile`.
- **Services** contain business logic. They throw with `errorThrower(condition, message, status)` (`services/errorThrower.js`), use mappers in `services/mappers/`, and use reusable Sequelize includes in `services/includes/`.
- **Roles** are defined in `services/Roles.js`:
  - STAFF = Administrator/Designer/Facilitator
  - EVALUATOR
  - PARTICIPANT
  - SCIENTIST
  - PUBLIC

  Role tables live in `models/roles/`. Repositories pick a Sequelize scope per role (e.g. `HACKATHON_SCOPE_BY_ROLE` in `hackathonsRepository.js`) to control which fields and rows each role sees.
- **Models**: registered in `models/index.js`, with join tables in `models/intermediate/`. The schema changes only through migrations in `src/migrations/`; never alter tables by hand.
  - Emails are stored lowercase: the `UserProfile` and `EarlySignup` setters normalise them (`normalizeEmail` in
    `models/modelUtils.js`), and lookups compare the lowercased value exactly. Raw inserts (`bulkInsert`) lowercase
    them themselves.
- **Hackathon lifecycle** uses the state pattern in `src/states/` (PLANNED → OPEN → CLOSED → FINISHED). Phase changes are broadcast over sockets (`sockets/hackathonPhases.js`).
- **Sockets** (`src/sockets/`): socket.io with JWT authorization, used for diagramming (conceptual maps) and group/team presentations.
- **Integrations**:
  - Emails: Resend with EJS templates in `src/emails/templates`
  - Files: Google Drive (`config/drive.js`, `services/driveService.js`)
  - `scripts/keep-supabase-alive.js`: run by a scheduled GitHub workflow

Style: ESLint `standard` (no semicolons, space before function parens), ES modules. No comments: code explains itself through names (helper functions, named constants). Put any non-obvious "why" in docs.

## Frontend architecture

**Folders** (imports flow shared → features → app, D-090):

| Folder | Holds |
|---|---|
| `src/app/` | `App.jsx`: shell (navbar, `<main>`, footer) and routes |
| `src/styles/` | `tokens.css` (colours, type steps, spacing, radii, shadows), `base.css` (reset, typography, focus), `utilities.css` (shared helper classes) |
| `src/components/ui/` | Generic parts with no domain words: `Button`, `TextLink`, `Table`, `Modal`, `Loading`, `EmptyState`, `Dropdown`, `ImageRenderer`… |
| `src/components/form/` | `FormInput`, `FormSelect`, `EditableFormInput`/`EditableFormCreator`, `SubmitCancelButtons` |
| `src/components/layout/` | `AppNavbar`, `AppFooter`, `SocialNetworks` |
| `src/components/domain/` | SciArt parts used by several features: products, roles, `HackathonCard`, `ParticipantList`, admin buttons |
| `src/features/<domain>/` | Pages by domain (auth, editions, errors, hackathons, home, products, users), each with its own router component and a `components/` folder for parts used only there |

- Shared code (`components/`, `utils/`) never imports from `features/`. A part used by one feature lives in that
  feature; when a second feature needs it, it moves to `components/domain/`.
- API calls go through the `useFetcher` hook (`src/utils/useFetcher.js`). It attaches the JWT from `token.service.js`, handles expired sessions by redirecting to `/signin`, and shows errors. Use it instead of raw `fetch`.
- Real-time features use `src/utils/useWebSockets.js`.
- Legal pages (`features/legal/`) read the Markdown texts in `docs/legal/` with `react-markdown` (`remark-gfm` for
  tables) and fill in their placeholders; the "last updated" dates come from git at build time (D-091, D-093).

**Styles** (D-090):
- Use the tokens (`var(--color-ink)`, `var(--space-m)`, `var(--step-1)`), never raw colours or `vw` widths: widths
  are `min(100%, …)` so screens work from 320px up.
- New components use CSS Modules (`Name.module.css` next to `Name.jsx`). Older feature styles are plain CSS files
  next to their components; move them, and inline `style={{}}`, to modules when touching a screen.
- `Button`: `variant` is `primary` (one main action per section), `secondary` (default), `ghost` or `danger`;
  `to="/path"` renders a link, `pressed` marks the selected option of a `SelectorBar`. `type` is the HTML type:
  give non-submit buttons inside a form `type="button"`.
- `Modal` is the native `<dialog>` opened with `showModal()`; Escape closes it only when `onClose` is given.

**Edition theme** (D-095): the newest active edition's two colours theme the site.
- Primary is the cover lettering colour, secondary the cover background. `useEditionTheme` (in `App.jsx`) picks the
  edition and sets the `--color-edition-*` and `--color-logo-*` tokens on `<html>`; components read only those
  tokens. Their defaults in `tokens.css` are the neutral look, kept when no edition is themed.
- No flash of the neutral look: the theme edition is saved in `localStorage` and applied before the first paint.
  With nothing saved, `App` renders only once `GET /editions` settles, or after 1.5 s at most so a sleeping backend
  never blanks the page; the response always refreshes the saved theme.
- `utils/editionTheme.js` builds each colour's 12-step OKLCH scale and gives each role the shade that meets WCAG 2.2
  AA on its background (4.5:1 text, 3:1 large text and graphics). A colour moves only in lightness, only when text on
  it would fail.
- Logos (`components/ui/logos/`) are SVG: petals in primary, centre and accents in secondary. When the primary is
  under 3:1 on white and the secondary isn't, the two swap.
- Colour stays in brand and main-action places: navbar badge and current item, primary buttons, links, focus rings,
  Home band, footer line, logos and loading flower. Cards, tables, forms and secondary buttons stay neutral.

## Docs

- `docs/project/`: production roadmap, decisions, product owner clarifications per use case, and the acceptance
  testing plan. Start at `docs/project/README.md`.
- `docs/diagrams/`: conceptual and domain diagrams (PlantUML sources and PNGs).
- The rest of `docs/` (thesis memoir sources) is local and not tracked.

Writing documentation (any type: docs, briefs, decisions, issues, PR text, skills): readability comes first.
- Prefer tables and bullets. No paragraphs with lots of text.
- Keep a balance between short prose and lists. More than 8 bullets in a row is too many: group them under
  sub-headings, turn them into a table, or say it in a short paragraph.
- One idea per bullet; split long bullets into sub-bullets.
- Lead with the point; put details and examples after it.

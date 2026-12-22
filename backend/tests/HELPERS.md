# Acceptance test helpers

Acceptance tests check AppSciArt against its requirements (SRS) through the public API and sockets only.
Test files import everything from `tests/support/index.js` and nothing from `src/`.

```js
import { describe, it, expect } from 'vitest'
import { asGuest, as, facilitator, anAnnouncedEdition } from '../support/index.js'
```

Run them with `npm test` from `backend/`. Each test file starts from a clean state:
- the database holds only the base users,
- a fresh app is running,
- the fake Drive is empty, the app's Drive access works and its Drive root folder is `FAKE_DRIVE_ROOT_FOLDER_ID`,
- the email outbox is empty and email delivery works.

Tests inside one file share that state, except email failures (`failEmailDelivery`) and recorded server crashes,
which reset after each test. Files run one at a time.

Prerequisites: the local testing Supabase stack running (`supabase start` in `db/test/supabase`), migrated
(`npm run db:migrate:test`) and seeded (`npm run db:seed:test`). The suite refuses to run against anything
that isn't local. Seed only once, on an empty database: the testing seeders aren't tracked (no `SequelizeData`),
so `db:seed:test` must not run again on a seeded database. Between files, the reset keeps the base users.

## Baseline
`tests/baseline.json` lists every passing test as `file > describe > … > test`, sorted. Failing tests stay
red and unlisted, so CI can stay green while open findings exist (D-055).

| Command | Does |
|---|---|
| `npm run test:baseline` | Runs the suite and adds new passes. Refuses, and lists them, if a listed test fails or is missing |
| `npm run test:baseline:check` | What CI runs: fails on a regression and on a new pass left unrecorded |
| `npm run test:baseline -- --drop "<key>"` | Removes one listed test that fails or no longer exists (renamed, deleted); repeat the flag for more |

- A new pass: run `npm run test:baseline` and commit `tests/baseline.json` with the change that made it pass.
- A renamed test: drop the old key and run again, so the rename shows in the diff.
- Test names must be unique within a file; the script refuses duplicates.

## Rules
How a test file is written: the `acceptance-test-writer` agent (`.claude/agents/acceptance-test-writer.md`). For
the helpers below: fixtures only arrange; `sentEmails()`, `undeliveredEmails()` and `drive.*` only check what went
to the email and Drive services.

### Where helpers live
| Kind | Lives in | Examples |
|---|---|---|
| Plumbing: protocol or timing knowledge that must be the same in every file | `tests/support/`, documented here, tested in `tests/infra/` | `emit`, `toBeRefused`, `socketAs`, `arrivalOf`, `absenceOf`, `fieldsOutsideAllowed` |
| Expectations and actors from the brief | the test file, even when another file repeats them | allowed-field constants, expected messages, actor lists |
| One-line helpers that read at a glance | the test file, even when another file repeats them | `idsOf`, `sortedKeysOf` |
| Domain helpers of one use case | the test file | fixture combinations, senders like `submit(socket, ratings)` built on `emit` |

- A test file never defines its own copy of plumbing. If a file needs plumbing that isn't here, it's added to
  `support/` with an infra test and a line in this file, and every file uses that one copy.
- The test for plumbing: changing it should mean changing it in one place (a wait, a protocol detail, a failure
  message). If it only saves typing, it stays in the file.

## Actors (base users)
Plain functions (no `await`). Each returns `{ id, authId, email, password, name, surname }` (`id` is the user
profile id). They work inside tests and hooks, not at the top of a `describe` body, because the users are loaded
when the file starts.
There are 15 of each (`n` = 1–15); the same `n` is always the same person.

| Helper | Who |
|---|---|
| `administrator(n)` | Administrator |
| `designer(n)` | Designer |
| `facilitator(n)` | Facilitator |
| `participant(n)` | A registered user with no staff role |
| `participants(count, from = 1)` | `participant(from)` … `participant(from + count - 1)` |

A number outside 1–15 throws.

Inspiring scientists and evaluators aren't separate users. Give a participant that role with `aScientistOf` or
`anEvaluatorOf`.

## Calling the API
| Helper | Meaning |
|---|---|
| `asGuest()` | client with no token |
| `await as(user)` | client logged in as `user` (real login against the local Supabase Auth) |
| `withToken(token)` | client sending a raw bearer token |

A client has `get/post/put/patch/delete(path)`, which return a supertest request: chain `.send(body)`,
`.query({...})`, then `await` it for `{ status, body }`. Paths are the ones in `api/oas-file.yaml`,
e.g. `/editions`, `/hackathons/{id}`.

```js
const api = await as(designer(1))
const res = await api.post('/editions').send({ name: 'E1', year: 2026 })
```

Every client also has `options(path)`. Set any request header with `.set(name, value)` before awaiting.

### Response shapes
- `fieldsOutsideAllowed(item, allowed)` → the keys of `item` that aren't in `allowed`.
  - Compare it with `[]`, so a red test lists the extra fields.
  - Keep each response's allowed set as a named constant in the test file, e.g. `ALLOWED_EDITION_LIST_FIELDS`.

```js
expect(fieldsOutsideAllowed(res.body, ALLOWED_EDITION_DETAILS_FIELDS)).toEqual([])
```

### CORS
- Send an origin with `.set('Origin', origin)`. For a preflight, use `options(path)` and also set
  `Access-Control-Request-Method`.
- `corsHeadersOf(res)` → every `Access-Control-*` header of the response, named in camelCase without the prefix:
  `{ allowOrigin, allowMethods, allowHeaders, allowCredentials, … }`. Only the headers present are included, so a
  response with no CORS header gives `{}`.

```js
const res = await asGuest().options('/editions')
  .set('Origin', 'https://elsewhere.example.com')
  .set('Access-Control-Request-Method', 'GET')
expect(corsHeadersOf(res)).toEqual({})
```

### Login and tokens (FRQ-001)
- `await login({ email, password })` → `{ status, body }` straight from Supabase Auth. `body.access_token` is set on
  success.
- `await tokenOf(user)` → the user's access token (one real login per user and file, then cached).
The token helpers below are plain functions (no `await`).
- `legacyTokenOf(user)` → a valid token of the user, signed with the project's legacy shared secret, as the hosted
  projects still issue them (D-057). The local stack signs real logins with a published key instead.
- `forgedTokens.expired(user)`: a correctly signed token whose expiry is in the past.
- `forgedTokens.wrongKey(user)`: valid claims, signed with another key.
- `forgedTokens.unknownKey(user)`: valid claims, signed with an asymmetric key the stack doesn't publish.
- `forgedTokens.noExpiry(user)`: valid claims, signed with the app secret, but no expiry.
- `forgedTokens.unknownAlgorithm(user)`: valid claims, but the header names no real signing algorithm.
- `forgedTokens.unsigned(user)`: valid claims, `alg: none`, no signature.
- `forgedTokens.garbage()`: not a JWT.
- `shortLivedTokenOf(user, seconds)`: a valid token of the user, signed with the app secret, that expires `seconds`
  from now. For checks on a connection that outlives its token.
- `tokenOfUserWithoutProfile()`: a valid token, signed with the app secret, of an account that has no user profile:
  what a deleted user, or one who never completed registration, still holds. A different account each call.

## Sockets
- `await socketAs(user, { hackathon, token })` → a connected socket.io client that sends the token the way the
  frontend does, in the connection's `auth` payload. `token` overrides the user's real token.
  - `hackathon` makes it emit `join_hackathon_rooms` with the hackathon's id and wait for the server's answer, so
    the socket is in the hackathon's rooms when the promise resolves. A join the server refuses still resolves:
    check it through the events.
  - If the connection is refused, the promise rejects with `real-time connection refused: <reason> (<detail>)`, so
    a test that expected to connect fails with the server's reason. Don't wrap it.
  - Sockets are closed after each test.
- `await nextEvent(socket, event, timeout = 2000)` → the payload of the next `event` (an array if there is more than
  one argument). Rejects on timeout.
- `await noEventArrives(socket, event, timeout = 500)` → `true` if `event` did **not** arrive in time.
- `await arrivalOf(socket, event)` → the payload of the next `event`, or `NOT_RECEIVED` if none comes within 2 s.
- `await absenceOf(socket, event)` → `NOT_RECEIVED` if `event` doesn't arrive within 1 s, `RECEIVED` if it does.
  Use it for "X doesn't receive it", so every file waits the same time before concluding absence.
- `RECEIVED` and `NOT_RECEIVED` are the outcome values (`'received'`, `'not received'`). Compare outcomes with them,
  so a red test shows which one came instead.

```js
const absence = absenceOf(outsiderSocket, 'new_presenting_group')
await emit(facilitatorSocket, 'set_presenting_group', SECOND_GROUP)

expect(await absence).toBe(NOT_RECEIVED)
```
- `await emit(socket, event, ...args)` sends an event and waits up to 2 s for the server's answer. It resolves to
  `{ event, answer, errorMessage }`:
  - `answer`: what the server answered, `undefined` if nothing came in time.
  - `errorMessage`: the `error_message` the server sent the sender for this event, if any.
- `expect(await emit(…)).toBeRefused()` passes when the server sent `error_message`. Its failure names the event and
  what the server answered instead; `.not.toBeRefused()` quotes the `error_message`.

```js
const outcome = await emit(socket, 'watch_group', group.id)

expect(outcome).toBeRefused()
```

### How the server answers
- **Every event is answered** once the server has handled it, refused or not. Send it with `emit`.
- **A refusal** sends `error_message` (a text) to the sender and changes nothing.
  - It arrives before the answer, so `emit` has it when it resolves: check it with `toBeRefused()`.
- **Broadcasts skip the sender**: the others who joined receive them, the sender doesn't.
- **Rooms**: joining a hackathon puts a participant in its participants room; staff and the hackathon's evaluators
  join its management room too.

### Refused safely
The standard case for a bad request (a malformed value, or an event from a socket that joined no hackathon).
Briefs cite it by name. An event is refused safely when:
- the sender gets `error_message` (`toBeRefused()`),
- nobody else receives the event's broadcast,
- what the event would change is unchanged when read back, where the brief says how to read it. A socket that
  joined no hackathon has nothing to read back,
- the server keeps running: `serverCrashes()` is empty.

## Production instance
The app every file gets runs as `testing`. To check how the app behaves when deployed, start a second instance
with `NODE_ENV=production`, the way `npm start` runs it.

| Helper | Returns |
|---|---|
| `await productionApp({ frontendUrl, driveAccess, env })` | a running production instance (below); rejects, with the app's output, if it doesn't start |
| `await productionStartup({ frontendUrl, driveAccess, env })` | `{ started, exitCode, output }`: whether the app started listening. The instance is stopped right after |

Options:
- `frontendUrl`: the `FRONTEND_URL` it runs with. Default `https://sciart.example.org`; `null` starts it without one.
- `driveAccess`: `'revoked'` starts it with its Drive access expired, as `revokeDriveAccess()` does for the main
  app. `'refused'` starts it with Google refusing its Drive sign-in (e.g. a revoked client secret): every Drive
  call fails with a 401, and the error carries the token request the app sent, credentials included, as Google's
  client does. The main app's helpers don't reach the instance.
- `env`: other environment variables, e.g. `{ BACKEND_URL: '…' }`. `null` removes one.
- Everything else comes from the testing environment: the local Supabase stack and database, fake Google and Resend.

The instance:

| Member | Meaning |
|---|---|
| `url` | its base URL |
| `asGuest()`, `await as(user)`, `withToken(token)` | API clients against the instance, as in "Calling the API" |
| `await socketAs(user, { hackathon, token })` | a socket.io client connected to the instance, as in "Sockets" |
| `cutDatabase()` | the instance loses its database: open connections drop and new ones are refused |
| `restoreDatabase()` | the instance can reach the database again |
| `failNextCommit()` | the next transaction the instance commits fails: its connection drops at `COMMIT`, after the transaction's other queries went through. Only that one commit fails. Returns a promise that settles once it has failed |
| `output()` | everything the instance printed so far (its log), stdout and stderr together. Its first line is the helper's own start line, `productionApp: NODE_ENV=…, FRONTEND_URL=… (or (unset)), fake Google and Resend in place`; every other line comes from the server. `productionStartup`'s `output` has the same first line |
| `await stop()` | ends it. Instances still running are stopped when the file ends |

```js
const app = await productionApp()
app.cutDatabase()
const res = await app.asGuest().get('/editions')
app.restoreDatabase()
expect(res.status).toBe(500)
```

- An unexpected server error: cut the database, then call any endpoint that reads it. Restore it before the
  next request that needs data.
- A commit that fails: call `failNextCommit()` right before the request under test. Every request commits a
  transaction, reads included, so the next request of any kind takes the failure.
- Startup: `productionStartup` waits until the server listens or exits, up to 20 s. Check `started`, and look for
  the reason in `output`. Don't rely on `exitCode` alone: the app may exit with 0 after a failed start.
- The instance has its own fakes: `sentEmails()` and `drive.*` don't see what it sends.
- Starting one takes about a second. Share one instance per `describe` (`beforeAll`) when the options are the same.

## Fixtures (arrange only)
All async. Each one creates the state the system would be in after that step, and returns the created row (`id` and
its fields). Every option has a sensible default. Without options, a fixture creates an item with every required
attribute filled in.

### Consistent states
Fixtures only build states the system can reach. An impossible combination throws `Unreachable state: …` before
the test runs, so arrange the parents to match. Each rule's source and check: `docs/project/testing/consistency.md`.

| Item | Allowed |
|---|---|
| hackathon of a not-announced edition | only not announced |
| hackathon of an announced edition | any state |
| hackathon of a closed or published edition | only ended |
| seed of a hackathon | published, and from the hackathon's edition |
| seed of a group or team | assigned to that hackathon |
| team (flower) | only in `TEAM_CREATION`, `TEAM_WORK`, `TEAM_PRESENTATION`, or in an ended hackathon |
| fruit | only for an ended hackathon, from a published flower; any fruit state |

Seeds made without `edition` get a new edition of their own, so pass the hackathon's `edition` to `aSeed` when the
seed goes into a hackathon.

### Editions
`anEdition({ state, name, year, shortDescription, longDescription, catalogLink, logo, primaryColor, secondaryColor })`.
Shortcuts:

| Fixture | Edition state |
|---|---|
| `aNotAnnouncedEdition(o)` | not announced (`PLANNED`) |
| `anAnnouncedEdition(o)` | announced (`ACTIVE`) |
| `aClosedEdition(o)` | closed (`CLOSED`) |
| `aPublishedEdition(o)` | published (`PUBLISHED`), with a catalogue link |

To create an incomplete edition, pass `null` for a field, e.g. `aNotAnnouncedEdition({ longDescription: null })`.
Every edition gets its empty seed master template and a logo image in its Drive folder. Pass `logo: false` for an
edition without a logo. Editions have no colours unless given, e.g. `anAnnouncedEdition({ primaryColor: '#4b1aa0',
secondaryColor: '#f2a6d8' })` (lowercase `#rrggbb`, D-095).

### Inspiring scientists and seeds
- `aScientistOf(edition, user)`: `user` is invited to `edition` as inspiring scientist. Returns `user`.
- `aSeed({ edition, authors, state, title, branchesOfKnowledge, videoLink, presentationLink, podcastLink, seedPDF,
  mainImage = true })`
  - `authors`: users, each made a scientist of the edition too.
  - `state`: `IN_PROGRESS` (default, editable), `IN_REVIEW` (delivered) or `PUBLISHED`.
  - The seed gets its own template, copied from the edition's master.
  - `seedPDF`: a link by default; `null` for none.
  - `mainImage`: a main image in the seed's Drive folder; `false` for none.
  - If `edition` is omitted, a new announced edition is created.
- `aPublishedSeed(o)`: the same, with `state: 'PUBLISHED'`.
- `aSeedOfEdition(edition, seed)`: `seed` also belongs to `edition`. Returns `seed`.

### Hackathons
`aHackathon({ edition, state, phase, type, internalName, shortDescription, sections, startDate, endDate, location,
meetLink, isPrivate, logo, seeds, evaluators, participants, assisting })`

- `type`: `ON_SITE` (default), `ONLINE` or `HYBRID`.
- `location` is set unless the hackathon is online. `meetLink` is set unless it's on-site.
- `shortDescription`: the preview text (IRQ-006 short description).
- `sections`: the full description, as sections `[{ sectionName, text }]`.
- `isPrivate`: an internal hackathon (IRQ-006 visibility). Default `false`.
- Every hackathon gets a logo image in its Drive folder. Pass `logo: false` for a hackathon without a logo.
- Dates follow the state:

  | State | Start date |
  |---|---|
  | not announced, announced | 30 days ahead |
  | closed, ongoing | just started |
  | ended | 30 days ago |

- `seeds`: seeds assigned to the hackathon.
- `evaluators`: users made evaluators of this hackathon.
  - For now a user can be evaluator of only one hackathon, here or with `anEvaluatorOf` (#228): use a different
    participant as evaluator for each hackathon.
- `participants`: users enrolled, not marked as assisting.
- `assisting`: users enrolled and marked as assisting.
- If `edition` is omitted, a new announced edition is created.
- Every hackathon gets its empty flower master template.

Shortcuts:

| Fixture | Hackathon state |
|---|---|
| `aNotAnnouncedHackathon(o)` | not announced (`PLANNED`) |
| `anAnnouncedHackathon(o)` | announced, enrolment open (`OPEN`) |
| `aClosedHackathon(o)` | closed, not started (`CLOSED`, phase `PREPARING`) |
| `anOngoingHackathonAt(phase, o)` | started, in `phase` (see below) |
| `anEndedHackathon(o)` | ended (`FINISHED`) |

The phases, in order: `GROUP_CREATION`, `GROUP_WORK`, `GROUP_PRESENTATION`, `TEAM_CREATION`, `TEAM_WORK`,
`TEAM_PRESENTATION`.

- `aSeedOf(hackathon, seed)`: assign `seed` to `hackathon`.
- `anEvaluatorOf(hackathon, user)`: `user` becomes evaluator of `hackathon`.
- `enrol(user, hackathon, { roles = ['ARTIST'], interests, assisting = false })`: `user` is enrolled. `roles` are any
  of `ARTIST`, `TECHNOLOGIST`, `SCIENTIST`, `OTHER`. `interests` is the reason for joining.

### Groups and teams (ongoing hackathon)
Members must already be enrolled in the hackathon.

- `aGroup({ hackathon, seed, members, voice = members[0], map = null, delivered = false })`: an exploring group for
  `seed`, with its conceptual map. `map` is the map content (JSON). Returns the group.
- `aTeam({ hackathon, seed, members, speaker = members[0], number = 1, flowerState = 'IN_BLANK', title, concept,
  mainImage = true })`: a co-creation team for `seed`, with its flower. Returns the flower.
  - `flowerState` is `IN_BLANK`, `IN_PROGRESS`, `IN_REVIEW` (delivered) or `PUBLISHED`.
  - `title` and `concept`: filled in for `IN_REVIEW` and `PUBLISHED` flowers, `null` before.
  - The flower gets its own template, copied from the hackathon's master, and a main image in its Drive folder
    (`mainImage: false` for none).
- Both take `createdAt` (default: now): the moment the group or team was created. Give two of them the same moment
  to check an order that must not depend on creation time alone.
- Groups and teams only use seeds assigned to their hackathon.

### Fruits
`aFruit({ edition, hackathon, authors = [participant(15)], state = 'PUBLISHED', title, mainImage = true, authorVision,
curatorVision, seedDescription })`: a SciArt fruit and everything it comes from. Returns the fruit (`id`, `title`,
`state`, …) plus the `flower`, `seed` and `hackathon` it was built from. The three texts are filled in by default;
`seedDescription` is the fruit's own description of its seed.

- It builds the chain: an ended hackathon (`hackathon`, or a new one in `edition`, or in a new announced edition), a
  published seed of that edition assigned to it, a team of `authors` with a published flower, and the fruit.
- `authors` are enrolled if they aren't yet, and become the fruit's authors in that hackathon.
- `state`: `IN_BLANK`, `IN_PROGRESS`, `IN_REVIEW` (delivered) or `PUBLISHED`.
- The fruit gets a main image in its Drive folder. Pass `mainImage: false` for a fruit without one.
- Each call makes a new seed and flower, so several fruits can share one `hackathon` or `edition`.

## Checking the email and Drive services
- `sentEmails()` → every email delivered so far in this file: `[{ to: [address], subject, html, from }]`.
- `undeliveredEmails()` → the emails the system tried to send while delivery was failing, same shape.
- `clearOutbox()` empties both, e.g. between tests.
- Emails go out after the response, so `await settle()` before reading either list.
- `drive.*` (async) finds the template documents the system creates. Each one returns the document `{ id, name,
  mimeType, parents, copiedFrom, permissions }`, or `undefined` if it doesn't exist. `copiedFrom` is the id of the
  document it was copied from.

  | Helper | Requirement | The document |
  |---|---|---|
  | `drive.seedMasterTemplateOf(edition)` | FRQ-020 | the edition's seed master template |
  | `drive.seedTemplateOf(seed)` | FRQ-022 | the seed's own template |
  | `drive.flowerMasterTemplateOf(hackathon)` | FRQ-021 | the hackathon's flower master template |
  | `drive.flowerTemplateOf(flower)` | UC-053 | the team's flower template |

- `driveFiles()` → every file in the fake Drive (last resort, for counts).

### When the server's Drive access has expired
- `revokeDriveAccess()` → from now on, every Drive call the app makes fails the way Google answers when the
  server's sign-in has expired or was revoked.
- `restoreDriveAccess()` → the app can use Drive again (e.g. "access is re-authorised").
- Access works again at the start of every test without calling `restoreDriveAccess()`.
- Fixtures still create their Drive folders while access is revoked: arrange first or after, either works.

```js
const api = await as(designer(1))
revokeDriveAccess()
const res = await api.post('/editions').send({ name: 'E1', year: 2026 })
```

### Drive root folder
The app reads its Drive root folder from the `DRIVE_FOLDER_ID` row of `app_configs` each time it creates an edition.

| Helper | Effect |
|---|---|
| `setDriveRootFolder(folderId)` | the next editions get their folders under `folderId` |
| `removeDriveRootFolder()` | the root folder is not configured |
| `restoreDriveRootFolder()` | back to `FAKE_DRIVE_ROOT_FOLDER_ID` |

- The root folder is restored at the start of every test without calling `restoreDriveRootFolder()`.

### Email service down
| Helper | Effect |
|---|---|
| `failEmailDelivery()` | every send fails until the end of the test |
| `failEmailDelivery({ times: n })` | only the next `n` sends fail |
| `restoreEmailDelivery()` | sends succeed again (e.g. "the service comes back") |

- A failed send answers the way the real email service does during an outage (an error result, no exception).
- The email is not delivered: it shows in `undeliveredEmails()`, not in `sentEmails()`.
- Delivery works again at the start of every test without calling `restoreEmailDelivery()`.

```js
failEmailDelivery()
const res = await asGuest().post('/register').query({ method: 'quick' }).send({ email: 'new.user@example.org' })
await settle()
expect(res.status).toBe(201)
expect(undeliveredEmails()).toHaveLength(1)
expect(await serverCrashes()).toEqual([])
```

## Work after the response, and server crashes
Some work runs after the system has answered the request: emails and socket broadcasts.

- `await settle()` waits until that work has finished. Call it before checking emails or crashes.
  - It waits until the app has no database query and no email send running, for a few event-loop turns in a row.
  - Rejects if the app is still busy after 5 s; `settle({ timeout: ms })` changes that.
  - Socket messages still travel to the clients after it: wait for those with `nextEvent`.
- `await serverCrashes()` → the crashes since the test started: `[{ kind, message }]`.
  - `kind` is `'unhandled rejection'` or `'uncaught exception'`: the two events on which the real server
    (`src/server.js`) logs and exits.
  - `message` is `'<ErrorName>: <message>'`, e.g. `'TypeError: Cannot read properties of null'`.
  - It settles first, so crashes of the after-response work are included.
  - Check "the server does not crash" with `expect(await serverCrashes()).toEqual([])`.
- A crash the test never checked with `serverCrashes()` makes that test fail anyway, with the crash in the message.

## How it works
- `npm test` runs Vitest with `NODE_ENV=testing`; `vitest.config.js` loads `tests/support/setup.js` first.
  Setup also registers the custom matchers in `tests/support/matchers.js` (`toBeRefused`) with `expect.extend`.
- Setup refuses to run unless `DATABASE_URL` and `SUPABASE_URL` point at `127.0.0.1` or `localhost`, then
  replaces the Google and Resend credentials with fake values.
- The app is started in-process with `createApp()` (`src/app.js`) on a free local port.
- `src/` is externalized in `vitest.config.js`: Node loads the app, not Vitest. oas-tools imports the controllers
  with Node's own `import()`, which Vitest can't intercept, so `vi.mock` would miss them. Externalizing everything
  keeps one copy of every app module.
- Because of that, the fakes are wired in at Node's module resolution: `tests/support/fakes/hooks.js` resolves
  `googleapis` and `resend` to `fakes/googleapis.js` and `fakes/resend.js`. The app and the tests share the fakes'
  state through `globalThis`. If the app didn't load both fakes, setup stops before any test runs.
- `productionApp` runs `src/server.js` in a child process with `NODE_ENV=production`, so module-level reads of
  the environment see production. The tests' own `process.env` is never changed.
  - Its working directory is a temporary folder with links to `.oastoolsrc`, `package.json`, `api/` and `src/` only,
    so no `.env*` file (e.g. a real `.env.production`) is loaded. It gets only the variables the helper passes.
  - It reaches the database through a small TCP proxy in the test process; `cutDatabase()` closes that proxy.
    `failNextCommit()` reads the app's messages to the database and drops the connection that sends the plain
    `COMMIT;` query.
  - The production database config requires SSL, and the local stack has none. The helper adds `?ssl=` to the
    instance's `DATABASE_URL`, which turns SSL off. This is the one way it differs from a real production start.
  - `tests/support/production/boot.js` is loaded first (`node --import`). It redirects Google and Resend to the
    fakes and stops the instance if they aren't in place.
- The app runs in-process without `src/server.js`, so nothing exits on a crash. Setup listens to the process's
  `unhandledRejection` and `uncaughtException` instead and records them for `serverCrashes()`.
  - With that listener in place, Vitest no longer reports them as "Unhandled Rejection" errors of the run, so
    every test ends with `settle()` and fails if a crash happened that it didn't check.
  - The listener sees the whole test process, so a test's own stray rejection counts too.
- `settle()` knows what the app is doing by counting the app Sequelize's running queries (setup wraps
  `sequelize.query`) and the fake email client's running sends. After-commit work starts right when the
  `COMMIT` query ends, so a few idle turns in a row mean it is done.
- `tests/infra/` checks this tooling itself (users, tokens, fixtures, fakes, sockets, matchers, response shapes,
  clean state, production instances, CORS helpers). It tests no requirement.

## Coverage
Run `npm run test:coverage`. It prints a table and writes an HTML report to `coverage/index.html` (gitignored);
`npm run coverage:open` opens it.

| Choice | Why |
|---|---|
| c8, not Vitest's coverage | Node loads `src/` (see above), so Vitest's coverage maps it wrongly (`app.js` at 0%). c8 reads Node's own V8 coverage. |
| `--pool=threads` | With forked workers, Vitest ends them before V8 writes its coverage, so c8 gets nothing. Threads only apply to this script. |
| `all: true` (`.c8rc.json`) | Files no test loads show at 0% instead of being left out. |

Reading the numbers:
- `% Lines` counts imports and definitions as covered as soon as a file loads. `% Funcs` and the report's red lines
  show better what the tests exercise.
- The script exits with an error when tests fail; the report is still written.

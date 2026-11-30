---
paths:
  - "backend/tests/**"
  - "docs/project/testing/**"
  - "docs/project/clarifications/**"
---

# Acceptance tests: rules

Rules for the main session: where expectations come from, briefs, red tests, fixtures. Plan: `docs/project/testing/plan.md`.
Steps: the `test-requirement` skill. Helper and fixture API: `backend/tests/HELPERS.md`.

How a test file is written (style, shapes, failure messages, coverage map) lives only in the agent file,
`.claude/agents/acceptance-test-writer.md`: the agent can't read this file.

## Where expectations come from
1. **Source of truth = SRS.** Each test cites its requirement IDs in its name, e.g.
   `UC-041 · BRU-010 · announcing a hackathon whose edition is not announced is cancelled`.
2. **Black-box.** Tests know only:
   - the SRS (what must happen) and the product owner's answers in `docs/project/clarifications/`,
   - the public API contract `api/oas-file.yaml` + `api/paths/*.yaml` (how to call it; the same thing Swagger shows),
   - the socket event names the frontend uses (the real-time contract),
   - the vocabulary (SRS terms → API values) in `docs/project/clarifications/general.md`.
   They never import services, repositories or models, and never assert on internal details.
3. **The YAML is not a validation source.** Its validation is unfinished: use it for paths and field names only,
   never to infer a constraint.
4. **Where the SRS is silent, ask the user first.** Never invent an expectation and never derive one from the code
   (e.g. the SRS doesn't require unique edition names: ask before testing it).
   - Check existing answers first (rule at the top of `docs/project/decisions.md`).
   - Until the user answers, that behaviour isn't tested.
   - HTTP details follow plain HTTP meaning (`general.md`).
5. **Response shapes are exact.** Tests check which fields are sent (required + allowed optional, nothing else), not
   just that some are included. Ask the user for the allowed field set of each response and role, and put it in
   the brief.

## Who writes the tests
6. **Writer independence.** The test files are written by the `acceptance-test-writer` agent from a brief, not by
   the main session, which has read the code (plan §8).

## Red tests
7. **Bugs are red.** If the system doesn't do what the SRS says, the test fails. No `skip`, no `it.fails`.
   Every failing test becomes a finding (`/test-requirement` step 11).
8. **Two kinds of red**, both visible:
   - `bug`: the implemented behaviour is wrong (e.g. announcing doesn't work).
   - `gap`: part of an implemented use case is missing (e.g. UC-008 has no public/private distinction). Gap tests
     are **not written now** (D-015); they are listed in plan §4.11 and written when the feature is built.
9. **Security-related expectations** stay out of public text (plan, issues, briefs' wording) while their finding
   is open; they are tracked privately and tested like any other case.

## Fixtures and infra (main session)
- Fixtures only build states the system can reach (`HELPERS.md` "Consistent states").
- Data links: fruit → flower → seed → editions. A flower's or fruit's hackathon is only known through
  `participations` rows (member + hackathon + teamId + fruitId).
- The "why" of the tooling goes in `HELPERS.md` "How it works", not in code comments.
- Plumbing lives only in `backend/tests/support/` (`HELPERS.md` "Where helpers live": protocol or timing knowledge
  that must be the same everywhere). When the writer agent reports a missing helper, or two test files hold the same
  plumbing, add it to `support/` with an infra test and a `HELPERS.md` entry, then make the files import it.
  Expectations, actors and one-line helpers stay in the files even when repeated.
- `backend/tests/infra/` tests only our own tooling (helpers, fixtures, fakes, reset): no SRS requirement and no
  third-party behaviour.

---
name: test-requirement
description: Write the black-box acceptance tests for one SRS requirement (clarify, fixtures, brief, test-writer agent, coverage check, review, findings). Use when the user asks to test the next requirement or a given use case. Not for implementing features.
argument-hint: "[requirement ID, e.g. UC-006/007; default: the Next in docs/project/README.md]"
---

# Test a requirement

Requirement: $ARGUMENTS

One requirement at a time. Rules: `.claude/rules/acceptance-tests.md`. Plan and split of work:
`docs/project/testing/plan.md`. **Stop** marks a point where the user must answer or approve before going on.

| # | Step | Details |
|---|---|---|
| 1 | Name the requirement | Quote its SRS text (`.claude/private/srs/srs-export.txt`), any `pending` row for it in `srs-changes.md`, and its plan lines (`plan.md` §4). |
| 2 | Check for existing answers | `decision` skill, step 1. Cite what exists. |
| 3 | Ask what's left | What the SRS and the clarifications don't settle, **including the exact allowed response fields per role** (the YAML validation is incomplete; never use it). **Stop.** |
| 4 | Record new answers | Each one with the `decision` skill (clarification naming who answered; a row only if it forces a design choice, D-081; SRS change; check), before the brief. |
| 5 | Private expectations | If `.claude/private/testing-expectations.md` has rows for this requirement, ask the user how to brief them: public briefs can't name them. **Stop.** |
| 6 | Add missing fixtures | Propose (files, why, infra tests). **Stop.** Build, document in `backend/tests/HELPERS.md`, separate commit. A new state-consistency rule goes into `docs/project/testing/consistency.md` (source, check, infra test). |
| 7 | Write the brief | `docs/project/testing/briefs/<ID>.md` from the template in `briefs/README.md`: SRS text, link to the clarification file, vocabulary, numbered cases `**B<n>**`, fixture notes. |
| 8 | Launch the agent | `acceptance-test-writer`, with only the brief's path. If the test file already exists, add one line: "The test file and its coverage file already exist. Keep the existing tests and their names as they are; add or change only what the brief's current cases need." (without it, the agent rewrites the file and renames tests, which churns the baseline). It writes the test file and `briefs/<ID>.coverage.json`, self-checks each case, runs, lints and reports. A hook blocks every other read, write and command. Only one agent uses the testing DB at a time; the main session grants the slot. |
| 9 | Check coverage | From `backend/`: `python3 -I ../docs/project/tools/check_brief_coverage.py ../docs/project/testing/briefs/<ID>.md tests/acceptance/<file>.test.js`. It runs the file and reports cases with no test, mapped tests that don't exist, tests mapped to no case and duplicated names; exit code 1 on any. |
| 10 | Review | By hand, case by case: do its tests' assertions express exactly the behaviour in the brief and the SRS, no less and no more. Run only the new or changed tests, never the full suite or the baseline check (CI runs them; user, 2026-11-30); split tests so each red has one cause. Check the file defines no plumbing (`HELPERS.md` "Where helpers live"); for each helper the agent reported missing, add it to `support/` with an infra test, then relaunch the agent to use it. |
| 11 | Log reds | `T<n>` in `.claude/private/findings.md` (cause checked in code). Non-security reds also get a public bug item (`/log-step`). |
| 12 | Close | Explain each test to the user, then commit on approval (`commit` skill) and run `/log-step`. **Stop** before committing. |

# Briefs for the acceptance test writer

One brief per acceptance test file. The main session writes it, and the `acceptance-test-writer` agent
(`.claude/agents/acceptance-test-writer.md`) is launched with only its path. The brief is exactly what the agent got.
When the test file already exists, the launch adds one line asking it to keep the existing tests and their names
(`test-requirement` skill, step 8).
The agent's fixed rules (allowed sources, style, run and report) live in the agent file, not here.

## Files
| File | Written by | Content |
|---|---|---|
| `<ID>.md` | main session | the brief (template below) |
| `<ID>.coverage.json` | agent | `{ "B1": ["exact test name", …], … }`: which tests cover each case |

## Template
```markdown
# <ID> <use case name> → `backend/tests/acceptance/<file>.test.js`

> Scope (<date>): only when the brief covers part of the requirement. What it covers, and when the rest is tested
> (a step of `plan.md` §3); that step extends this same brief and test file.

## Requirement
SRS IDs and where to find them in `srs-export.txt` (line numbers), plus the SRS text quoted. Note any pending
change to it (`srs-changes.md`), with its source decision.

## Clarifications
Links to the product owner's answers that apply (`docs/project/clarifications/<UC>.md`, sections), plus any
case-specific note. Link, don't quote: the agent reads the clarification files.

## Vocabulary
The SRS-term → API-value mappings that apply (`docs/project/clarifications/general.md`).
Socket use cases: only the events and payloads of this use case. The conventions (answers, refusals, rooms) are in
`backend/tests/HELPERS.md` "Sockets"; write bad-request cases as "is refused safely".

## Test cases
- **B1** One expected behaviour, with the actor and the expected result.
- **B2** …

## Fixture notes
Fixtures that matter, consistency rules to respect.
```

A brief whose use case has a restricted operation includes a guest case and a wrong-role case for it, with the roles
from the use case's actor column (D-082). There is no separate access matrix.

Case IDs are written in bold (`**B1**`); `check_brief_coverage.py` reads them. A withdrawn case is struck
through without bold (`~~B17~~`) and stays in the brief with the reason.

## Checking a test file against its brief
The agent's own check is in its file. The main session's coverage check and review are steps 9–10 of the
`test-requirement` skill (`.claude/skills/test-requirement/SKILL.md`).

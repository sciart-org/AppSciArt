# Group and team numbers → `backend/tests/acceptance/groupAndTeamNumbers.test.js`

> Scope (2026-12-03): a group or team keeps the same number on every read and for every reader (#332). Taking the
> seed's number (D-063) is not built yet (#300); it is tested when it is, and this brief is extended then.

## Requirement
- UC-059 Follow up group work (`srs-export.txt` ~line 1853): the facilitator follows the progress of the exploring
  groups of an ongoing hackathon.
- UC-062 Follow up team work (~line 1908): the same for the co-creation teams.
- The product owner names groups and teams by number (D-063, "Why"): "the same seed should keep the same number on
  every screen", so the team can name groups, teams and seeds by number.

## Clarifications
- `docs/project/clarifications/general.md` "Seed, group and team numbers" (D-063). Only its stability applies here:
  don't check which number a group or team gets, only that it doesn't change.
- `docs/project/clarifications/UC-058.md`, `UC-061.md`: each group and each team has its own seed.

## Vocabulary
- Groups list: `GET /hackathons/{hackathonId}/clusters/1/exploring-groups`. Each item has `id` and `number`.
- Teams list: `GET /hackathons/{hackathonId}/clusters/1/co-creation-teams`. Each item has `id` and `number`.
- A group delivers its conceptual map: its voice calls `PATCH /exploring-groups/{groupId}/conceptual-map/submit`.
- A team delivers its flower: its speaker calls `PATCH /co-creation-teams/{teamId}/flower/submit`.
- "Created at the same moment": `aGroup` / `aTeam` with the same `createdAt` (`backend/tests/HELPERS.md`).

## Test cases
Groups (`GROUP_WORK`, two groups created at the same moment)
- **B1** The facilitator reads the groups list several times (at least 5): each group has the same number every
  time, and the two numbers are different.
- **B2** After the voice of one group delivers its map, each group has the number it had before.
- **B3** A member of a group reads the groups list and gets the same number for each group as the facilitator.

Teams (`TEAM_WORK`, two teams created at the same moment)
- **B4** The facilitator reads the teams list several times (at least 5): each team has the same number every time,
  and the two numbers are different.
- **B5** After the speaker of one team delivers its flower, each team has the number it had before.
- ~~B6~~ Withdrawn (2026-12-03): participants get no teams before team presentations, and every flower is
  delivered by then, so their list always matches the facilitator's. Numbers that don't depend on the list come
  with #300 (D-063).

## Fixture notes
- `anOngoingHackathonAt('GROUP_WORK' | 'TEAM_WORK', { edition, seeds, assisting })` with two published seeds of
  that edition; one group (or team) per seed, each with its own assisting member as voice (or speaker).
- Both groups (or teams) get the same `createdAt`.
- B2, B5: have the group (or team) that is listed **first** deliver, read from the facilitator's list before the
  delivery.
- Use a new hackathon per test.

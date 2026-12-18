# General clarifications

Rules that apply to several use cases. Formerly testing plan §3 and §9 Q1–Q10, Q12, Q14.

## Actors
- Guest = no token. Participant = any authenticated user without a staff role.
- Staff = Facilitators, Designers and Administrators.
  - Designers can do every Facilitator task; Facilitators can't do Designer tasks.
  - Designer-only use cases: UC-029, UC-031, UC-033 (the SRS actor is the Designer).
  - Administrators can do everything Designers and Facilitators can.
- Inspiring scientist = invited to that edition. Evaluator = assigned to that hackathon.
  Group voice / team speaker = participant holding that role in their group or team.

Decisions: D-014, D-016, D-036.

## Several roles at once
- A user can hold several roles at once (BRU-001, FRQ-003). In internal hackathons the designer is usually
  facilitator, evaluator and participant.
- Staff and evaluators can enrol in a hackathon. Enrolled, they also do everything a participant of that hackathon
  does.
- A staff member who takes part still sees the other groups' and teams' work through management.

User, 2026-12-02. Decisions: D-086.

## HTTP meaning
- "Rejected" for a guest → `401`. "Rejected" for a logged-in user without permission → `403`.
- "Cancelled" / invalid operation → any `4xx` **and** the state is unchanged when read back.
- Success → `2xx` **and** the effect is visible when read back through the API.

Decisions: D-014.

## Sessions
- Only a request with no session is a guest.
- A session that isn't valid gets `401` on every operation, public ones too:
  - expired, signed with a key the project doesn't use, unsigned, not a token, with no expiry, or naming an
    algorithm the project doesn't sign with
  - a valid session of an account with no user profile (a deleted user, or one who never completed registration)

User, 2026-11-30.

## Edition states
| SRS term | API value |
|---|---|
| not announced | `PLANNED` |
| announced / publicly visible (incoming or ongoing) | `ACTIVE` |
| closed: hackathons over, catalogue being prepared, descriptions still editable | `CLOSED` |
| published: shown apart from ongoing editions, with its catalogue (compulsory), no editing possible | `PUBLISHED` |

- Order: `PLANNED → ACTIVE → CLOSED → PUBLISHED`. Closing creates the catalogue.
- `CLOSED` editions are visible to guests, listed with the ongoing ones.
- "Finished" edition = `PUBLISHED` only.

Decisions: D-015, D-016, D-024.

## Hackathon states and phases
| SRS term | API value |
|---|---|
| not announced | state `PLANNED` |
| announced (open, upcoming, enrolment allowed) | state `OPEN` |
| closed (no more enrolment, not started) | state `CLOSED`, phase `PREPARING` |
| started / ongoing | state `CLOSED`, phase `GROUP_CREATION` … `TEAM_PRESENTATION` |
| ended / past | state `FINISHED` |
| group work / group presentations / team creation … | phases `GROUP_WORK`, `GROUP_PRESENTATION`, `TEAM_CREATION`, `TEAM_WORK`, `TEAM_PRESENTATION` |

- Facilitators, designers and administrators advance the phases, one at a time, never backwards. Participants don't.
- Where a phase change only warns (e.g. undelivered maps or flowers), the warning is in the UI; the API allows it.

Decisions: D-014, D-049.

## Announcing (fully specified)
- Edition: name, year, short description, long description and logo (BRU-004). The Drive link and id are
  implementation details.
- Hackathon: every attribute, except the location if online and the meet link.
- Meet link: not needed to announce; needed before starting, only for online and hybrid hackathons.

Decisions: D-014, D-015, D-021.

## Consistent states across entities
Only states the system can reach exist (fixtures build nothing else):
- Edition `PLANNED` → hackathons only `PLANNED`. `ACTIVE` → any hackathon state. `CLOSED` / `PUBLISHED` → only
  `FINISHED` hackathons.
- Flowers only in team phases (`TEAM_CREATION`…`TEAM_PRESENTATION`) or `FINISHED` hackathons, any flower state.
- Fruits only for `FINISHED` hackathons and `PUBLISHED` flowers, in any fruit state. A fruit can be published in
  any non-planned edition; publishing an edition doesn't require all its fruits published.
- Hackathon seeds are `PUBLISHED` and belong to the hackathon's edition (BRU-039).
- Groups and teams only work on seeds assigned to their hackathon, so a flower's seed is always published.
- In edition details, unpublished fruits are shown to nobody (staff included).

Decisions: D-026.

## Seed, group and team numbers
- Each seed of an edition has a number: its position among the edition's seeds sorted by the seed's creation date
  (oldest is 1), then by title. Computed when read, never stored.
- Numbers are per edition: the same seed can have another number in another edition.
- A group or team takes its seed's number, so the same seed gives the same number in every hackathon of the edition.
- In one hackathon each group and each team has its own seed (`UC-058.md`, `UC-061.md`). If several ever share a
  seed, they are numbered 1.1, 1.2, 1.3…

Decisions: D-063.

## User profile data
- Gender is optional. Values: female, male, non-binary, other.
- Minimum age to sign up: 14 (User, 2026-12-04).

Decisions: D-061, D-091.

## Hackathon enrolment
- Taking part in a hackathon needs age 18 or older. People aged 14 to 17 can take part with the written
  authorisation of their parent or legal guardian, sent to the support address before enrolling. Enrolment asks the
  user to declare one of the two (User, 2026-12-18).

Decisions: D-092.

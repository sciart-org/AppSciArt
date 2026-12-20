# Accessibility self-assessment

The results behind the accessibility statement (`es/declaracion-accesibilidad.md`, `en/accessibility-statement.md`).
Method: D-094. Repeat at least once a year, and update the statement's dates and list.

| | |
|---|---|
| Date | 2026-12-20 |
| Standard | UNE-EN 301549:2022, clause 9 (WCAG 2.1 level AA) |
| Method | OAW simplified monitoring: a sample of screens, automated check plus manual review |
| Automated tool | axe-core (`@axe-core/playwright`), tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` |
| Manual review | Keyboard only, visible focus, reflow at 320px, page titles and language, form errors |
| Data | Dev database with the sample dataset; the sample hackathon taken through every phase |

## Screens checked

| Who | Screens |
|---|---|
| Guest | Home, editions list and details, hackathons list, "Our format", seed / flower / fruit collections, seed details, sign in, sign up, privacy policy, terms of use |
| Participant | Profile; hackathon page in every phase (concept map editor, group presentation, co-creation team with its flower, team presentation, finished) |
| Staff and evaluator | Create edition, create hackathon, scientists; hackathon management in every phase; flower details |

Not checked: fruit pages, which have no content yet (fruits cannot be created yet).

## Failures

| # | Problem | Where | Requirement (UNE-EN 301549 / WCAG) |
|---|---|---|---|
| 1 | Images with no text alternative | Seed, flower and fruit icons (home, edition, "Our format"); flower image in team presentation; seed image in flower details | 9.1.1.1 / 1.1.1 |
| 2 | Fields and buttons with no label or name | Edition selector in the collections; attendance checkboxes (staff); icon buttons and text field of the concept map editor | 9.1.3.1, 9.4.1.2 / 1.3.1, 4.1.2 |
| 3 | Mouse-only functions | Like a seed and open its resources; open the middle edition of the home carousel; `Clickable` (Meet link, after joining); group and team cards (staff); moving participants between groups and teams (drag only); connecting concept map elements (drag only); star ratings (group ratings, flower rubrics) | 9.2.1.1 / 2.1.1 |
| 4 | Low contrast | "Like this seed" for guests; group voice badge; past phases in the staff phase bar | 9.1.4.3 / 1.4.3 |
| 5 | Embedded document viewer with no title | Seed details | 9.4.1.2 / 4.1.2 |
| 6 | Same title on every page | All pages | 9.2.4.2 / 2.4.2 |
| 7 | Documents not reviewed | Files published by participants and scientists (seed PDFs, uploads) | Listed as "may not be accessible" |

To track: one board item per failure (not created yet).

## Passed

- Reflow: no page scrolls sideways at 320px.
- Visible focus on links, buttons and fields.
- Every link and button is reachable with the keyboard, except the functions in failure 3.
- Page language set; the Spanish legal texts are marked as Spanish.
- Form errors: browser validation on sign-up; sign-in errors announced as an alert.
- Header, navigation and main areas mark the page structure.
- Disabled resource links are light grey: disabled controls are exempt from the contrast requirement.

## Outside the scope

- The Google Docs editor (team flowers) and the Google Drive viewer (seed documents): third-party interfaces not
  under the University's control. In the Docs editor, Tab types a tab, so keyboard users can get stuck there.

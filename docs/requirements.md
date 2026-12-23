# Requirements

What the game does, with an ID for each requirement. Tests name the IDs they cover.

## REQ-APP: mini apps

- **REQ-APP-001** There are eight mini apps. Each states five rules and has one planted bug per rule, 40 in all.
- **REQ-APP-002** Each bug is a specimen with its own made-up Latin name, a level (1 to 3), a testing technique and the steps that show it.
- **REQ-APP-003** With no bug planted, an app keeps all of its rules, whatever is pressed.
- **REQ-APP-004** An app's logic is a pure function of its state and the action. Everything the player can see is in its view.

## REQ-RULE: the rules themselves

- **REQ-RULE-001** Each app's five rules are written in `src/lib/apps/`, shown to the player word for word, and pinned by tests on the clean app.

## REQ-BUG: planted bugs

- **REQ-BUG-001** A buggy app looks the same as the clean one until the player does something.
- **REQ-BUG-002** Following a bug's steps makes the buggy app look different from the clean one.
- **REQ-BUG-003** The difference shows on the last step, not before.
- **REQ-BUG-004** The steps for one bug don't set off another, unless they contain that bug's steps too.
- **REQ-BUG-005** Every bug can be shown through the real page, not only in the model.

## REQ-SESSION: evidence

- **REQ-SESSION-001** Each action runs through the buggy app and a clean copy. The bug has "shown itself" once the two would look different.
- **REQ-SESSION-002** The player can restart the mini app at any time. Evidence already seen still counts.

## REQ-HUNT: hunts

- **REQ-HUNT-001** A hunt is five rounds with five different apps, one bug each, ordered from easy to hard.
- **REQ-HUNT-002** The same code always gives the same hunt.
- **REQ-HUNT-003** The daily hunt comes from the player's local date, so everyone gets the same one on the same day.
- **REQ-HUNT-004** A random hunt has a five-character code without look-alike characters.
- **REQ-HUNT-005** A round lasts 90 seconds from the moment the player starts it. A wrong report takes 10 seconds off and rules that rule out.
- **REQ-HUNT-006** When the round ends, the player sees the bug's name, what happened, the steps, and the buggy and clean apps side by side.
- **REQ-HUNT-007** Practice opens one app with a random bug and no clock, and doesn't score.

## REQ-SCORE: points

- **REQ-SCORE-001** A find is worth 100 points plus 10 for each full second left, 1,000 at most.
- **REQ-SCORE-002** A correct report before the bug has shown itself is a lucky guess, worth 50 points, or 10 without the clock. Guessing through the rules never beats testing.
- **REQ-SCORE-003** Without the clock a find is worth 100, minus 20 for each wrong report, never less than 20.
- **REQ-SCORE-004** A miss is worth nothing.

## REQ-SHARE: sharing

- **REQ-SHARE-001** The result can be copied as text with a score, a mark per round and a link. It never names a bug.
- **REQ-SHARE-002** The link opens the same hunt and shows the score to beat.

## REQ-ROUTE: addresses

- **REQ-ROUTE-001** Home, the daily hunt, a coded hunt, practice and the collection each have an address after `#`.
- **REQ-ROUTE-002** A bad address opens the home page. A score to beat that can't happen is ignored.

## REQ-PROG: progress and privacy

- **REQ-PROG-001** Specimens caught, the best score, today's result and the clock setting are kept in the browser's local storage.
- **REQ-PROG-002** Damaged saved data falls back to a fresh start, and the game works with storage turned off.
- **REQ-PROG-003** The first finished try at a daily hunt is that day's score.
- **REQ-PROG-004** The site sends nothing anywhere: no accounts, cookies, analytics or requests to other hosts. A content security policy enforces it.

## REQ-MNK: the random clicker

- **REQ-MNK-001** For every bug, the game shows the median number of random actions it takes before the bug shows itself, over 201 seeded runs of up to 1,000 actions.

## REQ-A11Y: access

- **REQ-A11Y-001** A whole hunt can be played with only the keyboard, and focus moves to the new content on each screen.
- **REQ-A11Y-002** Every screen passes axe's WCAG 2.2 A and AA checks.
- **REQ-A11Y-003** Every screen works at 320 pixels wide without sideways scrolling, and controls are at least 24 pixels in each direction.
- **REQ-A11Y-004** The clock can be turned off before a hunt.
- **REQ-A11Y-005** Motion stops when the system asks for reduced motion.
- **REQ-A11Y-006** Screen readers hear the time left at 60, 30 and 10 seconds, not each second.

## REQ-CI: checks

- **REQ-CI-001** Pull requests run lint, type check, unit tests, the build and the browser tests.
- **REQ-CI-002** A merge to `main` publishes the site to GitHub Pages only after the same checks pass.

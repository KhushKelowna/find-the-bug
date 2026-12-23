# find-the-bug

A browser game about testing, written with Claude Code. Eight small apps each state five rules, one
rule is broken, and the player has 90 seconds to find out which.

## Source of truth

- `docs/requirements.md` holds the requirements. Update it first when behaviour changes, and
  reference the IDs in test names, e.g. `it("REQ-SCORE-002: pays little for a lucky guess")`.
- Each app's rules and planted bugs live in its model in `src/lib/apps/`. The page shows the rules
  word for word.

## Rules for apps and bugs

- An app's `step` and `view` are pure. Everything the player can see goes in the view, because the
  evidence check compares the buggy view with the clean one (REQ-SESSION-001).
- Action ids are the controls' `data-testid`s. Keep them in step with the screen in `src/screens/`.
- One bug breaks one rule, is silent at the start, and shows on the last of its steps. The tests in
  `apps.test.ts` check every bug, so a new one needs no new test, only a rule test for the clean app
  in `rules.test.ts`.
- Don't let styling give a bug away: a control that should be locked still looks locked.
- After changing an app, run `npm run monkey` and commit `src/data/monkey.json`.

## Stack

- TypeScript (strict), Preact, Vite, Vitest, Playwright with axe, ESLint. Node 22+. No server.
- Pure logic goes in `src/lib/` with unit tests. No `any`. Validate the address and local storage.
- No cookies, analytics, accounts or requests to other hosts (REQ-PROG-004).

## Commands

- `npm run lint` / `npm run typecheck` / `npm test` / `npm run build` / `npm run e2e`
- `npm run e2e` tests the build in `dist/`, so build first. `CHROMIUM_PATH` uses a local Chromium.
- Run all of them before every commit. Never merge with CI red or running.

## Git workflow

- One milestone per branch and PR. Small Conventional Commits. Keep the `Co-Authored-By: Claude` trailer.
- PR descriptions list the requirement IDs covered and how the change was verified.

## Where Claude should ask instead of guessing

- New dependencies, anything that costs money, or anything that would collect data from players.

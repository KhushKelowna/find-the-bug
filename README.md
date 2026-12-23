# Find the Bug

A browser game about software testing. Eight tiny apps each state five rules, and each one breaks one
of them. You have 90 seconds to find out which.

**Play it:** https://khushkelowna.github.io/find-the-bug/

![A round: a coffee cart app on the left, its five rules on the right, and the clock at 84 seconds](docs/images/round.png)

There's a daily hunt that is the same for everyone, random hunts with a link to challenge a friend,
and practice without a clock. Every bug you catch is pinned in your collection as its own beetle.

![The home page with a partly filled collection of beetles](docs/images/home.png)

## A report needs evidence

Guessing which rule is broken isn't testing, so the game can tell the two apart. Everything you press
runs through the buggy app and, out of sight, through a clean copy of it. As soon as the two would look
different on screen, the bug has shown itself. Report it after that and you get up to 1,000 points.
Report it before and it's a lucky guess, worth 50.

After each round the same two copies stand side by side, with the difference outlined.

![After a round: the beetle, the steps, and what the app did next to what it should do](docs/images/reveal.png)

## Who tests the testing game?

The bugs are planted, so the tests have to prove two things: that each planted bug works, and that
there are no others.

- **All 40 bugs can be found.** For each one, a test follows its steps and checks that it shows on the
  last step and not before, first in the logic and then by pressing the real buttons in a browser.
- **The clean apps keep all 40 rules.** Each rule has a hand-written test, and each app also gets 2,000
  random presses.
- **Anyone can play.** A test plays a whole hunt with only the keyboard. Every screen is checked with
  axe and at 320 pixels wide. The clock can be turned off.
- **Nothing leaves the browser.** There's no server, account, cookie or tracker. A content security
  policy blocks other hosts, and a test checks it.

### Random clicking against 40 bugs

How far do you get by pressing things at random? A seeded random clicker played every bug 201 times.
In at least half of its tries, 29 of the 40 bugs went off within 30 presses. The ones that need a plan held out:

| Bug | Typical presses |
| --- | --- |
| A seventh espresso, when six is the limit | gave up after 1,000 |
| The thermostat going one degree past its limit | 478 |
| Two passwords that differ only in capitals | 449 |
| Letting every seat go and still being able to book | 132 |
| An order of exactly $20 | 129 |

Setting a bug off isn't the same as noticing it, of course. A random clicker never knows that it
found anything. That part is still the tester's job.

## Run it

Needs Node 22 or newer.

```sh
npm ci
npm run dev                         # play it locally
npm run lint && npm run typecheck && npm test
npm run build && npm run e2e        # needs: npx playwright install chromium
```

`npm run monkey` measures the random clicker again after an app changes, and `npm run share-image`
redraws the link preview.

## How it's built

TypeScript, Preact and Vite, about 25 kB of script. Each mini app is a pure model in
[`src/lib/apps/`](src/lib/apps) with a small screen in [`src/screens/`](src/screens). What each part must
do is in [`docs/requirements.md`](docs/requirements.md), and the tests name the requirement they cover.
A merge to `main` goes live only after every check passes.

Written with Claude Code, as part of an AI-first QA lab:
[Flaky Test Radar](https://github.com/KhushKelowna/flaky-test-radar) ·
[spec-to-test-cases](https://github.com/KhushKelowna/spec-to-test-cases) ·
[flaky-test-radar-e2e](https://github.com/KhushKelowna/flaky-test-radar-e2e) ·
[qa-radar-mcp](https://github.com/KhushKelowna/qa-radar-mcp) ·
[qa-team-kit](https://github.com/KhushKelowna/qa-team-kit) ·
[qa-ai-evals](https://github.com/KhushKelowna/qa-ai-evals) ·
[quality-scorecard](https://github.com/KhushKelowna/quality-scorecard)

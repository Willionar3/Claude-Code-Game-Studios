# Grow: hold-the-limes

From `one-shot/hold-the-limes` (a0a9058), grown at e406664. The one-shot stays as it is in `prototypes/hold-the-limes/`.

| Step | Result | Seen in |
|---|---|---|
| 1 Reference | `exact yes`: two same-seed runs of the one-shot match (title, build, horn, fast attack to the round 1 report) | reference.png |
| 2 Copy (still JavaScript) | `match yes`, 0 errors | copy.png |
| 3 TypeScript | `match yes`, 0 errors; `tsc --noEmit` clean under `strict` | typescript.png |
| 4 Rules under test | Vitest 8 passed (waves, budget, needs, reach); Playwright 2 passed (@boot; round 1 horn-to-report repeats exactly on seed 7). A broken wave rule was seen to fail, then restored | — |
| 5 Checks | `npm run build` ok; `test-run.sh web`: `web:pass`, 10 of 10; `npm run smoke` 1 passed | typescript.png |

typescript.png was looked at beside reference.png: the same round 1 report.

NOT ASSESSED: nothing.

Still `Loose` (typing still to do): structures (`Structure`), enemies (`Enemy`) and missiles (`Shot`) in `src/game/types.ts`, and the `events` log in `src/main.ts`.

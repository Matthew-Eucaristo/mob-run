# MOB RUN tests

Browser tests driven by Playwright. They load the game with `index.html?debug`, which exposes `window.__mob` (state, `update`, spawners, ...) so a script can play, fast-forward and inspect runs.

## Setup

```bash
npm install --no-save playwright && npx playwright install chromium
```

In another terminal, serve the game from the repository root.

```bash
python3 -m http.server 8787 --bind 127.0.0.1
```

## Run

```bash
cd tests && ./run-all.sh
```

The runner checks both script exit codes and failure messages. A failed check makes the suite exit with a nonzero status.

| Script | What it checks |
| --- | --- |
| `rush.js` | Legacy saves, gate predictions, two-finger steering and Surge, all three bosses, skill choices, victory, NOVA, replay rewards and separate records |
| `polish.js` | Guide, keyboard shortcuts, reduced motion, Armory tabs, coin feedback, pause progress, PNG export, narrow menus and Classic navigation |
| `e2e.js` | Daily gift, armory purchase, touch steering, pause, death, results lockout, quick-buy, revive cost and grace, run again, save persistence |
| `regress.js`, `regress3.js` | Bugs found in code reviews (boss contact damage, mission double pay, kill counts, history, language reload, geometry leaks, level-up beat after revive) |
| `settings.js`, `rmotion.js` | Settings persist and reduced-motion devices start without screen shake |
| `i18n.js` | Indonesian locale end to end, language switch |
| `pausemenu.js`, `tut.js`, `mouse.js` | Pause menu (settings, END RUN), swipe tutorial, desktop mouse steering |
| `close.js`, `mys.js`, `records.js`, `bestin.js` | Close calls, mystery gates and splitter boss, lifetime records, BEST IN countdown |
| `sharenav.js`, `offline.js`, `layouts.js` | Share never navigates away, PWA works offline, key buttons fit on small/landscape/desktop screens |
| `latefeat.js` | Every zone set-piece shows up on a long run. Reserves bank the surplus past the army cap and refill the army after a loss |
| `monkey.js [secs] [phone/desktop]` | Random taps, swipes, keys, blur and fast-forwards. Fails on page errors, NaN state or stuck modes |
| `sim.js [runs] [good/sloppy]` | A bot plays full runs and prints distance, duration and cause of death |
| `prog.js [runs] human` | A bot plays many runs and buys upgrades with what it earns |

`sim.js` and `prog.js` measure balance and progression separately from the pass/fail suite.

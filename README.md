# MOB RUN

Steer a squad down a mountain highway, recruit through gates and shoot your way past rival mobs. The squad fires automatically. The game uses Three.js and supports English and Bahasa Indonesia.

Tap **?** on the home screen for a guide tailored to the selected mode and your controls. Select the squad portrait to jump straight to the ten squad colors. The gear opens settings, lifetime records and the shortcut to **Classic 2D**.

## Choose your run

**Endless** tracks your best distance and recent runs. A new zone and a choice of three skills arrive every 150m. Five zones cycle through different weather, hazards and encounters including a prison convoy, sinkholes, a meteor shower and a saw gauntlet. Above 20,000 soldiers, part of the surplus becomes a reserve that refills your squad after a clash.

**Boss Rush** has a 300m finish line. Face Murgo, Auntie Boom and the Grubb Brothers in order. Follow the arrows to line up with a shielded boss and keep moving to dodge its attacks. Pick a skill at 100m and 200m. Each boss defeated earns a star if you reach the finish. Each new personal-best star pays 50 coins once. Earn three stars to unlock NOVA in the Armory. Your Endless history stays separate.

**Classic 2D** is the lighter, top-down game. Drag or use A/D or the arrow keys to steer. Tap pause or press P or Esc, then use the home icon to return to the 3D menu.

## Controls and tactics

- Steer with a sideways swipe, the mouse, A/D or the left and right arrows. Swipe up for a column or down to spread out. The formation button, wheel, W/S and up/down arrows also work.
- Watch the number above the squad for the projected gate result. If more than 80% of the squad commits to one side, the whole squad takes that gate. Otherwise both panels count in proportion to the split. The center post can cost you soldiers after 60m. Mystery panels stay sealed until you cross.
- Take good gates on one side to charge **Surge** faster. Tap Surge or press Space or Enter at full charge for three seconds of double damage, piercing fire and extra armor. Surge clears incoming fireballs and bypasses boss shields. Gates still apply.
- Shoot cages for recruits and barrels for loot. Shoot rival mobs before contact to reduce clash losses. Combine skills such as Fast Charge and Shockwave to make each use of Surge more effective.
- Tap a skill or press 1, 2 or 3. Use the pause button, P or Esc to pause. Check the pause screen for mission progress. Switching apps pauses the game too.

## Progress

Complete missions, advance through ranks and claim a daily gift. Spend coins on a revive, permanent upgrades and squad colors in the Armory. Settings cover sound, music, vibration, camera shake and language. Progress is stored locally in the browser for each site.

The share button on the results screen creates a 1080 × 1350 PNG with your distance, peak squad size, mobs defeated and coins earned. The browser opens its share sheet when available or downloads the image.

## Run locally

Serve the repository with `python3 -m http.server 8787 --bind 127.0.0.1` and open [MOB RUN](http://localhost:8787). The service worker caches the game for offline play. Devices without WebGL 2 get a shortcut to the original 2D version at [classic.html](http://localhost:8787/classic.html).

See [the browser tests](tests/README.md). With the local server running, use `cd tests && ./run-all.sh`. The debug page at `index.html?debug` exposes `window.__mob` so tests can steer and fast-forward the game.

Lilita One and Nunito are licensed under the SIL Open Font License 1.1. Licenses are in `fonts/`. The menu and share cards use `rush.webp` for Endless and `boss.webp` for Boss Rush. In-game scenery, characters, icons, sound effects and music are generated in code.

## Project layout

- `index.html` and `game3d.js` run the Three.js game. `display.js` selects rendering quality.
- `classic.html` and `game.js` run Classic on a 2D canvas.
- `ui.css` contains shared controls and menu styles. `panels.css` and `hud.css` cover dialogs and gameplay.
- `scenery.js` draws reusable textures, `icons.js` supplies the icons and `scorecard.js` renders the share image.
- Keep `PRECACHE` in `sw.js` up to date when adding assets. Bump the cache version when shipping a release.

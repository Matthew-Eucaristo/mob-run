const { chromium } = require('playwright');
const { strict: assert } = require('node:assert');

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'id-ID' });
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.addInitScript(() => {
      let seed = 12345;
      Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      if (!localStorage.getItem('mobrun_save')) localStorage.setItem('mobrun_save', JSON.stringify({
        bank: 240, best: 125, hist: [120, 125], up: { army: 2 }, skin: 'vanguard', owned: { vanguard: true },
      }));
    });
    await p.goto('http://localhost:8787/index.html?debug');
    await p.tap('#missionsBtn');
    assert(await p.isVisible('#menuMissions'));
    await p.tap('#missionClose');
    await p.tap('#rushBtn');
    assert.equal(await p.getAttribute('#rushBtn', 'aria-pressed'), 'true');
    assert.equal(await p.evaluate(() => __mob.G.mode), 'menu');
    await p.tap('#shopBtn');
    assert(await p.locator('.skinCard', { hasText: 'NOVA' }).isDisabled());
    await p.tap('#shopClose');
    await p.evaluate(() => { __mob.SIM.on = true; });
    await p.tap('#playBtn');
    const start = await p.evaluate(() => {
      const M = __mob;
      M.update(1 / 60);
      M.setAim(112, -0.3);
      for (let i = 0; M.G.camY < M.gates[0].wy - 4; i++) {
        if (i >= 600) throw new Error('First gate unreachable');
        M.update(1 / 60);
      }
      M.draw(performance.now());
      if (+document.getElementById('hudArmy').textContent !== M.G.soldiers) throw new Error('Stale squad count');
      const preview = document.querySelector('.lb.squad span').textContent;
      const army = M.G.soldiers;
      M.update(1 / 60);
      M.update(1 / 60);
      M.draw(performance.now());
      if (+document.getElementById('hudArmy').textContent !== M.G.soldiers) throw new Error('Stale count after gate');
      return { preview, army, after: M.G.soldiers, energy: M.G.energy, rush: M.G.rush };
    });
    assert.equal(start.army, 14);
    assert(start.rush && start.energy >= 50 && start.energy < 100);
    assert.equal(+start.preview, start.after);
    console.log('ok: saved recruits, lane forecast and clean gate energy');
    await p.keyboard.press('Space');
    assert.equal(await p.evaluate(() => __mob.G.surge), 0);
    await p.evaluate(() => {
      const M = __mob;
      for (let i = 0; M.G.dist < 50; i++) {
        if (i >= 1200) throw new Error('Stuck before first boss');
        const g = M.gates.find(g => !g.passed);
        if (g) M.setAim(g.panels[0].t === 'sub' || g.panels[1].t === 'mul' ? 285 : 115);
        M.update(1 / 60);
      }
      M.draw(performance.now());
    });
    assert.equal(await p.evaluate(() => __mob.G.energy), 100);
    const cdp = await p.context().newCDPSession(p);
    const touch = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    const finger = { x: 150, y: 600, id: 1 };
    const button = await p.locator('#surgeBtn').boundingBox();
    const burst = { x: button.x + button.width / 2, y: button.y + button.height / 2, id: 2 };
    await touch('touchStart', finger);
    await touch('touchStart', finger, burst);
    await touch('touchEnd', burst);
    assert.deepEqual(await p.evaluate(() => [__mob.G.energy, __mob.G.surge]), [0, 3]);
    const before = await p.evaluate(() => __mob.G.armyX);
    const direction = before > 200 ? -1 : 1;
    await touch('touchMove', { ...finger, x: finger.x + direction * 100 });
    await touch('touchEnd');
    const after = await p.evaluate(() => {
      for (let i = 0; i < 10; i++) __mob.update(1 / 60);
      return __mob.G.armyX;
    });
    assert(direction * (after - before) > 20);
    const remaining = await p.evaluate(() => __mob.G.surge);
    await p.keyboard.press('p');
    await p.keyboard.press('p');
    assert.equal(await p.evaluate(() => __mob.G.surge), remaining);
    console.log('ok: two-finger Surge keeps steering active, pause preserves remaining time');
    const play = () => p.evaluate(() => {
      const M = __mob, G = M.G;
      const bosses = new Set();
      let bursts = 0;
      for (let i = 0; i < 6000; i++) {
        if (G.mode === 'pick') document.querySelector('.skillCard').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        if (G.mode !== 'run') break;
        const boss = M.enemies.find(e => e.boss && e.introduced && !e._dead);
        const g = M.gates.find(g => !g.passed && g.wy - G.camY < 500);
        if (M.enemies.some(e => e.hitT < 0)) throw new Error('Hit animation stretched an enemy past its resting pose');
        if (boss) {
          bosses.add(boss.shooter ? 'gunner' : boss.splitter ? 'splitter' : 'brute');
          M.setAim(boss.x, -0.25);
          if (G.energy === 100) {
            document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
            if (G.surge > 0) bursts++;
          }
        } else if (g) {
          const mid = M.gateMid(g);
          const value = panel => panel.t === 'mys' ? 0 : M.transformCount(G.soldiers, panel);
          M.setAim(value(g.panels[0]) > value(g.panels[1]) ? (mid + M.road.x0) / 2 : (mid + M.road.x1) / 2, -0.4);
        } else M.setAim(200, -0.25);
        M.update(1 / 60);
      }
      return { mode: G.mode, distance: G.dist, finished: G.finished, bosses: [...bosses], kills: G.bossKills,
        bonus: G.rushBonus, picks: G.skillPicks, bursts, save: JSON.parse(localStorage.getItem('mobrun_save')) };
    });
    const result = await play();
    assert.deepEqual(result.bosses, ['brute', 'gunner', 'splitter']);
    assert.equal(result.distance, 300);
    assert.equal(result.mode, 'over');
    assert.equal(result.picks, 2);
    assert(result.finished && result.bursts > 0);
    assert.equal(result.kills, 3);
    assert.equal(result.bonus, 150);
    assert.equal(result.save.rushStars, 3);
    assert(result.save.owned.nova && result.save.owned.vanguard);
    assert.equal(result.save.best, 125);
    assert.deepEqual(result.save.hist, [120, 125]);
    assert(!(await p.isVisible('#reviveBtn')));
    console.log('ok: 300m, three different bosses, two skills, keyboard Surge, victory, NOVA and separate records');
    await p.tap('#homeBtn');
    assert.equal(await p.locator('#modeInfo .lit').count(), 3);
    await p.reload();
    assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('mobrun_save')).rushStars), 3, 'stars saved on disk');
    await p.tap('#rushBtn');
    assert.equal(await p.evaluate(() => __mob.META.rushStars), 3, 'stars restored from save');
    assert.equal(await p.getAttribute('#rushBtn', 'aria-pressed'), 'true', 'Boss Rush selected after reload');
    assert.equal(await p.locator('#modeInfo .lit').count(), 3, 'all earned stars displayed');
    await p.focus('#endlessBtn');
    await p.keyboard.press('Enter');
    assert.equal(await p.getAttribute('#endlessBtn', 'aria-pressed'), 'true');
    await p.focus('#rushBtn');
    await p.keyboard.press('Space');
    assert.equal(await p.getAttribute('#rushBtn', 'aria-pressed'), 'true');
    await p.tap('#shopBtn');
    assert(await p.locator('.skinCard', { hasText: 'NOVA' }).isEnabled());
    await p.tap('#shopClose');
    await p.evaluate(() => { __mob.SIM.on = true; });
    await p.tap('#playBtn');
    const replay = await play();
    assert.equal(replay.distance, 300);
    assert.equal(replay.kills, 3);
    assert.equal(replay.bonus, 0);
    await p.tap('#homeBtn');
    await p.tap('#endlessBtn');
    await p.tap('#playBtn');
    assert.deepEqual(await p.evaluate(() => [__mob.G.rush, __mob.G.finished, __mob.G.surge, __mob.G.energy]), [false, false, 0, 25]);
    console.log('ok: reload, repeat victory without double pay and clean switch to Endless');
    assert.deepEqual(errors, []);
    console.log('no page errors');
  } finally {
    await browser.close();
  }
})();

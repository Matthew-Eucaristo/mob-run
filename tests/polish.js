const { chromium } = require('playwright');
const { strict: assert } = require('node:assert');

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({
      viewport: { width: 360, height: 640 }, locale: 'id-ID', hasTouch: true, isMobile: true, reducedMotion: 'reduce',
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://localhost:8787/index.html?debug');
    await page.waitForFunction(() => !!window.__mob);
    const gameMode = () => page.evaluate(() => window.__mob.G.mode);
    await page.tap('#rushBtn');
    await page.tap('#guideBtn');
    assert.match(await page.textContent('#guideSteps'), /NOVA/);
    await page.keyboard.press('Space');
    assert.equal(await gameMode(), 'menu');
    await page.keyboard.press('Escape');
    assert(!(await page.isVisible('#guideOverlay')));
    assert.equal(await page.locator('.embers i').count(), 0);
    console.log('ok: localized mode guide, menu shortcuts and reduced motion');

    await page.tap('.squadChip');
    assert(await page.isVisible('#shopGrid'));
    assert(!(await page.isVisible('#upGrid')));
    assert.equal(await page.locator('.skinCard').count(), 10);
    await page.tap('#shopTabs button:first-child');
    await page.waitForTimeout(460);
    await page.tap('.upCard');
    assert.match(await page.textContent('#shopNotice'), /110/);
    assert.equal(await page.evaluate(() => window.__mob.G.coins), 0);
    await page.tap('#shopClose');
    await page.tap('#muteBtn');
    const toggle = page.locator('.setRow[data-k="shake"]');
    assert.equal(await toggle.getAttribute('aria-checked'), 'false');
    await toggle.focus();
    await page.keyboard.press('Space');
    assert.equal(await toggle.getAttribute('aria-checked'), 'true');
    await page.tap('#setClose');
    console.log('ok: squad shortcut, shop tabs, insufficient funds and keyboard switch');

    await page.tap('#playBtn');
    await page.waitForSelector('#hudForm:visible');
    await page.tap('#pauseBtn');
    assert.equal(await page.locator('#pauseMissions .ms').count(), 3);
    assert.match(await page.textContent('#pauseStats'), /BOSS RUSH/);
    await page.keyboard.press('Escape');
    assert.equal(await gameMode(), 'run');
    console.log('ok: pause shows current mode and missions');

    const card = await page.evaluate(async () => {
      const blob = await window.__mob.shareCard();
      const image = await createImageBitmap(blob);
      const size = [blob.type, image.width, image.height];
      image.close();
      return size;
    });
    assert.deepEqual(card, ['image/png', 1080, 1350]);
    console.log('ok: share image renders a 4:5 PNG');

    for (const viewport of [{ width: 640, height: 360 }, { width: 320, height: 568 }]) {
      await page.setViewportSize(viewport);
      await page.waitForFunction(() => document.getElementById('game').clientWidth === innerWidth);
      const glError = await page.evaluate(() => {
        window.__mob.draw(performance.now());
        return document.getElementById('game').getContext('webgl2').getError();
      });
      assert.equal(glError, 0);
    }
    console.log('ok: rotating both ways during a run uploads the resized sky without WebGL errors');

    await page.evaluate(() => {
      localStorage.setItem('mobrun_save', JSON.stringify({ best: 12345, bank: 345678 }));
    });
    await page.reload();
    await page.waitForSelector('.squadChip img');
    await page.evaluate(() => document.fonts.ready);
    const settings = await page.locator('#muteBtn').boundingBox();
    assert(settings.x + settings.width <= 320);
    await page.tap('#muteBtn');
    await page.locator('#classicLink').focus();
    await page.keyboard.press('Enter');
    await page.waitForURL('**/classic.html');
    console.log('ok: settings and Classic are reachable with long records at 320px');

    await page.waitForFunction(() => document.documentElement.lang === 'id');
    assert.equal(await page.textContent('#playBtn'), 'MAIN');
    await page.tap('#playBtn');
    await page.keyboard.press('p');
    assert(await page.isVisible('#pauseOverlay'));
    await page.tap('#resume');
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    assert(await page.isVisible('#pauseOverlay'));
    await page.keyboard.press('Escape');
    assert(await page.isVisible('#pauseBtn'));
    assert(!(await page.isVisible('#homeBtn')));
    await page.setViewportSize({ width: 640, height: 360 });
    await page.tap('#pauseBtn');
    await page.tap('#homeBtn');
    await page.waitForURL('**/index.html');
    await page.waitForSelector('.squadChip');
    assert.match(await page.textContent('#bestLine'), /12345m/);
    assert.deepEqual(errors, []);
    console.log('ok: localized Classic, keyboard pause, auto-pause and return to menu');
  } finally {
    await browser.close();
  }
})();

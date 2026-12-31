const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8787/index.html');
  await p.evaluate(async () => { await navigator.serviceWorker.ready; });
  await p.waitForTimeout(1500);
  const cached = await p.evaluate(async () => {
    const keys = await caches.keys();
    const c = await caches.open(keys[0]);
    return { name: keys[0], urls: (await c.keys()).map(r => new URL(r.url).pathname) };
  });
  for (const url of ['/index.html', '/game3d.js', '/display.js', '/ui.css', '/panels.css', '/hud.css', '/scenery.js', '/scorecard.js', '/boss.webp', '/classic.html', '/game.js', '/rush.webp', '/icons.js', '/vendor/three.module.min.js', '/fonts/LilitaOne.woff2', '/fonts/Nunito.woff2']) {
    if (!cached.urls.includes(url)) throw new Error('Missing cached asset ' + url);
  }
  console.log('ok: cache', cached.name, cached.urls.join(' '));
  await ctx.setOffline(true);
  await p.reload();
  await p.waitForTimeout(2500);
  const st = await p.evaluate(() => ({
    fontOk: document.fonts.check('20px "Lilita One"'),
    logo: !!document.querySelector('.logo'),
    play: getComputedStyle(document.getElementById('playBtn')).display !== 'none',
    canvas: !!document.getElementById('game'),
  }));
  if (!Object.values(st).every(Boolean)) throw new Error(JSON.stringify(st));
  console.log('ok: offline', JSON.stringify(st));
  await p.click('#playBtn');
  await p.waitForTimeout(1500);
  await p.screenshot({ path: 'offline.png' });
  if (errs.length) throw new Error(errs.join('\n'));
  console.log('ok: no errors');
  const classic = await ctx.newPage();
  await classic.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : getContext.call(this, type, ...args);
    };
  });
  classic.on('pageerror', e => errs.push(e.message));
  await classic.goto('http://localhost:8787/index.html');
  await classic.getByRole('button', { name: 'PLAY CLASSIC' }).click();
  await classic.waitForURL('**/classic.html');
  await classic.click('#startOverlay');
  await classic.waitForSelector('#startOverlay', { state: 'hidden' });
  if (errs.length) throw new Error(errs.join('\n'));
  console.log('ok: offline classic game starts without WebGL 2');
  await b.close();
})();

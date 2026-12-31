// Static canvas maps. A separate seed keeps the scenery stable across resizes
// and leaves the random sequence used by encounters alone.
function randomSource() {
  let seed = 5263;
  return () => (seed = seed * 16807 % 2147483647) / 2147483647;
}

function canvas(width, height) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c.getContext('2d');
}

function polygon(g, fill, ...points) {
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) g.lineTo(...points[i]);
  g.closePath();
  g.fill();
}

export function paintSky(c, aspect, zone) {
  const random = randomSource();
  const h = c.height = 1024;
  const w = c.width = Math.round(h * Math.min(2.6, Math.max(.38, aspect)));
  const g = c.getContext('2d');
  const horizon = aspect > 1.25 ? 214 : 248;
  const [night, dusk, glow] = zone.sunset;
  const sky = g.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, night);
  sky.addColorStop(.5, dusk);
  sky.addColorStop(.79, glow);
  sky.addColorStop(1, zone.bg);
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < w * .11; i++) {
    const s = random() * 2.2;
    g.fillStyle = '#fff9eeaa';
    g.fillRect(random() * w, random() * horizon * .52, s, s);
  }
  const x = w * .61, y = horizon * .65, r = horizon * .21;
  const halo = g.createRadialGradient(x, y, 0, x, y, r * 4);
  halo.addColorStop(0, '#fff7b9');
  halo.addColorStop(.32, glow + 'de');
  halo.addColorStop(1, glow + '00');
  g.fillStyle = halo;
  g.fillRect(0, 0, w, horizon);
  const sun = g.createLinearGradient(0, y - r, 0, y + r);
  sun.addColorStop(0, '#fffde1');
  sun.addColorStop(1, glow);
  g.fillStyle = sun;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();

  for (let i = 0; i < w / 26; i++) {
    const cx = random() * w, cy = (random() * .54 + .21) * horizon;
    const size = 15 + random() * 105;
    polygon(g, i % 3 ? '#fffac629' : '#fff4cc59', [cx-size, cy], [cx, cy-size*.036],
      [cx+size*.25,cy-size*.08], [cx+size*.5,cy-size*.072], [cx+size,cy], [cx,cy+1]);
  }

  // Build connected ridges, each with a lit face toward the sun.
  for (let layer = 0; layer < 4; layer++) {
    const ridge = [[-1, horizon * .6]];
    const span = Math.min(140, w * .13);
    for (let i = 0; i < w + span; ) {
      const side = Math.min(1, Math.abs(i / w - .56) * 2);
      const base = .79 + .057 * layer - side * (.39 - .025 * layer);
      ridge.push([i, horizon * (base - random() * (.12 + .17 * side))]);
      i += span * (.2 + random() * .8);
    }
    const color = [night+'55', zone.bg+'bd', night+'d6', '#0d204cec'][layer];
    polygon(g, color, [-1,horizon], ...ridge, [w+span,horizon]);
    for (let i = 1; i < ridge.length; i++) {
      const [a, b] = ridge[i-1], [u, v] = ridge[i];
      if ((a < x) === (b < v)) {
        const mid = a + (u-a) * (a < x ? .44 : .56);
        polygon(g, '#ffb49532', [a,b], [u,v], [mid,Math.max(b,v)+8]);
        polygon(g, glow+'52', [a,b], [u,v], [mid,(v+b)*.5+3]);
      }
      if (layer < 2) continue;
      for (let j = a; j < u; j += 2 + random() * 4) {
        const top = b + (v-b) * (j-a) / (u-a);
        const size = (4 + random()*17) * (layer - 1) * (.12 + Math.abs(j/w-.5)*2);
        polygon(g, color, [j-3,top+4], [j,top-size], [j+3,top+4]);
      }
    }
  }
  const mist = g.createLinearGradient(0,horizon*.48,0,horizon*.91);
  mist.addColorStop(0, zone.bg+'00');
  mist.addColorStop(.68, zone.bg+'85');
  mist.addColorStop(1, zone.bg);
  g.fillStyle = mist;
  g.fillRect(0,0,w,h);
}

// The lane lights fade into the tarmac and stay aligned when the road narrows.
export function roadSurface() {
  const g = canvas(512, 1024);
  const random = randomSource();
  const surface = g.createLinearGradient(0,0,512,0);
  for (const [stop,color] of [[0,'#e1fbff'],[.045,'#a8bdd5'],[.09,'#77809d'],[.18,'#aab2d1'],
    [.5,'#e7eaff'],[.82,'#acb1d3'],[.91,'#737a9a'],[.955,'#b1bedd'],[1,'#e1fbff']]) {
    surface.addColorStop(stop,color);
  }
  g.fillStyle = surface;
  g.fillRect(0,0,512,1024);
  for (let i = 0; i < 6500; i++) {
    g.fillStyle = i%2 ? '#fff5fb18' : '#14234517';
    g.fillRect(random()*512, random()*1024, 1+random()*1.75, random()*38);
  }
  for (const side of [0,1]) {
    g.save();
    if (side) { g.translate(512,0); g.scale(-1,1); }
    g.fillStyle = '#192545bf'; g.fillRect(26,0,4,1024);
    g.fillStyle = '#f2fdffcc'; g.fillRect(31,0,3,1024);
    g.fillStyle = '#ffffff55';
    for (let i=0; i<32; i++) {
      const y=i*32;
      polygon(g, '#edfaffb8', [6,y],[22,y+13],[22,y+25],[6,y+12]);
    }
    g.fillStyle = '#17294840'; g.fillRect(129,0,2,1024);
    g.fillStyle = '#ffffff40'; g.fillRect(131,0,1,1024);
    g.restore();
  }
  for (let y=0; y<1024; y+=256) {
    g.fillStyle = '#141b3944'; g.fillRect(35,y,442,2);
    g.fillStyle = '#d8edff66'; g.fillRect(35,y+2,442,1);
  }
  return g.canvas;
}

export function laneLight() {
  const g = canvas(128,128);
  const light = g.createLinearGradient(0,0,0,128);
  light.addColorStop(0,'#fff');
  light.addColorStop(.55,'#ffffff4d');
  light.addColorStop(1,'#ffffff00');
  g.fillStyle = light;
  g.fillRect(0,0,128,128);
  for (const y of [35,65]) {
    polygon(g,'#fff',[30,y+10],[64,y-7],[98,y+10],[98,y+19],[64,y+2],[30,y+19]);
  }
  g.fillRect(0,0,2,88); g.fillRect(126,0,2,88);
  return g.canvas;
}

export function halo() {
  const g = canvas(64,64);
  const glow = g.createRadialGradient(32,32,0,32,32,32);
  glow.addColorStop(0,'#fff');
  glow.addColorStop(.2,'#ffffff80');
  glow.addColorStop(.5,'#ffffff30');
  glow.addColorStop(1,'#ffffff00');
  g.fillStyle = glow;
  g.fillRect(0,0,64,64);
  return g.canvas;
}

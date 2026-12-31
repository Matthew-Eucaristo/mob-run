import { drawIcon } from './icons.js';

// A 4:5 image for the native share sheet and PNG downloads.
export async function scorecard({ rush, distance, subtitle, stats }) {
  const c = document.createElement('canvas');
  c.width = 1080; c.height = 1350;
  const g = c.getContext('2d');
  const ink = '#071435';
  const accent = rush ? '#ff6b49' : '#37dfff';
  const bg = g.createRadialGradient(540, 630, 0, 540, 630, 800);
  bg.addColorStop(0, rush ? '#773267' : '#2457b5');
  bg.addColorStop(1, ink);
  g.fillStyle = bg;
  g.fillRect(0, 0, c.width, c.height);
  const art = new Image();
  art.src = rush ? './boss.webp' : './rush.webp';
  try {
    await art.decode();
    g.drawImage(art, 0, 0, c.width, c.width * art.naturalHeight / art.naturalWidth);
    const fade = g.createLinearGradient(0, 365, 0, 606);
    fade.addColorStop(0, '#07143500');
    fade.addColorStop(1, ink);
    g.fillStyle = fade;
    g.fillRect(0, 365, 1080, 245);
    const blend = g.createLinearGradient(0, 606, 0, 1000);
    blend.addColorStop(0, ink);
    blend.addColorStop(1, '#07143500');
    g.fillStyle = blend;
    g.fillRect(0, 606, 1080, 394);
  } catch {
    // The score is still shareable with a plain backdrop.
  }

  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  function title(text, x, y, size, color, angle = 0) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.font = size + 'px "Lilita One", sans-serif';
    g.lineWidth = size * .14;
    g.strokeStyle = ink;
    g.strokeText(text, 0, size * .065, 974);
    g.strokeText(text, 0, 0, 974);
    g.fillStyle = color;
    g.fillText(text, 0, 0, 974);
    g.restore();
  }
  title('MOB', 205, 172, 144, '#e5faff', -.1);
  title('RUN', 233, 287, 144, rush ? '#ff8149' : '#ffd430', -.1);
  g.fillStyle = accent;
  g.fillRect(72, 574, 228, 5);
  g.fillRect(780, 574, 228, 5);
  title(rush ? 'BOSS RUSH' : 'ENDLESS', 540, 576, 65, accent);
  title(distance + 'm', 540, 754, 235, '#fff');
  title(subtitle, 540, 914, 68, '#ffdb4b', -.04);
  stats.forEach(([symbol, value, label, color], i) => {
    const x = 216 + i * 324;
    g.beginPath();
    g.roundRect(x - 148, 1020, 296, 186, 30);
    g.fillStyle = '#071435d9';
    g.fill();
    g.strokeStyle = '#638edf';
    g.lineWidth = 4;
    g.stroke();
    drawIcon(g, symbol, x, 1024, 64, color, ink);
    g.fillStyle = 'white';
    g.font = '70px "Lilita One", sans-serif';
    g.fillText(value, x, 1102, 250);
    g.font = '1000 29px Nunito, sans-serif';
    g.fillStyle = '#b9d8ff';
    g.fillText(label, x, 1160, 268);
  });
  g.font = '900 37px Nunito, sans-serif';
  g.fillStyle = '#b9d8ff';
  g.fillText(location.host, 540, 1282, 970);
  return new Promise(resolve => c.toBlob(resolve, 'image/png'));
}

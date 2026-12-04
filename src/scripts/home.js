const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s) => document.querySelector(s);

// Avatar: the two drawings take turns.
const imgs = [...document.querySelectorAll('.av img')];
let shown = 0;
setInterval(() => {
  imgs[shown].classList.remove('on');
  shown = (shown + 1) % imgs.length;
  imgs[shown].classList.add('on');
}, 6000);
imgs[0].classList.add('on');

// "Currently …" typing line.
const typed = $('#typed');
const words = JSON.parse(typed.dataset.words);
if (!still) {
  let w = 0, c = words[0].length, back = false, hold = 30;
  setInterval(() => {
    if (hold-- > 0) return;
    c += back ? -1 : 1;
    typed.textContent = words[w].slice(0, c);
    if (!back && c === words[w].length) { back = true; hold = 30; }
    if (back && c === 0) { back = false; w = (w + 1) % words.length; }
  }, 65);
}

// Live view count: counted once per visit, shown when the counter answers.
const views = $('#views');
const counted = sessionStorage.getItem('counted');
fetch('/api/views', { method: counted ? 'GET' : 'POST', cache: 'no-store' })
  .then((r) => (r.ok ? r.json() : Promise.reject()))
  .then(({ views: n }) => {
    sessionStorage.setItem('counted', '1');
    views.textContent = `${n.toLocaleString('en-US')} ${n === 1 ? 'view' : 'views'}`;
    views.hidden = false;
  })
  .catch(() => {});

// Local time in Arizona.
const clock = $('#clock');
const tick = () => (clock.textContent = new Date().toLocaleTimeString('en-US', { timeZone: 'America/Phoenix', hour: '2-digit', minute: '2-digit', hour12: false }) + ' MST');
tick(); setInterval(tick, 15000);

// Work filters.
const cards = [...document.querySelectorAll('.proj')];
const buttons = [...document.querySelectorAll('.filters button')];
buttons.forEach((b) => b.addEventListener('click', () => {
  const f = b.dataset.filter;
  buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  cards.forEach((card) => { card.hidden = f !== 'All' && !card.dataset.tags.split('|').includes(f); });
}));

// Before/after bars grow when seen.
const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('seen')), { threshold: 0.4 });
document.querySelectorAll('.term').forEach((t) => io.observe(t));

// Canvas: a dot-matrix wave behind the name, and four small tiles.
const hero = $('#dots');
const tiles = [...document.querySelectorAll('[data-tile]')];
const colours = () => {
  const s = getComputedStyle(document.documentElement);
  return Object.fromEntries(['ink', 'mut', 'hot', 'cool'].map((n) => [n, s.getPropertyValue('--' + n).trim()]));
};
let C = colours();
addEventListener('themechange', () => { C = colours(); if (still) draw(8000); });

function fit(c) {
  const d = Math.min(devicePixelRatio, 2), w = c.clientWidth, h = c.clientHeight;
  if (c.width !== Math.round(w * d)) { c.width = w * d; c.height = h * d; }
  const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
  return [x, w, h];
}
// Halftone: the painted wave along the bottom, the astronaut drifting top-right.
let art = null;
const sample = (src) => new Promise((done) => {
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const p = x.getImageData(0, 0, img.width, img.height).data, d = new Float32Array(img.width * img.height);
    for (let k = 0; k < d.length; k++) d[k] = 1 - (p[k * 4] * 0.3 + p[k * 4 + 1] * 0.59 + p[k * 4 + 2] * 0.11) / 255;
    done({ w: img.width, h: img.height, d });
  };
  img.src = src;
});
Promise.all([sample('/halftone/wave.png'), sample('/halftone/astro.png')]).then(([wave, astro]) => { art = { wave, astro }; if (still) draw(8000); });

function dots(x, src, ox, oy, ow, oh, t, alpha, colour, rot = 0) {
  const g = 7, S = src.w / ow, cx = ow / 2, cy = oh / 2, c = Math.cos(rot), s = Math.sin(rot);
  for (let py = 0; py < oh; py += g) for (let px = 0; px < ow; px += g) {
    const dx = px - cx, dy = py - cy;
    const ix = Math.floor((cx + dx * c + dy * s) * S), iy = Math.floor((cy - dx * s + dy * c) * S);
    if (ix < 0 || iy < 0 || ix >= src.w || iy >= src.h) continue;
    const v = src.d[iy * src.w + ix];
    if (v < 0.12) continue;
    x.globalAlpha = Math.min(1, v * alpha);
    x.fillStyle = colour(px, py, v);
    x.beginPath(); x.arc(ox + px, oy + py, Math.min(g * 0.5, v * g * 0.55 * (0.8 + 0.2 * Math.sin(t * 1.6 + px * 0.05 + py * 0.07))), 0, 7); x.fill();
  }
}
function wave(t) {
  const [x, W, H] = fit(hero);
  if (!art) return;
  const wh = (W * 1.08 * art.wave.h) / art.wave.w;
  dots(x, art.wave, -W * 0.04 + Math.sin(t * 0.3) * 8, H - wh * 0.58, W * 1.08, wh, t, 0.5,
    (px, py, v) => (v > 0.7 && (px * 3 + py) % 53 < 3 ? C.hot : v > 0.55 ? C.cool : C.mut));
  const size = Math.min(W * 0.3, 320);
  dots(x, art.astro, W * 0.72 + Math.sin(t * 0.25) * 14, H * 0.06 + Math.sin(t * 0.4) * 10, size, size, t, 0.7, () => C.ink, Math.sin(t * 0.2) * 0.12);
  for (let i = 0; i < 90; i++) {
    x.globalAlpha = (0.3 + 0.7 * Math.abs(Math.sin(t * 0.8 + i))) * 0.5; x.fillStyle = C.ink;
    x.fillRect((i * 137.5) % W, (i * 71.3) % (H * 0.6), 1.5, 1.5);
  }
}
const drawTile = {
  rally(x, w, h, t) { x.strokeStyle = C.mut; x.strokeRect(4, 6, w - 8, h - 12); x.beginPath(); x.moveTo(w / 2, 2); x.lineTo(w / 2, h - 2); x.stroke(); const p = (t * 0.7) % 2, q = p < 1 ? p : 2 - p; x.fillStyle = C.hot; x.beginPath(); x.arc(10 + q * (w - 20), h / 2 + Math.sin(q * Math.PI * 3) * (h / 3), 4, 0, 7); x.fill(); },
  wave(x, w, h, t) { x.strokeStyle = C.cool; for (let r = 0; r < 4; r++) { x.globalAlpha = 1 - r * 0.2; x.beginPath(); for (let s = 0; s <= w; s += 3) x.lineTo(s, h * 0.55 + r * 6 + Math.sin((s / w) * 7 + t * 1.2 + r * 0.5) * h * 0.22 * (1 - (s / w) * 0.4)); x.stroke(); } },
  eq(x, w, h, t) { for (let b = 0; b < 22; b++) { const hh = (Math.abs(Math.sin(t * 3 + b * 0.7) * Math.sin(t * 1.3 + b * 0.3)) + 0.08) * h * 0.9; x.fillStyle = b % 6 < 2 ? C.hot : C.cool; x.fillRect((b * w) / 22 + 1, (h - hh) / 2, w / 22 - 3, hh); } },
  read(x, w, h, t) { for (let r = 0; r < 6; r++) { const last = r === 5; x.fillStyle = last ? C.hot : C.mut; x.globalAlpha = last ? 1 : 0.45; x.fillRect(4, 6 + r * 9, (w - 8) * (last ? ((t * 0.25) % 1) * 0.9 : 0.6 + 0.3 * Math.sin(r * 3)), 3); } },
};
function draw(ms) {
  const t = ms / 1000;
  wave(t);
  for (const c of tiles) { const [x, w, h] = fit(c); x.globalAlpha = 1; drawTile[c.dataset.tile](x, w, h, t); }
}
let running = true;
document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running && !still) requestAnimationFrame(loop); });
function loop(ms) { draw(ms); if (running) requestAnimationFrame(loop); }
if (still) { draw(8000); addEventListener('resize', () => draw(8000)); } else requestAnimationFrame(loop);

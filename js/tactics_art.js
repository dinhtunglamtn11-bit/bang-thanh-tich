/* ===== CHIẾM Ô CHIẾN THUẬT · ĐỒ HỌA: toàn bộ hình vẽ bằng mã (pixel), không dùng ảnh ngoài =====
   Phong cách theo hai gói mẫu: trời chuyển màu rắc hạt, hình viền đậm, đổ bóng nhiều tông, khung và bệ tên viền vàng.
   Lá bài 128x192 · ô cờ 48x48 · khung cảnh 384x240. Dùng: NS.TACART.card(id), .scene(k), .tile(...), .tower(...) */
(function () {
'use strict';
const NS = (window.PG = window.PG || {});

/* ---------- Bút vẽ ---------- */
const hash = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + (s || 0) * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dither = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
const RGB = new Map();
const rgb = c => { let v = RGB.get(c); if (!v) RGB.set(c, (v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)))); return v; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function surf(w, h) {
  const d = new Uint8ClampedArray(w * h * 4);
  const s = {
    w, h, d,
    set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return; if (typeof c === 'function') c = c(x, y); if (!c) return; const v = rgb(c), i = (y * w + x) * 4; d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = 255; },
    has: (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0,
    canvas(k) {
      const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(new ImageData(d, w, h), 0, 0);
      if (!k || k === 1) return c;
      const b = document.createElement('canvas'); b.width = w * k; b.height = h * k; const g = b.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, w * k, h * k); return b;
    }
  };
  return s;
}
const rect = (s, x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) s.set(x + i, y + j, c); };
const ell = (s, cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.02) s.set(x, y, c); };
const poly = (s, p, c) => {
  const ys = p.map(q => q[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
    const cut = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y)) cut.push((p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]);
    cut.sort((a, b) => a - b);
    for (let k = 0; k + 1 < cut.length; k += 2) for (let x = Math.round(cut[k]); x <= Math.round(cut[k + 1]); x++) s.set(x, y, c);
  }
};
const line = (s, x0, y0, x1, y1, c) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let i = 0; i <= n; i++) s.set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); };
/* chọn màu trong dải (tối -> sáng) theo độ sáng v 0..1, ranh giới rắc hạt */
const ramp = (pal, v, x, y, k) => pal[clamp(Math.floor(v * pal.length + dither(x, y) * (k == null ? 0.7 : k)), 0, pal.length - 1)];
const lit = (cx, cy, rx, ry, pal) => (x, y) => ramp(pal, 0.56 - 0.34 * (x - cx) / rx - 0.44 * (y - cy) / ry, x, y);
const vert = (y0, y1, pal, k) => (x, y) => ramp(pal, (y - y0) / (y1 - y0), x, y, k);
/* nét dày thuôn theo đường cong, có đổ bóng ống tròn khi c là dải màu */
const stroke = (s, a, b, d, w, c) => {
  const wf = typeof w === 'function' ? w : () => w, pts = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40, u = 1 - t; pts.push([u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1], Math.max(0.4, wf(t)), t]); }
  const m = Math.max(...pts.map(p => p[2])) + 1, x0 = Math.min(...pts.map(p => p[0])) - m, x1 = Math.max(...pts.map(p => p[0])) + m, y0 = Math.min(...pts.map(p => p[1])) - m, y1 = Math.max(...pts.map(p => p[1])) + m;
  for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
    let best = 9, bp = null; for (const p of pts) { const q = Math.hypot(x - p[0], y - p[1]) / p[2]; if (q < best) { best = q; bp = p; } }
    if (best <= 1.02) s.set(x, y, Array.isArray(c) ? ramp(c, 0.56 - 0.34 * (x - bp[0]) / bp[2] - 0.44 * (y - bp[1]) / bp[2], x, y, 0.5) : typeof c === 'function' ? c(x, y, bp[3]) : c);
  }
};
/* vẽ lên lớp riêng, thêm viền rồi ghép xuống */
const sprite = (base, edge, draw) => {
  const s = surf(base.w, base.h), w = s.w, h = s.h; draw(s);
  const e = edge && rgb(edge);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (s.d[i + 3]) { base.d[i] = s.d[i]; base.d[i + 1] = s.d[i + 1]; base.d[i + 2] = s.d[i + 2]; base.d[i + 3] = 255; }
    else if (e && (s.has(x - 1, y) || s.has(x + 1, y) || s.has(x, y - 1) || s.has(x, y + 1))) { base.d[i] = e[0]; base.d[i + 1] = e[1]; base.d[i + 2] = e[2]; base.d[i + 3] = 255; }
  }
};
const sky = (s, pal, y1) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.set(x, y, ramp(pal, Math.min(0.999, y / y1), x, y, 1)); };
const halo = (s, cx, cy, r0, r1, c) => { for (let y = Math.floor(cy - r1); y <= cy + r1; y++) for (let x = Math.floor(cx - r1); x <= cx + r1; x++) { const d = Math.hypot(x - cx, y - cy); if (d <= r1 && dither(x, y) + 0.5 > (d - r0) / (r1 - r0)) s.set(x, y, c); } };
const rays = (s, cx, cy, n, r0, r1, c, th, off) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const d = Math.hypot(x - cx, y - cy); if (d < r0 || d > r1) continue; if (Math.sin(Math.atan2(y - cy, x - cx) * n + (off || 0)) > (th == null ? 0.6 : th) && dither(x, y) + 0.5 > (d - r0) / (r1 - r0)) s.set(x, y, c); } };
const orb = (s, x, y, r, pal) => { ell(s, x, y, r, r, pal[0]); ell(s, x - r * 0.06, y - r * 0.06, r * 0.84, r * 0.84, pal[1]); ell(s, x - r * 0.2, y - r * 0.2, r * 0.5, r * 0.5, pal[2]); };
const star = (s, x, y, r, c) => { for (let i = -r; i <= r; i++) { s.set(x + i, y, c); s.set(x, y + i, c); } s.set(x, y, '#ffffff'); if (r > 2) for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) s.set(x + a, y + b, c); };
const stars = (s, n, y1, seed, c) => { for (let i = 0; i < n; i++) s.set(hash(i, 1, seed) * s.w, hash(i, 2, seed) * y1, hash(i, 3, seed) > 0.6 ? '#ffffff' : c); };
const cloud = (s, x, y, w, seed, pal) => {
  for (let i = 0; i < 12; i++) {
    const px = x + hash(i, 1, seed) * w, r = 2 + (w / 9) * hash(i, 2, seed) * Math.sin(clamp((px - x) / w, 0.08, 0.92) * Math.PI);
    for (let j = -r * 1.5; j <= r; j++) for (let k = -r * 1.5; k <= r * 1.5; k++) if ((k / 1.5) ** 2 + j * j <= r * r) { const yy = y - r * 0.5 + j; if (yy <= y) s.set(px + k, yy, yy > y - 2 ? pal[0] : j < -r * 0.25 ? pal[2] : pal[1]); }
  }
};
const streak = (s, x, y, w, c) => { for (let i = 0; i < w; i++) { const d = Math.round(Math.sin(i / w * Math.PI) * 1.6); for (let j = -d; j <= d; j++) s.set(x + i, y + j + Math.round(Math.sin(i / 7)), c); } };
/* dãy núi theo điểm gãy: vân đá, mặt sáng/tối */
const ridge = (s, pts, pal, seed, opt) => {
  opt = opt || {}; const top = [];
  for (let x = 0; x < s.w; x++) {
    let k = 1; while (k < pts.length - 1 && x > pts[k][0]) k++;
    const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], t = clamp((x - x0) / (x1 - x0 || 1), 0, 1);
    top[x] = Math.round(y0 + (y1 - y0) * t + (hash(x >> 2, seed) - 0.5) * 3);
    for (let y = top[x]; y < s.h; y++) {
      const dep = y - top[x], v = hash((x + Math.round(y * 0.7)) >> 2, (y - Math.round(x * 0.3)) >> 3, seed);
      let c = y1 < y0 ? pal[3] : pal[2]; if (v > 0.72) c = pal[1]; else if (v < 0.16) c = pal[3];
      if (dep > (opt.dark || 22) + dither(x, y) * 14) c = pal[1]; if (dep < 2) c = pal[3]; if (dep === 0) c = pal[0];
      if (opt.snow && dep < opt.snow * (0.6 + hash(x >> 1, 3, seed)) && dep > 0) c = y1 < y0 ? '#ffffff' : '#c8d8f0';
      if (opt.mist && dep > opt.mist[0] && dither(x, y) + 0.5 < (dep - opt.mist[0]) / opt.mist[1]) c = opt.mist[2];
      s.set(x, y, c);
    }
  }
  return top;
};
const pine = (s, x, y, h, [d, m, l]) => { for (let j = 0; j < h; j++) { const r = Math.floor((j % 4) / 2 + j / 3.2); for (let i = -r; i <= r; i++) s.set(x + i, y - h + j, i < -r / 3 ? l : i > r / 3 ? d : m); } s.set(x, y, d); s.set(x, y + 1, d); };
const bush = (s, x, y, r, [d, m, l]) => ell(s, x, y, r * 1.2, r, (i, j) => (hash(i, j, 7) > 0.74 || (i - x) + (j - y) < -r * 0.6 ? l : (i - x) + (j - y) > r * 0.5 ? d : m));
const grass = (s, x0, x1, y, n, seed, cs) => { for (let i = 0; i < n; i++) { const x = x0 + hash(i, 1, seed) * (x1 - x0), yy = y + hash(i, 2, seed) * 10, h = 2 + hash(i, 3, seed) * 4, k = hash(i, 4, seed) * 3 - 1.5; line(s, x, yy, x + k, yy - h, cs[i % cs.length]); } };
const brick = pal => (x, y) => { const r = Math.floor(y / 4), lx = x + (r & 1) * 4; if ((y & 3) === 0 || (lx & 7) === 0) return pal[0]; const n = hash(Math.floor(lx / 8), r, 5) + dither(x, y) * 0.2; return n > 0.68 ? pal[3] : n < 0.26 ? pal[1] : pal[2]; };

/* ---------- Bảng màu ---------- */
const SKIN = ['#c47a58', '#e8a47c', '#fccca0', '#ffe2c0'], GOLD = ['#7a4410', '#b87818', '#e8ac2c', '#ffd85c', '#fff4b0'], STEEL = ['#39405c', '#5c6888', '#8c9cb8', '#c0d0e4', '#f4fbff'];
const RED = ['#5c0c1c', '#94182a', '#cc2f35', '#f0584a'], BLUE = ['#122860', '#1f4a9c', '#3478d0', '#6cb0f4'], WOOD = ['#3a1e14', '#5e3420', '#8a5230', '#b47844'], LEAF = ['#123c28', '#1f6238', '#3c9048', '#7cc45c'];
const TYPE = {
  strike: { edge: '#e05838', plate: ['#a8302c', '#7c1c24', '#4c0e1a'], gam: '#c04438' }, destroy: { edge: '#e08030', plate: ['#a04a1c', '#743012', '#46190a'], gam: '#c06428' },
  shield: { edge: '#4c8ce0', plate: ['#2c5cac', '#1c3c80', '#0e2150'], gam: '#3c74c8' }, block: { edge: '#4cc8dc', plate: ['#1c7890', '#125068', '#082c40'], gam: '#2c94a8' },
  move: { edge: '#48c08c', plate: ['#1f7c58', '#12563f', '#083226'], gam: '#30986c' }, double: { edge: '#e070b0', plate: ['#94387c', '#6a2460', '#3c1240'], gam: '#b04c94' },
  trap: { edge: '#8cb040', plate: ['#4c6c24', '#344c18', '#1c2c0c'], gam: '#648830' }, second: { edge: '#f0a83c', plate: ['#5c3c9c', '#40287c', '#24144c'], gam: '#7450b8' }
};

/* ---------- Chữ pixel tiếng Việt ---------- */
const GLYPH = { M: ['10001', '11011', '10101', '10001', '10001'], A: ['0110', '1001', '1111', '1001', '1001'], B: ['1110', '1001', '1110', '1001', '1110'], C: ['0111', '1000', '1000', '1000', '0111'], D: ['1110', '1001', '1001', '1001', '1110'], 'Đ': ['01110', '01001', '11101', '01001', '01110'], E: ['1111', '1000', '1110', '1000', '1111'], G: ['0111', '1000', '1011', '1001', '0111'], H: ['1001', '1001', '1111', '1001', '1001'], I: ['1', '1', '1', '1', '1'], K: ['1001', '1010', '1100', '1010', '1001'], L: ['1000', '1000', '1000', '1000', '1111'], N: ['1001', '1101', '1011', '1001', '1001'], O: ['0110', '1001', '1001', '1001', '0110'], P: ['1110', '1001', '1110', '1000', '1000'], T: ['11111', '00100', '00100', '00100', '00100'], U: ['1001', '1001', '1001', '1001', '0110'], Y: ['10001', '01010', '00100', '00100', '00100'], ' ': ['00', '00', '00', '00', '00'] };
const MARK = { '^': [[1, -3], [2, -3], [0, -2], [3, -2]], '/': [[2, -2], [3, -3]], '?': [[1, -4], [2, -4], [2, -3], [1, -2]], '.': [[1, 6], [2, 6]], '\\': [[1, -3], [2, -2]], '~': [[0, -2], [1, -3], [2, -2], [3, -3]], v: [[0, -3], [1, -2], [2, -2], [3, -3]], h: [[4, -1], [4, 0]] };
const DAU = { '\u0302': '^', '\u0306': 'v', '\u031b': 'h', '\u0301': '/', '\u0300': '\\', '\u0309': '?', '\u0303': '~', '\u0323': '.' };
function text(s, str, cy, k, pal, dark) {
  const L = []; for (const c of str.toUpperCase().normalize('NFD')) { if (DAU[c]) L[L.length - 1][1] += DAU[c]; else L.push([c, '']); }
  const w = L.reduce((n, [c]) => n + GLYPH[c][0].length + 1, -1) * k; let x = Math.round((s.w - w) / 2); const dots = [];
  for (const [ch, dau] of L) {
    const g = GLYPH[ch], mu = /[\^v]/.test(dau), lech = g[0].length === 1 ? -2 : g[0].length === 5 && ch !== 'Đ' ? 0 : 0;
    g.forEach((r, j) => [...r].forEach((v, i) => { if (v === '1') dots.push([x + i * k, cy + j * k, j]); }));
    for (const m of dau) for (const [i, j] of MARK[m]) dots.push([x + (i + lech) * k, cy + (j - (mu && /[\/\\?~]/.test(m) ? 2 : 0)) * k, -1]);
    x += (g[0].length + 1) * k;
  }
  dots.forEach(([a, b]) => { for (let j = -1; j <= k + 1; j++) for (let i = -1; i <= k + 1; i++) s.set(a + i, b + j, dark); });
  dots.forEach(([a, b, j]) => rect(s, a, b, k, k, j < 0 ? pal[0] : j < 2 ? pal[0] : j < 4 ? pal[1] : pal[2]));
}

/* ---------- Khung lá bài và bệ tên ---------- */
const W = 128, H = 192, plateTop = x => 141 + Math.round(((x - 63.5) / 58) ** 2 * 10);
function frame(s, k, names) {
  for (let x = 0; x < W; x++) {
    const t = plateTop(x);
    for (let y = t; y < H; y++) { const v = (y - t) / (H - t) + dither(x, y) * 0.18; s.set(x, y, (x + y) % 12 === 0 && y % 2 === 0 && y > t + 6 ? k.gam : v < 0.3 ? k.plate[0] : v < 0.66 ? k.plate[1] : k.plate[2]); }
    for (const [d, c] of [[-3, '#1a0c10'], [-2, '#fff0a8'], [-1, '#ffd447'], [0, '#c8901c'], [1, '#1a0c10'], [4, '#c8901c']]) s.set(x, t + d, c);
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const m = Math.min(x, y, W - 1 - x, H - 1 - y); if (m < 2) s.set(x, y, k.edge); else if (m < 4) s.set(x, y, '#1a0c10'); else if (m === 4) s.set(x, y, '#ffe27a'); else if (m === 5) s.set(x, y, '#b8861c'); }
  for (const [gx, gy, dx, dy] of [[6, 6, 1, 1], [W - 7, 6, -1, 1], [6, H - 7, 1, -1], [W - 7, H - 7, -1, -1]]) for (const [a, b] of [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [6, 0], [8, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 6], [0, 8], [1, 1], [2, 2], [3, 3], [4, 3], [5, 2], [3, 4], [2, 5]]) s.set(gx + a * dx, gy + b * dy, '#ffe27a');
  for (const d of [-1, 1]) for (const [a, b] of [[2, 6], [3, 7], [4, 8], [5, 8], [6, 7], [6, 6], [8, 6], [9, 7], [10, 7], [11, 6]]) s.set(63.5 + d * (a - 0.5), b, '#ffe27a');
  ell(s, 63.5, 7, 2, 2, k.edge); s.set(63, 6, '#ffffff');
  const pal = ['#fffbe0', '#ffe27a', '#f0b030'];
  if (names.length === 1) text(s, names[0], names[0].length < 5 ? 163 : 165, names[0].length < 5 ? 3 : 2, pal, '#1a0810'); else { text(s, names[0], 154, 2, pal, '#1a0810'); text(s, names[1], 171, 2, pal, '#1a0810'); }
}

/* ---------- Nhân vật chibi ---------- */
const INK = '#2a1420';
function eyes(s, cx, cy, c, kind) {
  for (const d of [-1, 1]) {
    const x = Math.round(cx + d * 8);
    if (kind === 'happy') { for (let i = -4; i <= 4; i++) s.set(x + i, cy - Math.round(3 - i * i / 5), INK), s.set(x + i, cy + 1 - Math.round(3 - i * i / 5), INK); }
    else {
      ell(s, x, cy, 3.6, 5, INK); ell(s, x, cy + 1, 2.4, 3.6, c[0]); ell(s, x, cy + 2.4, 1.8, 2, c[1]);
      rect(s, x - 2, cy - 3, 2, 3, '#ffffff'); s.set(x + 1, cy + 3, '#ffffff');
      if (kind === 'angry') { line(s, x - d * 5, cy - 5, x + d * 5, cy - 9, INK); line(s, x - d * 5, cy - 4, x + d * 5, cy - 8, INK); } else line(s, x - 3, cy - 9, x + 3, cy - 9 + d, '#6a3424');
    }
    for (let j = 0; j < 3; j++) for (let i = -3; i <= 3; i++) if ((i + j) % 2 === 0) s.set(cx + d * 14 + i, cy + 6 + j, '#f08878');
  }
}
function face(s, cx, cy, o) {
  sprite(s, '#4a2018', t => { ell(t, cx - 18, cy + 3, 4, 5, SKIN[1]); ell(t, cx + 18, cy + 3, 4, 5, SKIN[1]); ell(t, cx, cy, 19, 17.5, lit(cx, cy, 24, 22, SKIN)); });
  eyes(s, cx, cy + 3, o.eye || ['#8a4a20', '#e0a050'], o.kind);
  const m = o.mouth || 'smile', my = cy + 11;
  if (m === 'open') { ell(s, cx, my, 3.6, 3, '#5c1420'); rect(s, cx - 2, my - 2, 5, 1, '#ffffff'); ell(s, cx, my + 2, 2, 1, '#f07070'); }
  else if (m === 'grit') { rect(s, cx - 4, my - 1, 9, 4, '#5c1420'); rect(s, cx - 3, my, 7, 2, '#ffffff'); s.set(cx, my, '#c8a0a0'); s.set(cx, my + 1, '#c8a0a0'); }
  else { line(s, cx - 3, my - 1, cx - 1, my + 1, '#7a2c28'); line(s, cx - 1, my + 1, cx + 1, my + 1, '#7a2c28'); line(s, cx + 1, my + 1, cx + 3, my - 1, '#7a2c28'); }
}
const limb = (s, edge, a, b, d, w, pal) => sprite(s, edge, t => stroke(t, a, b, d, w, pal));
const hand = (s, x, y, r, pal) => sprite(s, '#4a2018', t => ell(t, x, y, r || 5, r || 5, lit(x, y, (r || 5) * 1.2, (r || 5) * 1.2, pal || SKIN)));
function sword(s, x0, y0, x1, y1, w) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), u = dx / L, v = dy / L, P = (a, b) => [x0 + u * a - v * b, y0 + v * a + u * b];
  sprite(s, '#141c3c', t => { poly(t, [P(12, w), P(L - 8, w), P(L, 0), P(L - 8, -w), P(12, -w)], (x, y) => { const b = -(x - x0) * v + (y - y0) * u; return b < -w * 0.3 ? '#ffffff' : b < w * 0.25 ? '#c8dcf4' : '#7c94c0'; }); });
  sprite(s, '#3a1808', t => { stroke(t, P(0, 0), P(4, 0), P(9, 0), 1.7, WOOD); stroke(t, P(11, -w - 4), P(11, 0), P(11, w + 4), 1.6, GOLD); const e = P(-2, 0); ell(t, e[0], e[1], 2.6, 2.6, '#ff5c4c'); });
}
function flag(s, x, y, h, w, pal, dir) {
  sprite(s, '#2c1410', t => { rect(t, x - 1, y - h, 2, h, (i) => (i === x - 1 ? '#d8a860' : '#7a4a28')); ell(t, x - 0.5, y - h - 2, 2, 2, '#ffd85c'); });
  sprite(s, '#2c1410', t => { for (let i = 0; i < w; i++) { const o = Math.round(Math.sin(i / w * 5) * 2); for (let j = 0; j < w * 0.62 - (i > w - 5 ? Math.abs(j - w * 0.31) < (i - w + 5) ? 99 : 0 : 0); j++) t.set(x + (dir || 1) * (i + 1), y - h + 2 + j + o, ramp(pal, 0.75 - j / (w * 0.62) * 0.5 + Math.sin(i / w * 5) * 0.2, x + i, j)); } });
}

/* ---------- 8 bức tranh ---------- */
const DRAW = {
  strike(s) {
    sky(s, ['#2c0c30', '#5a1438', '#982438', '#d84c34', '#f88838', '#ffc058'], 118);
    rays(s, 70, 72, 14, 26, 100, '#ffb850', 0.55); halo(s, 70, 72, 24, 44, '#ffc860'); orb(s, 70, 72, 27, ['#ffd070', '#ffe898', '#fffbd8']);
    streak(s, 4, 30, 40, '#a83440'); streak(s, 84, 22, 40, '#a83440'); streak(s, 90, 48, 34, '#f07440'); streak(s, 2, 54, 30, '#e8603c');
    ridge(s, [[0, 104], [22, 88], [40, 102], [66, 96], [92, 106], [112, 86], [128, 98]], ['#5a1430', '#6c1c38', '#842844', '#a83c4c'], 3);
    /* tháp địch bốc khói phía xa */
    sprite(s, '#2c0c20', t => { rect(t, 97, 74, 16, 34, brick(['#4a2438', '#5c3048', '#74405a', '#90546c'])); for (let i = 95; i < 115; i += 5) rect(t, i, 69, 3, 6, '#90546c'); rect(t, 102, 82, 5, 8, '#ffb040'); }); flag(s, 105, 70, 18, 13, BLUE);
    for (let i = 0; i < 26; i++) { const y = 66 - i * 1.7; ell(s, 92 - i * 0.5 + Math.sin(i / 3) * 3, y, 2 + i * 0.16, 2 + i * 0.14, (x, yy) => (dither(x, yy) > i / 40 - 0.3 ? '#5a2844' : null)); }
    ridge(s, [[0, 116], [34, 121], [70, 117], [100, 122], [128, 114]], ['#ffb050', '#4a1c1c', '#6c2c20', '#984428'], 9, { dark: 9 }); grass(s, 6, 122, 126, 40, 4, ['#c86030', '#702818', '#f08838']);
    /* áo choàng bay */
    sprite(s, '#380814', t => { poly(t, [[56, 78], [82, 80], [104, 74], [122, 84], [112, 90], [120, 104], [104, 106], [106, 120], [88, 114], [70, 122], [58, 108]], (x, y) => ramp(RED, 0.75 - (y - 74) / 60 + Math.sin(x / 5 + y / 14) * 0.25, x, y)); });
    /* chân xông tới */
    limb(s, INK, [66, 104], [82, 112], [94, 124], t => 6 - t, ['#3c2030', '#5c3444', '#7c4c58']); sprite(s, INK, t => ell(t, 96, 126, 8, 4.5, lit(96, 126, 9, 6, WOOD)));
    limb(s, INK, [54, 104], [38, 108], [36, 122], t => 7 - t, ['#3c2030', '#5c3444', '#7c4c58']); sprite(s, INK, t => ell(t, 32, 125, 9, 5, lit(32, 125, 10, 7, WOOD)));
    /* giáp thân */
    sprite(s, INK, t => poly(t, [[44, 80], [76, 78], [80, 96], [76, 108], [46, 110], [42, 94]], (x, y) => ramp(['#7c1c24', '#ac2c2c', '#dc4c38', '#ff8050'], 0.95 - (x - 42) / 46 - (y - 78) / 70, x, y)));
    for (let y = 84; y < 100; y += 5) for (let x = 47 + (y % 2) * 3; x < 76; x += 7) { line(s, x, y, x + 3, y + 3, '#ffd85c'); line(s, x + 3, y + 3, x + 6, y, '#b87818'); }
    sprite(s, '#3a1808', t => rect(t, 43, 101, 36, 5, vert(100, 106, ['#fff4b0', '#ffd85c', '#b87818']))); sprite(s, '#3a1808', t => ell(t, 60, 103, 5, 5, lit(60, 103, 6, 6, GOLD))); s.set(59, 102, '#ff5c4c'); s.set(60, 102, '#ff5c4c'); s.set(60, 103, '#c02030');
    /* tay trái thủ */
    limb(s, INK, [46, 84], [32, 90], [28, 98], t => 6.5 - t * 1.5, ['#7c1c24', '#ac2c2c', '#dc4c38', '#ff8050']); hand(s, 27, 100, 5.4);
    /* đầu, mũ trụ */
    sprite(s, '#1c0810', t => { poly(t, [[62, 24], [74, 10], [96, 8], [116, 18], [102, 18], [108, 28], [90, 24], [76, 32]], (x, y) => ramp(RED, 0.9 - (y - 8) / 26 - (x - 60) / 160 + (hash(x, y >> 2, 2) - 0.5) * 0.3, x, y)); });
    face(s, 58, 60, { kind: 'angry', mouth: 'grit', eye: ['#a83018', '#ffb040'] });
    sprite(s, '#2c1408', t => { poly(t, [[36, 56], [36, 42], [44, 32], [58, 27], [72, 32], [80, 42], [81, 56], [74, 50], [66, 47], [58, 52], [50, 47], [42, 50]], (x, y) => ramp(GOLD, 0.95 - Math.abs(x - 52) / 40 - (y - 27) / 60, x, y)); poly(t, [[36, 54], [32, 72], [42, 74], [42, 54]], lit(38, 60, 10, 20, GOLD)); poly(t, [[80, 54], [84, 72], [74, 74], [75, 54]], lit(80, 60, 10, 20, GOLD)); });
    for (const d of [-1, 1]) sprite(s, '#2c1408', t => stroke(t, [58 + d * 14, 38], [58 + d * 26, 32], [58 + d * 26, 18], q => 3.6 * (1 - q) + 0.6, GOLD));
    sprite(s, '#2c1408', t => ell(t, 58, 38, 4, 5, lit(58, 38, 5, 6, ['#94182a', '#f0584a', '#ffb0a0'])));
    /* kiếm chém, vệt sáng */
    for (let a = -1.9; a < -0.15; a += 0.004) { const k = (a + 1.9) / 1.75; for (let r = 62 - 15 * k * Math.sin(k * 3.1); r < 63; r += 0.8) { const x = 52 + Math.cos(a) * r, y = 92 + Math.sin(a) * r; if (dither(Math.round(x), Math.round(y)) + 0.5 < 0.25 + k) s.set(x, y, r > 60 ? '#ffffff' : k > 0.6 ? '#fff0b0' : '#ffb868'); } }
    limb(s, INK, [74, 84], [90, 88], [96, 80], t => 6.5 - t * 1.5, ['#7c1c24', '#ac2c2c', '#dc4c38', '#ff8050']); sword(s, 93, 83, 119, 38, 3.4); hand(s, 96, 79, 5.6);
    for (let i = 0; i < 30; i++) s.set(8 + hash(i, 1, 5) * 112, 14 + hash(i, 2, 5) * 116, i % 2 ? '#ffe070' : '#ff8838'); star(s, 119, 38, 4, '#fff4b0'); star(s, 20, 78, 2, '#ffe070'); star(s, 30, 22, 2, '#ffe070');
  },

  shield(s) {
    sky(s, ['#081038', '#10205c', '#1f3c88', '#3468b0', '#70a8d8', '#b8dcf0'], 126); stars(s, 60, 70, 2, '#a8c8ff');
    orb(s, 102, 28, 11, ['#c8dcf8', '#e8f4ff', '#ffffff']); halo(s, 102, 28, 12, 19, '#6c9cd8'); orb(s, 102, 28, 10, ['#c8dcf8', '#e8f4ff', '#ffffff']);
    /* tường thành phía sau */
    sprite(s, '#0c1638', t => { rect(t, 0, 66, 128, 70, brick(['#1f3060', '#2a4078', '#365090', '#4868a8'])); for (let i = -2; i < 128; i += 14) rect(t, i, 58, 8, 9, brick(['#2a4078', '#365090', '#4868a8', '#6c8cc8'])); });
    for (const x of [10, 104]) sprite(s, '#0c1638', t => { rect(t, x, 46, 16, 90, brick(['#26386c', '#304888', '#4060a0', '#5c80c0'])); for (let i = 0; i < 18; i += 7) rect(t, x - 1 + i, 40, 4, 7, '#5c80c0'); ell(t, x + 8, 62, 3, 4, '#ffd060'); rect(t, x + 5, 62, 7, 7, '#ffc040'); });
    halo(s, 18, 64, 5, 13, '#8c7c70'); halo(s, 112, 64, 5, 13, '#8c7c70'); for (const x of [15, 109]) { ell(s, x + 3, 62, 3, 4, '#ffe898'); rect(s, x, 62, 7, 7, '#ffc848'); rect(s, x + 3, 58, 1, 11, '#7a5420'); }
    ridge(s, [[0, 126], [40, 122], [90, 122], [128, 126]], ['#90b8e0', '#24406c', '#34588c', '#4c78a8'], 6, { dark: 8 });
    /* vòm phép bảo vệ */
    for (let y = 14; y < 134; y++) for (let x = 6; x < 122; x++) { const d = Math.hypot((x - 64) / 55, (y - 82) / 62); if (d > 0.93 && d < 1) s.set(x, y, d > 0.965 ? '#d0fbff' : '#5cd0f0'); else if (d <= 0.93 && dither(x, y) + 0.5 < (d - 0.5) * 0.9) s.set(x, y, '#4cb8e8'); }
    for (let k = 0; k < 40; k++) { const a = 3.5 + k * 0.022; s.set(64 + Math.cos(a) * 47, 82 + Math.sin(a) * 53, '#ffffff'); s.set(64 + Math.cos(a) * 46, 82 + Math.sin(a) * 52, '#ffffff'); }
    /* chân + thân hiệp sĩ */
    for (const d of [-1, 1]) { limb(s, INK, [64 + d * 9, 108], [64 + d * 11, 118], [64 + d * 12, 126], 6, STEEL); sprite(s, INK, t => ell(t, 64 + d * 14, 129, 9, 4.6, lit(64 + d * 14, 129, 10, 6, STEEL))); }
    sprite(s, INK, t => poly(t, [[44, 76], [84, 76], [88, 112], [40, 112]], (x, y) => ramp(BLUE, 0.9 - (x - 40) / 60, x, y)));
    for (const d of [-1, 1]) { sprite(s, INK, t => ell(t, 64 + d * 24, 80, 10, 9, lit(64 + d * 24, 80, 12, 11, STEEL))); limb(s, INK, [64 + d * 26, 86], [64 + d * 36, 94], [64 + d * 31, 104], 5, STEEL); }
    face(s, 64, 54, { kind: 'angry', eye: ['#1c5ca8', '#7cd0ff'], mouth: 'smile' });
    sprite(s, '#141c38', t => { poly(t, [[41, 62], [41, 42], [48, 30], [64, 24], [80, 30], [87, 42], [87, 62], [80, 66], [80, 47], [64, 43], [48, 47], [48, 66]], (x, y) => ramp(STEEL, 1 - Math.abs(x - 56) / 40 - (y - 24) / 80, x, y)); });
    sprite(s, '#3a1808', t => { stroke(t, [44, 45], [64, 36], [84, 45], 2, GOLD); poly(t, [[60, 28], [68, 28], [66, 44], [62, 44]], lit(64, 34, 6, 12, GOLD)); });
    sprite(s, '#0c1638', t => { poly(t, [[62, 26], [58, 14], [66, 9], [78, 10], [88, 18], [80, 18], [84, 26], [72, 22], [67, 28]], (x, y) => ramp(BLUE, 1 - (y - 9) / 24, x, y)); });
    /* khiên lớn */
    const sh = (g) => { const p = []; for (let i = 0; i <= 20; i++) { const t = i / 20; p.push([64 + g * 1 * Math.sin(Math.PI * (0.5 + t * 0.5)) * 1, 0]); } return p; };
    const S = k => [[64 - 27 * k, 98 - 20 * k], [64 - 12 * k, 98 - 17 * k], [64, 98 - 23 * k], [64 + 12 * k, 98 - 17 * k], [64 + 27 * k, 98 - 20 * k], [64 + 27 * k, 98 + 4 * k], [64 + 19 * k, 98 + 22 * k], [64, 98 + 36 * k], [64 - 19 * k, 98 + 22 * k], [64 - 27 * k, 98 + 4 * k]];
    sprite(s, '#241004', t => poly(t, S(1), (x, y) => ramp(GOLD, 1 - (x - 37) / 80 - (y - 78) / 90, x, y)));
    sprite(s, '#5c3408', t => poly(t, S(0.8), (x, y) => ramp(x < 64 ? ['#1f4a9c', '#3478d0', '#5c9cec', '#90c8ff'] : ['#122860', '#1f4a9c', '#3478d0', '#4c8ce0'], 0.95 - (y - 80) / 56, x, y)));
    sprite(s, '#5c3408', t => { const p = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, r = i % 2 ? 6.5 : 14; p.push([64 + Math.cos(a) * r, 99 + Math.sin(a) * r]); } poly(t, p, (x, y) => ramp(GOLD, 1 - (x + y - 146) / 40, x, y)); }); ell(s, 64, 99, 4, 4, '#fff8d0'); ell(s, 64, 99, 2.4, 2.4, '#ff7050');
    for (const [x, y] of [[41, 82], [87, 82], [41, 100], [87, 100], [64, 79], [64, 130]]) { ell(s, x, y, 1.6, 1.6, '#fff4b0'); s.set(x + 1, y + 1, '#7a4410'); }
    line(s, 45, 84, 45, 100, '#d0ecff'); line(s, 46, 84, 46, 94, '#d0ecff');
    /* tên bắn bật ra */
    for (const [x, y, a] of [[14, 42, 0.7], [116, 60, 2.5], [10, 92, 0.1], [110, 100, 3.4]]) { const u = Math.cos(a), v = Math.sin(a); sprite(s, '#1c1008', t => { line(t, x - u * 9, y - v * 9, x + u * 5, y + v * 5, '#d8a860'); line(t, x - u * 9 + v, y - v * 9 - u, x + u * 5 + v, y + v * 5 - u, '#8a5230'); }); ell(s, x + u * 6, y + v * 6, 1.6, 1.6, '#e8f4ff'); line(s, x - u * 9, y - v * 9, x - u * 12 - v * 3, y - v * 12 + u * 3, '#ff6c50'); line(s, x - u * 9, y - v * 9, x - u * 12 + v * 3, y - v * 12 - u * 3, '#ff6c50'); star(s, x + u * 8, y + v * 8, 3, '#d0fbff'); }
    star(s, 45, 80, 4, '#ffffff');
  },

  move(s) {
    sky(s, ['#0c5878', '#1c84a0', '#44b0b8', '#88d8c8', '#d0f4d8', '#f8fce8'], 134); rays(s, 26, 26, 12, 14, 70, '#a0e8d8', 0.6);
    halo(s, 26, 26, 13, 24, '#d8f8c8'); orb(s, 26, 26, 13, ['#ffe070', '#fff098', '#fffde0']);
    cloud(s, 70, 26, 46, 3, ['#8cc8d0', '#d8f4f0', '#ffffff']); cloud(s, 4, 62, 34, 8, ['#8cc8d0', '#d8f4f0', '#ffffff']); cloud(s, 92, 76, 34, 5, ['#8cc8d0', '#d8f4f0', '#ffffff']);
    ridge(s, [[0, 118], [18, 100], [34, 114], [60, 104], [86, 118], [108, 98], [128, 112]], ['#4c9c9c', '#5cacA4'.toLowerCase(), '#74c0b0', '#98d8c0'], 4, { mist: [6, 34, '#d0f4d8'] });
    /* đảo bay */
    const isle = (x, y, w, glow) => {
      sprite(s, '#1c2c38', t => { poly(t, [[x - w, y], [x + w, y], [x + w * 0.7, y + 9], [x + w * 0.35, y + 15], [x + 2, y + 25], [x - w * 0.4, y + 14], [x - w * 0.75, y + 8]], (i, j) => ramp(['#4a3444', '#6c4c50', '#94705c', '#b89470'], 0.9 - (j - y) / 26 - (i - x + w) / (w * 5) + (hash(i >> 1, j >> 1, 3) - 0.5) * 0.4, i, j)); });
      sprite(s, '#14382c', t => { ell(t, x, y, w + 1, 5.5, (i, j) => ramp(glow ? ['#e8a828', '#ffd85c', '#fff4a0'] : LEAF, 0.8 - (j - y) / 14 + (hash(i, j, 4) - 0.5) * 0.4, i, j)); });
      for (let i = -w + 2; i < w; i += 3) { const l = 2 + hash(i, x) * 5; line(s, x + i, y + 4, x + i, y + 4 + l, glow ? '#ffd85c' : '#3c9048'); }
    };
    isle(28, 118, 21); isle(100, 106, 22, true);
    /* dấu chân cũ (ô trống lại) */
    for (let a = 0; a < 6.28; a += 0.24) if (Math.floor(a / 0.24) % 2) { s.set(28 + Math.cos(a) * 13, 117 + Math.sin(a) * 3.4, '#e8fff0'); s.set(29 + Math.cos(a) * 13, 117 + Math.sin(a) * 3.4, '#e8fff0'); }
    for (let j = 0; j < 44; j++) for (let i = -12; i <= 12; i++) if (dither(100 + i, j) + 0.5 > 0.45 + j / 80 + Math.abs(i) / 60) s.set(100 + i, 104 - j, '#fff0a0');
    halo(s, 100, 106, 8, 24, '#fff8c0');
    /* đường bay chấm */
    for (let i = 0; i < 15; i++) { const t = i / 14, x = 28 + 58 * t, y = 108 - Math.sin(t * Math.PI * 0.82) * 34; ell(s, x, y, 1.7 + t * 0.8, 1.7 + t * 0.8, '#ffffff'); }
    /* khăn choàng bay */
    sprite(s, '#0c3828', t => { poly(t, [[52, 72], [34, 66], [20, 72], [6, 66], [14, 80], [4, 86], [22, 88], [38, 82], [54, 82]], (x, y) => ramp(['#127050', '#1f9c68', '#44c888', '#98f0b8'], 0.65 + Math.sin(x / 5) * 0.3 - (y - 74) / 50, x, y)); });
    /* chân nhảy, giày có cánh */
    const PT = ['#5c3c2c', '#8c6040', '#b88858'];
    limb(s, INK, [58, 98], [46, 104], [40, 96], t => 6.4 - t * 1.4, PT); limb(s, INK, [72, 98], [88, 98], [92, 108], t => 6.4 - t * 1.4, PT);
    const boot = (x, y, f) => { sprite(s, '#3a1408', t => { ell(t, x, y, 7, 4.6, lit(x, y, 8, 6, ['#94401c', '#d8702c', '#ffa850', '#ffd890'])); ell(t, x - f * 3, y - 4, 4, 4, lit(x - f * 3, y - 4, 5, 5, ['#94401c', '#d8702c', '#ffa850', '#ffd890'])); }); sprite(s, '#2c5c70', t => { poly(t, [[x - f * 4, y - 4], [x - f * 18, y - 16], [x - f * 15, y - 9], [x - f * 19, y - 8], [x - f * 14, y - 4], [x - f * 16, y - 1], [x - f * 6, y]], (i, j) => ramp(['#a8d8e8', '#e0f8ff', '#ffffff'], 0.9 - (j - y + 16) / 26, i, j)); }); };
    boot(37, 93, 1); boot(94, 112, 1);
    /* thân áo */
    sprite(s, INK, t => poly(t, [[50, 74], [78, 74], [82, 92], [84, 102], [48, 102], [50, 90]], (x, y) => ramp(['#0f5c48', '#1f8c64', '#40b880', '#80e0a4'], 1 - (x - 48) / 48 - (y - 74) / 60, x, y))); line(s, 58, 74, 66, 88, '#f8f0d0'); line(s, 59, 74, 67, 88, '#f8f0d0'); line(s, 74, 74, 67, 87, '#f8f0d0');
    sprite(s, '#3a1808', t => rect(t, 49, 91, 34, 4, vert(90, 95, ['#ffe0a0', '#c88840', '#7a4820']))); sprite(s, '#3a1808', t => rect(t, 54, 92, 9, 9, lit(58, 95, 8, 8, WOOD)));
    /* tay dang */
    limb(s, INK, [52, 79], [40, 84], [33, 77], t => 5.6 - t, ['#0f5c48', '#1f8c64', '#40b880', '#80e0a4']); hand(s, 31, 76, 4.8);
    limb(s, INK, [77, 79], [90, 78], [98, 68], t => 5.6 - t, ['#0f5c48', '#1f8c64', '#40b880', '#80e0a4']); hand(s, 100, 66, 4.8);
    face(s, 65, 53, { mouth: 'open', eye: ['#1c7c54', '#80f0a8'] });
    const HR = ['#5c2810', '#94481c', '#cc7430', '#f0a458'];
    sprite(s, '#2c1008', t => { poly(t, [[44, 58], [43, 44], [48, 32], [60, 26], [76, 27], [86, 36], [88, 56], [83, 48], [77, 42], [72, 48], [64, 42], [58, 49], [52, 44], [48, 50]], (x, y) => ramp(HR, 0.95 - (y - 26) / 40 + (hash(x >> 1, 1, 4) - 0.5) * 0.4, x, y)); poly(t, [[46, 34], [34, 32], [26, 38], [34, 40], [28, 47], [44, 44]], (x, y) => ramp(HR, 0.8 - (y - 32) / 26, x, y)); });
    sprite(s, '#0c3828', t => stroke(t, [44, 41], [64, 31], [87, 41], 2.4, ['#127050', '#1f9c68', '#44c888', '#98f0b8'])); sprite(s, '#3a1808', t => ell(t, 64, 35, 4, 4, lit(64, 35, 5, 5, GOLD)));
    sprite(s, '#2c5c70', t => poly(t, [[84, 38], [98, 22], [96, 34], [90, 42]], vert(22, 42, ['#ffffff', '#e0f8ff', '#a8d8e8'])));
    /* mũi tên chỉ ô đích */
    sprite(s, '#7a4410', t => poly(t, [[96, 78], [104, 78], [104, 88], [110, 88], [100, 99], [90, 88], [96, 88]], vert(78, 99, ['#fffde0', '#ffe27a', '#f0a830'])));
    for (const [x, y] of [[12, 104], [112, 46], [52, 18], [118, 92], [84, 124]]) star(s, x, y, 2, '#ffffff'); for (let i = 0; i < 5; i++) line(s, 8 + i * 6, 96 + i * 7, 20 + i * 6, 96 + i * 7, '#e8fff0');
  },

  double(s) {
    sky(s, ['#281050', '#4c1c78', '#8c3490', '#cc5890', '#f89090', '#ffd0a0'], 122); stars(s, 40, 54, 7, '#ffd0f0');
    rays(s, 64, 88, 16, 20, 96, '#ffb8a0', 0.62); halo(s, 64, 88, 22, 44, '#ffd8a8'); orb(s, 64, 88, 25, ['#ffdc88', '#fff0b0', '#fffde8']);
    cloud(s, 2, 40, 40, 4, ['#8c3c88', '#d870a0', '#ffb0b8']); cloud(s, 84, 34, 42, 9, ['#8c3c88', '#d870a0', '#ffb0b8']); streak(s, 34, 22, 56, '#7c3088');
    ridge(s, [[0, 100], [20, 84], [38, 100], [64, 108], [88, 98], [110, 82], [128, 96]], ['#642470', '#7c3080', '#983c88', '#c05c90'], 5, { mist: [8, 30, '#f090a0'] });
    /* hai ô cờ sáng */
    ridge(s, [[0, 120], [64, 117], [128, 120]], ['#ffb0a0', '#5c2458', '#783068', '#9c4478'], 8, { dark: 8 });
    for (const x of [32, 96]) { sprite(s, '#2c0c34', t => { poly(t, [[x - 21, 128], [x - 14, 117], [x + 14, 117], [x + 21, 128]], (i, j) => ramp(['#d04890', '#f880b0', '#ffc0d0'], 1 - (j - 117) / 14, i, j)); rect(t, x - 21, 128, 43, 6, '#7c2060'); }); }
    const HA = ['#1c1038', '#34205c', '#54388c', '#8c64c0'], HB = ['#7c3c10', '#b8681c', '#f0a038', '#ffd880'];
    const kid = (x, d, hair, cl, girl) => {
      if (girl) sprite(s, '#180820', t => { stroke(t, [x + d * 15, 52], [x + d * 32, 58], [x + d * 26, 92], q => 7 - q * 5, hair); });
      for (const k of [-1, 1]) { limb(s, INK, [x + k * 6, 106], [x + k * 7, 114], [x + k * 7, 120], 4.6, ['#3c2850', '#5c4470', '#806498']); sprite(s, INK, t => ell(t, x + k * 8, 123, 6.4, 4, lit(x + k * 8, 123, 7, 5, WOOD))); }
      sprite(s, INK, t => poly(t, [[x - 12, 78], [x + 12, 78], [x + 17, 108], [x - 17, 108]], (i, j) => ramp(cl, 1 - (i - x + 17) / 46 - (j - 78) / 60, i, j)));
      line(s, x - 6, 78, x + 2, 90, '#fff4e0'); line(s, x + 7, 78, x + 2, 89, '#fff4e0'); sprite(s, '#3a1808', t => rect(t, x - 14, 95, 29, 4, vert(94, 99, ['#fff4b0', '#ffd85c', '#b87818'])));
      /* tay ngoài cầm cờ */
      flag(s, x + d * 24, 124, 100, 22, girl ? ['#94205c', '#d83c80', '#ff70a4', '#ffb8d0'] : ['#94205c', '#d83c80', '#ff70a4', '#ffb8d0'], d < 0 ? 1 : -1);
      limb(s, INK, [x + d * 12, 83], [x + d * 20, 90], [x + d * 23, 84], q => 5 - q, cl); hand(s, x + d * 24, 82, 4.4);
      face(s, x, 57, { kind: girl ? 'happy' : 'open', mouth: 'open', eye: ['#7c2c90', '#f090ff'] });
      sprite(s, '#180820', t => poly(t, girl ? [[x - 21, 62], [x - 21, 46], [x - 13, 34], [x, 30], [x + 13, 34], [x + 21, 46], [x + 21, 62], [x + 17, 54], [x + 11, 47], [x + 8, 53], [x + 3, 47], [x - 2, 54], [x - 6, 47], [x - 11, 53], [x - 16, 48]] : [[x - 21, 58], [x - 23, 42], [x - 16, 40], [x - 14, 28], [x - 4, 34], [x + 4, 25], [x + 9, 34], [x + 19, 32], [x + 18, 42], [x + 22, 58], [x + 15, 48], [x + 8, 52], [x, 45], [x - 8, 52], [x - 15, 47]], (i, j) => ramp(hair, 1 - (j - 26) / 38 + (hash(i >> 1, 2, 6) - 0.5) * 0.35, i, j)));
      sprite(s, '#3a0c28', t => stroke(t, [x - 20, 47], [x, 36], [x + 20, 47], 1.8, ['#b02060', '#f04c88', '#ff90b8']));
      if (girl) sprite(s, '#3a0c28', t => { ell(t, x + d * 16, 40, 5, 3.6, '#ff70a4'); ell(t, x + d * 20, 46, 3.6, 5, '#f04c88'); });
    };
    kid(36, -1, HB, ['#14508c', '#2c80c8', '#58b0f0', '#a0dcff']); kid(92, 1, HA, ['#a83c14', '#e0682c', '#ffa04c', '#ffd890'], true);
    /* đập tay ở giữa */
    limb(s, INK, [47, 82], [56, 80], [59, 70], t => 5 - t, ['#14508c', '#2c80c8', '#58b0f0', '#a0dcff']); limb(s, INK, [81, 82], [72, 80], [69, 70], t => 5 - t, ['#a83c14', '#e0682c', '#ffa04c', '#ffd890']);
    rays(s, 64, 66, 10, 5, 20, '#ffffff', 0.5); hand(s, 60, 67, 4.8); hand(s, 68, 67, 4.8); star(s, 64, 52, 5, '#fff4b0');
    for (let i = 0; i < 26; i++) { const x = 8 + hash(i, 1, 12) * 112, y = 10 + hash(i, 2, 12) * 26, c = ['#ffd85c', '#7ce0ff', '#ff90b8', '#b8f080'][i % 4]; rect(s, x, y, 2, 1, c); s.set(x, y + 1, c); }
  },

  trap(s) {
    sky(s, ['#041418', '#082428', '#0f3c38', '#1c5c48', '#348458', '#7cb868'], 122); stars(s, 24, 40, 5, '#b0e8c0');
    halo(s, 92, 30, 14, 34, '#2c7c5c'); orb(s, 92, 30, 14, ['#d8e8a0', '#f0f8c8', '#fffff0']); ell(s, 96, 34, 2.6, 2, '#c8dc90'); ell(s, 87, 26, 1.8, 1.8, '#c8dc90'); ell(s, 94, 24, 1.4, 1.2, '#c8dc90');
    /* rừng nhiều lớp */
    for (let i = 0; i < 16; i++) pine(s, i * 9 + 2, 104 + (i % 3) * 3, 34 + (hash(i, 2, 3) * 18 | 0), ['#0f4438', '#165444', '#206850']);
    for (let i = 0; i < 3; i++) for (let y = 40; y < 128; y++) { const w = 3 + (y - 40) * 0.05, x = 70 - i * 22 - (y - 40) * 0.36; for (let k = 0; k < w; k++) if (dither(Math.round(x + k), y) > -0.05) s.set(x + k, y, '#5ca478'); }
    const trunk = (x, w) => sprite(s, '#04100c', t => { poly(t, [[x - w, 8], [x + w, 8], [x + w * 0.9, 100], [x + w * 1.7, 132], [x - w * 1.7, 132], [x - w * 0.9, 100]], (i, j) => ramp(['#1c1814', '#30281c', '#4c3c28', '#6c5838'], 0.85 - (i - x + w) / (w * 2.4) + (hash(i >> 1, j >> 3, 4) - 0.5) * 0.6, i, j)); ell(t, x, 60, w * 0.35, 6, '#14100c'); });
    trunk(8, 9); trunk(121, 8);
    for (const [x, y, r] of [[2, 16, 15], [22, 10, 12], [40, 6, 9], [108, 8, 9], [124, 18, 13]]) sprite(s, '#04140c', t => bush(t, x, y, r, ['#0c3424', '#165034', '#2c7c44']));
    /* mắt rình trong bụi */
    sprite(s, '#04140c', t => { bush(t, 26, 94, 16, ['#0c3424', '#134830', '#1f6a3c']); bush(t, 104, 96, 16, ['#0c3424', '#134830', '#1f6a3c']); });
    for (const [x, y] of [[20, 90], [99, 93]]) for (const k of [0, 11]) { ell(s, x + k, y, 3.8, 3, '#ffe040'); ell(s, x + k, y, 1.2, 2.8, '#201000'); s.set(x + k - 2, y - 1, '#ffffff'); }
    sprite(s, '#04140c', t => { poly(t, [[14, 84], [15, 76], [21, 82]], '#0c3424'); poly(t, [[29, 82], [35, 76], [36, 84]], '#0c3424'); });
    ridge(s, [[0, 112], [30, 106], [64, 108], [100, 106], [128, 112]], ['#8cc060', '#142c14', '#20441c', '#346428'], 7, { dark: 14 }); grass(s, 4, 124, 112, 60, 3, ['#4c8c34', '#7cb848', '#285c24']);
    /* bẫy kẹp thép */
    const cx = 64, cy = 114;
    ell(s, cx, cy + 10, 46, 8, (x, y) => (dither(x, y) > -0.3 ? '#0c1c0c' : null));
    const jaw = (dy, up) => sprite(s, '#10141c', t => { for (let i = 0; i <= 60; i++) { const a = Math.PI * i / 60, x = cx + Math.cos(a) * 42, y = cy + dy - Math.sin(a) * up; ell(t, x, y, 2.8, 2.8, lit(x, y, 4, 4, STEEL)); } });
    const teeth = (dy, up, h, inn) => { for (let i = 1; i < 12; i++) { const a = Math.PI * i / 12, x = cx + Math.cos(a) * 42, y = cy + dy - Math.sin(a) * up; sprite(s, '#10141c', t => poly(t, [[x - 4, y], [x + 4, y], [x + (cx - x) * 0.12, y - h]], (p, q) => ramp(STEEL, 0.9 - (p - x + 4) / 12, p, q))); } };
    jaw(4, 34); teeth(3, 33, 14);
    sprite(s, '#10141c', t => ell(t, cx, cy + 6, 15, 5.4, lit(cx, cy + 6, 18, 7, ['#5c3418', '#8c5424', '#c48038'])));
    /* mồi: viên ngọc */
    rays(s, cx, cy - 6, 8, 8, 30, '#b8ff90', 0.55); halo(s, cx, cy - 6, 8, 20, '#a0f078');
    sprite(s, '#0c4024', t => { poly(t, [[cx - 9, cy - 8], [cx - 5, cy - 15], [cx + 5, cy - 15], [cx + 9, cy - 8], [cx, cy + 5]], (x, y) => (y < cy - 8 ? (x < cx ? '#e8ffd0' : '#90f0a0') : x < cx - 3 ? '#50d880' : x < cx + 3 ? '#a8ffb0' : '#24a860')); }); line(s, cx - 8, cy - 8, cx + 8, cy - 8, '#ffffff');
    /* hàm trước */
    sprite(s, '#10141c', t => { for (let i = 0; i <= 60; i++) { const a = Math.PI * i / 60, x = cx + Math.cos(a) * 42, y = cy + 4 + Math.sin(a) * 11; ell(t, x, y, 3.2, 3.2, lit(x, y, 4.4, 4.4, STEEL)); } });
    for (let i = 1; i < 11; i++) { const a = Math.PI * i / 11, x = cx + Math.cos(a) * 41, y = cy + 3 + Math.sin(a) * 11; sprite(s, '#10141c', t => poly(t, [[x - 4, y], [x + 4, y], [x, y - 11]], (p, q) => ramp(STEEL, 1 - (p - x + 4) / 11, p, q))); }
    for (const d of [-1, 1]) sprite(s, '#10141c', t => { ell(t, cx + d * 43, cy + 4, 6, 6, lit(cx + d * 43, cy + 4, 7, 7, GOLD)); ell(t, cx + d * 43, cy + 4, 2, 2, '#5c3408'); });
    /* lá phủ và nấm */
    for (let i = 0; i < 22; i++) { const x = 14 + hash(i, 1, 9) * 100, y = 124 + hash(i, 2, 9) * 14, c = ['#c8682c', '#e8a038', '#7ca838', '#a84420'][i % 4]; sprite(s, '#1c1408', t => ell(t, x, y, 3.4, 1.9, c)); line(s, x - 2, y, x + 2, y, '#ffe0a0'); }
    const mush = (x, y, r) => { sprite(s, '#241008', t => { rect(t, x - 1, y - 3, 3, 6, '#f0e0c0'); }); sprite(s, '#3a0c0c', t => ell(t, x, y - 4, r, r * 0.7, lit(x, y - 4, r, r, RED))); s.set(x - 2, y - 5, '#fff0e0'); s.set(x + 2, y - 4, '#fff0e0'); }; mush(16, 122, 5); mush(24, 127, 4); mush(112, 124, 5);
    for (const [x, y] of [[36, 66], [58, 50], [84, 74], [48, 82], [110, 60], [74, 34]]) { halo(s, x, y, 0, 4, '#c8f070'); s.set(x, y, '#ffffff'); }
    star(s, 57, 100, 3, '#ffffff'); star(s, 96, 92, 3, '#ffffff');
  },

  destroy(s) {
    sky(s, ['#1c0814', '#44101c', '#841c1c', '#c84018', '#f07c20', '#ffbc48'], 126);
    /* nổ phía sau */
    rays(s, 64, 78, 11, 20, 110, '#ffd860', 0.35); halo(s, 64, 78, 34, 60, '#ff9830');
    const burst = (r1, r2, n, c, o) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n + o, r = (i % 2 ? r2 : r1) * (0.88 + hash(i, n) * 0.24); p.push([64 + Math.cos(a) * r, 78 + Math.sin(a) * r]); } poly(s, p, c); };
    burst(60, 38, 13, '#f05c1c', 0); burst(52, 34, 13, '#ff9c2c', 0.2); burst(45, 30, 12, '#ffd850', 0.05); burst(38, 27, 12, '#fff6c0', 0.25);
    for (const [x, y, r] of [[14, 100, 12], [30, 112, 10], [112, 102, 13], [98, 114, 10], [10, 46, 9], [118, 50, 8]]) ell(s, x, y, r, r * 0.85, (i, j) => ramp(['#3c1820', '#5c2828', '#844038', '#b86848'], 0.85 - (i - x + j - y + r) / (r * 3), i, j));
    /* nền nứt, dung nham */
    ridge(s, [[0, 116], [30, 121], [64, 124], [98, 121], [128, 116]], ['#ffb040', '#28141c', '#40202a', '#64343a'], 5, { dark: 7 });
    for (const [a, b, c] of [[[64, 124], [44, 126], [26, 134]], [[64, 124], [84, 128], [104, 132]], [[64, 124], [60, 130], [66, 140]], [[40, 127], [36, 132], [44, 138]], [[88, 128], [94, 134], [86, 139]]]) { stroke(s, a, b, c, 1.9, '#ff5c18'); stroke(s, a, b, c, 0.8, '#ffe868'); }
    /* mảnh tháp văng */
    const rock = (x, y, r, k) => { sprite(s, '#1c0c10', t => { const p = []; for (let i = 0; i < 7; i++) { const a = i * 0.9 + k, q = r * (0.75 + hash(i, k * 9 | 0) * 0.45); p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } poly(t, p, (i, j) => ramp(['#4c3840', '#74585c', '#a48478', '#d0b098'], 0.8 - (i - x + j - y) / (r * 2.6), i, j)); }); };
    rock(20, 26, 7, 0.4); rock(104, 22, 8, 1.2); rock(38, 14, 4, 2); rock(116, 74, 5, 0.8); rock(12, 72, 6, 1.7); rock(86, 12, 4, 0.1);
    sprite(s, '#1c0c10', t => { const M = (x, y) => [104 + x * 0.86 - y * 0.5 - 4, 44 + x * 0.5 + y * 0.86]; poly(t, [M(-9, -8), M(-5, -8), M(-5, -4), M(-2, -4), M(-2, -8), M(2, -8), M(2, -4), M(5, -4), M(5, -8), M(9, -8), M(9, 8), M(-9, 6)], (x, y) => brick(['#54404c', '#745868', '#94788c', '#b89cac'])(x, y)); });
    for (const [x, y, u, v] of [[20, 26, -1, -1], [104, 22, 1, -1], [116, 74, 1, 0], [12, 72, -1, 0]]) for (let i = 6; i < 16; i += 2) s.set(x - u * i, y - v * i, '#ffe890');
    /* quả bom */
    const bx = 62, by = 88, br = 31;
    sprite(s, '#0a0610', t => { ell(t, bx, by, br, br, (x, y) => { const v = 0.5 - 0.36 * (x - bx) / br - 0.44 * (y - by) / br; return ramp(['#100c1c', '#1c1830', '#2c2848', '#443c68', '#6c6494'], v, x, y); }); });
    for (let a = 0.2; a < 1.5; a += 0.012) for (let r = br - 4; r < br - 1; r++) if (dither(Math.round(bx + Math.cos(a) * r), Math.round(by + Math.sin(a) * r)) > -0.2) s.set(bx + Math.cos(a) * r, by + Math.sin(a) * r, '#c8501c');
    ell(s, bx - 13, by - 17, 6, 4, '#b8b0e0'); ell(s, bx - 15, by - 18, 3, 2, '#ffffff'); ell(s, bx - 21, by - 9, 2, 3, '#8c84b8');
    sprite(s, '#0a0610', t => poly(t, [[bx + 8, by - 34], [bx + 22, by - 28], [bx + 19, by - 20], [bx + 5, by - 27]], (x, y) => ramp(STEEL, 1 - (x - bx - 5) / 18, x, y)));
    sprite(s, '#2c1008', t => stroke(t, [bx + 15, by - 32], [bx + 20, by - 46], [bx + 34, by - 44], 1.8, (x, y, q) => (Math.floor(q * 14) % 2 ? '#f0d8a0' : '#a87840')));
    halo(s, bx + 36, by - 45, 4, 13, '#ffe060'); rays(s, bx + 36, by - 45, 6, 3, 16, '#ffffff', 0.4); star(s, bx + 36, by - 45, 5, '#fff4a0');
    /* mặt giận */
    for (const d of [-1, 1]) { const x = bx + d * 11; ell(s, x, by + 1, 7, 7.5, '#fff8e0'); ell(s, x - d * 1.5, by + 2, 3.6, 4.4, '#e03818'); ell(s, x - d * 1.5, by + 2, 1.7, 2.6, '#200408'); s.set(x - d * 1.5 - 1, by, '#ffffff'); poly(s, [[x - d * 9, by - 1], [x + d * 10, by - 12], [x + d * 11, by - 7], [x - d * 8, by + 3]], '#0a0610'); poly(s, [[x - d * 8, by - 2], [x + d * 9, by - 11], [x + d * 9, by - 9], [x - d * 8, by + 1]], '#ff7828'); }
    sprite(s, '#0a0610', t => poly(t, [[bx - 12, by + 13], [bx + 12, by + 13], [bx + 9, by + 21], [bx - 9, by + 21]], '#5c0c14')); for (let i = -10; i < 11; i += 5) { poly(s, [[bx + i, by + 13], [bx + i + 4, by + 13], [bx + i + 2, by + 17]], '#fff8e0'); if (Math.abs(i + 2) < 9) poly(s, [[bx + i, by + 21], [bx + i + 4, by + 21], [bx + i + 2, by + 18]], '#f0dcc0'); }
    for (let i = 0; i < 44; i++) { const x = 6 + hash(i, 1, 21) * 116, y = 8 + hash(i, 2, 21) * 120; s.set(x, y, i % 3 ? '#ffe070' : '#ff7020'); if (i % 4 === 0) s.set(x + 1, y, '#ffe070'); }
  },

  second(s) {
    sky(s, ['#0c0830', '#1c1054', '#341c7c', '#5c2c98', '#9c48a0', '#e87c88'], 134); stars(s, 90, 100, 11, '#c0b0ff');
    for (let i = 0; i < 240; i++) { const t = hash(i, 1, 31), x = t * 128, y = 62 - t * 44 + (hash(i, 2, 31) - 0.5) * 24; s.set(x, y, hash(i, 3, 31) > 0.7 ? '#d0a8ff' : '#7c54c8'); }
    /* vòng quay lại */
    halo(s, 64, 62, 34, 56, '#8c48b0'); rays(s, 64, 62, 18, 30, 74, '#ffb868', 0.68);
    for (let a = 0; a < 6.283; a += 0.008) { const g = ((a + 0.5) % 3.1416); if (g < 0.42) continue; for (let r = 46; r < 51; r++) s.set(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, r < 47 || r > 49 ? '#7a4410' : r < 49 ? '#ffe27a' : '#e8ac2c'); }
    for (const k of [0, Math.PI]) { const a = -0.5 + k, x = 64 + Math.cos(a) * 48.5, y = 64 + Math.sin(a) * 48.5, u = Math.sin(a), v = -Math.cos(a); sprite(s, '#5c3408', t => poly(t, [[x + u * 12, y + v * 12], [x - u * 1 + v * 9, y - v * 1 - u * 9], [x - u * 1 - v * 9, y - v * 1 + u * 9]], '#ffe27a')); }
    ridge(s, [[0, 118], [26, 124], [64, 128], [102, 124], [128, 118]], ['#f8a878', '#2c1450', '#44206c', '#6c3488'], 5, { dark: 8 });
    const F = ['#a81c1c', '#e04820', '#ff8c28', '#ffcc48', '#fff4a8'];
    /* đuôi dài cuộn */
    for (const [b, d, w] of [[[40, 124], [16, 112], 4], [[90, 124], [112, 112], 4], [[52, 128], [34, 134], 4.4], [[78, 128], [96, 134], 4.4], [[64, 122], [64, 138], 5]]) sprite(s, '#5c0c18', t => stroke(t, [64, 92], b, d, q => w * (1.15 - q * 0.8), (x, y, q) => ramp(F, 0.3 + q * 0.7, x, y)));
    for (const [x, y] of [[16, 112], [112, 112], [34, 134], [96, 134], [64, 137]]) { sprite(s, '#5c0c18', t => ell(t, x, y, 5, 5, '#ff8c28')); ell(s, x, y, 3.4, 3.4, '#ffe27a'); ell(s, x, y, 2, 2, '#38b0e0'); s.set(x - 1, y - 1, '#ffffff'); }
    /* cánh: từng lớp lông */
    for (const d of [-1, 1]) {
      for (let i = 0; i < 9; i++) { const a = 0.5 - i * 0.205, L = 40 + Math.sin((i + 1.2) / 10 * Math.PI) * 15, tx = 64 + d * Math.cos(a) * L, ty = 78 + Math.sin(a) * L; sprite(s, '#6c1018', t => stroke(t, [64 + d * 8, 80], [64 + d * (10 + Math.cos(a) * L * 0.4), 66 + Math.sin(a) * L * 0.75], [tx, ty], q => 5.6 * Math.sin(0.55 + q * 2.3) + 0.5, (x, y, q) => ramp(F, 0.08 + q * 0.8, x, y))); }
      for (let i = 0; i < 6; i++) { const a = 0.45 - i * 0.29, L = 29, tx = 64 + d * Math.cos(a) * L, ty = 79 + Math.sin(a) * L; sprite(s, '#8c1c18', t => stroke(t, [64 + d * 7, 81], [64 + d * (8 + Math.cos(a) * L * 0.4), 74 + Math.sin(a) * L * 0.6], [tx, ty], q => 4.4 * Math.sin(0.6 + q * 2.2) + 0.4, (x, y, q) => ramp(F, 0.5 + q * 0.5, x, y))); }
    }
    /* thân, đầu */
    sprite(s, '#6c1018', t => { ell(t, 64, 86, 15, 19, lit(64, 86, 18, 23, ['#d83c1c', '#f87028', '#ffa838', '#ffdc68', '#fff8c0'])); });
    for (let y = 80; y < 100; y += 5) for (let x = 55 + (y % 2) * 3; x < 75; x += 6) { line(s, x, y, x + 2, y + 2, '#e05c20'); line(s, x + 2, y + 2, x + 4, y, '#e05c20'); }
    sprite(s, '#6c1018', t => { for (const [x, y, b] of [[52, 24, 54], [64, 16, 64], [76, 24, 74]]) stroke(t, [64, 46], [b, 34], [x, y], q => 2.6 - q * 1.6, (i, j, q) => ramp(F, 0.3 + q * 0.7, i, j)); });
    for (const [x, y] of [[52, 23], [64, 15], [76, 23]]) { sprite(s, '#6c1018', t => ell(t, x, y, 3.4, 3.4, '#ffe27a')); s.set(x, y, '#e04820'); }
    sprite(s, '#6c1018', t => ell(t, 64, 56, 16, 15, lit(64, 56, 19, 18, ['#d83c1c', '#f87028', '#ffa838', '#ffdc68', '#fff8c0'])));
    eyes(s, 64, 55, ['#a83018', '#ffb040'], 'open'); for (const x of [54, 74]) line(s, x - 3, 46, x + 3, 46, '#ffa838');
    sprite(s, '#5c3408', t => poly(t, [[59, 60], [69, 60], [64, 70]], (x, y) => ramp(['#c87818', '#ffc840', '#fff0a0'], 1 - (x - 59) / 12, x, y)));
    sprite(s, '#0c4870', t => { poly(t, [[58, 74], [70, 74], [64, 84]], '#58d8ff'); }); s.set(63, 76, '#ffffff'); s.set(62, 76, '#ffffff');
    /* lửa dưới chân */
    for (let i = 0; i < 9; i++) { const x = 28 + i * 9, h = 8 + hash(i, 3, 3) * 12; poly(s, [[x - 5, 136], [x - 3, 130 - h * 0.4], [x, 134 - h], [x + 4, 128], [x + 5, 136]], '#f05c20'); poly(s, [[x - 3, 137], [x, 137 - h * 0.6], [x + 3, 137]], '#ffd850'); }
    for (let i = 0; i < 40; i++) s.set(10 + hash(i, 1, 41) * 108, 20 + hash(i, 2, 41) * 108, i % 2 ? '#ffd860' : '#ff8838'); for (const [x, y] of [[18, 30], [108, 96], [22, 90], [104, 22]]) star(s, x, y, 3, '#fff4b0');
  },

  block(s) {
    sky(s, ['#041030', '#0a2050', '#143c74', '#1f6490', '#44a0b0', '#a0e0d8'], 122); stars(s, 60, 80, 17, '#b0e8ff');
    /* cực quang */
    for (let x = 0; x < 128; x++) for (let k = 0; k < 2; k++) { const y0 = 26 + k * 16 + Math.sin(x / 13 + k * 2) * 8; for (let j = 0; j < 22; j++) if (dither(x, Math.round(y0 + j)) + 0.5 > 0.35 + j / 26) s.set(x, y0 + j, k ? '#48b8c8' : '#50e0b0'); }
    ridge(s, [[0, 96], [18, 66], [34, 90], [56, 78], [84, 92], [108, 60], [128, 88]], ['#dff4ff', '#28507c', '#386c98', '#5490b8'], 4, { snow: 16, mist: [20, 40, '#90d0d8'] });
    ridge(s, [[0, 122], [60, 118], [128, 122]], ['#ffffff', '#6ca8c8', '#a0d0e4', '#d8f0fc'], 6, { dark: 10 });
    /* cổng đá */
    sprite(s, '#081828', t => { rect(t, 24, 50, 80, 84, brick(['#2c4460', '#3c5878', '#507494', '#6c94b4'])); poly(t, [[20, 52], [28, 34], [48, 22], [64, 18], [80, 22], [100, 34], [108, 52]], brick(['#34506c', '#486888', '#6088a8', '#84acc8'])); });
    sprite(s, '#081828', t => { rect(t, 36, 56, 56, 78, (x, y) => { const p = (x - 36) % 9; return p === 0 ? '#101c30' : ramp(['#1c3450', '#28486c', '#386088'], 0.8 - p / 14 + (hash(x, y >> 3, 3) - 0.5) * 0.4, x, y); }); ell(t, 64, 56, 28, 24, (x, y) => (y < 57 ? ((x - 36) % 9 === 0 ? '#101c30' : ramp(['#1c3450', '#28486c', '#386088'], 0.8 - ((x - 36) % 9) / 14 + (hash(x, y >> 3, 3) - 0.5) * 0.4, x, y)) : null)); }); rect(s, 63, 32, 2, 102, '#0c1424');
    for (const y of [66, 120]) sprite(s, '#081018', t => rect(t, 36, y, 56, 5, vert(y, y + 5, ['#8c9cb8', '#5c6888', '#39405c']))); for (const y of [68, 122]) for (let x = 40; x < 92; x += 8) s.set(x, y, '#f4fbff');
    /* ấn chú sáng */
    halo(s, 64, 92, 24, 46, '#38c8e8');
    /* xích chéo */
    const chain = (x0, y0, x1, y1) => { const n = 15; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n, a = Math.atan2(y1 - y0, x1 - x0); if (i % 2) sprite(s, '#0c1020', t => stroke(t, [x - Math.cos(a) * 4, y - Math.sin(a) * 4], [x, y], [x + Math.cos(a) * 4, y + Math.sin(a) * 4], 1.8, STEEL)); else sprite(s, '#0c1020', t => { for (let k = 0; k < 40; k++) { const q = k * Math.PI / 20, u = Math.cos(q) * 5.6, v = Math.sin(q) * 3.8, px = x + u * Math.cos(a) - v * Math.sin(a), py = y + u * Math.sin(a) + v * Math.cos(a); ell(t, px, py, 1.2, 1.2, ramp(STEEL, 0.6 - v / 9 - u / 20, px | 0, py | 0)); } }); } };
    chain(12, 50, 116, 134); chain(116, 50, 12, 134);
    /* ổ khóa */
    sprite(s, '#0c1020', t => stroke(t, [51, 84], [51, 58], [64, 58], 4, STEEL)); sprite(s, '#0c1020', t => { stroke(t, [51, 86], [50, 60], [64, 60], 3.6, STEEL); stroke(t, [64, 60], [78, 60], [77, 86], 3.6, STEEL); });
    sprite(s, '#0c2838', t => { rect(t, 42, 82, 44, 34, (x, y) => ramp(['#0f6c88', '#1c9cb8', '#44ccdc', '#98f4f4'], 1 - (x - 42) / 70 - (y - 82) / 60, x, y)); rect(t, 44, 116, 40, 3, '#0f6c88'); rect(t, 44, 80, 40, 2, '#c8fcff'); });
    sprite(s, '#0c2838', t => { rect(t, 46, 86, 36, 26, (x, y) => ramp(['#0c4860', '#126480', '#1c88a4'], 0.9 - (y - 86) / 34, x, y)); });
    halo(s, 64, 96, 5, 12, '#d8ffff'); ell(s, 64, 95, 5, 5, '#06202c'); poly(s, [[62, 96], [66, 96], [69, 108], [59, 108]], '#06202c'); ell(s, 63, 94, 1.6, 1.6, '#58f0ff');
    for (const [x, y] of [[49, 89], [79, 89], [49, 109], [79, 109]]) ell(s, x, y, 1.6, 1.6, '#c8fcff');
    line(s, 44, 84, 44, 104, '#e8ffff');
    /* băng nhọn */
    const ice = (x, y, h, w) => sprite(s, '#1c5878', t => poly(t, [[x - w, y], [x - w * 0.5, y - h * 0.8], [x, y - h], [x + w * 0.6, y - h * 0.7], [x + w, y]], (i) => (i < x - w * 0.2 ? '#ffffff' : i < x + w * 0.3 ? '#b0ecfc' : '#5cb8dc')));
    ice(14, 134, 30, 6); ice(24, 137, 20, 5); ice(6, 138, 18, 5); ice(112, 135, 34, 7); ice(102, 138, 20, 5); ice(122, 138, 22, 5); ice(36, 140, 12, 4); ice(92, 140, 12, 4);
    for (let i = 0; i < 40; i++) { const x = 6 + hash(i, 1, 51) * 116, y = 12 + hash(i, 2, 51) * 118; s.set(x, y, '#ffffff'); if (i % 5 === 0) star(s, x, y, 2, '#c8f8ff'); } star(s, 46, 84, 4, '#ffffff');
  }
};
const NAMES = { strike: ['Đột kích'], shield: ['Lá chắn'], move: ['Di chuyển'], double: ['Nước đôi'], trap: ['Bẫy'], destroy: ['Phá hủy'], second: ['Cơ hội', 'thứ hai'], block: ['Phong tỏa'] };

/* mặt sau: cổng gỗ bọc vàng, ấn hình kiếm và khiên */
function drawBack(s) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + y) % 16, v = (x - y + 256) % 16; s.set(x, y, u === 0 || v === 0 ? '#4c5cb0' : (u === 8 && v === 8) ? '#ffd85c' : ramp(['#10183c', '#1c2860', '#2c3c84'], 0.95 - Math.hypot(x - 64, y - 96) / 120, x, y)); }
  halo(s, 64, 96, 30, 48, '#5c70d0'); sprite(s, '#1a0c10', t => ell(t, 64, 96, 34, 34, lit(64, 96, 40, 40, GOLD))); sprite(s, '#5c3408', t => ell(t, 64, 96, 28, 28, lit(64, 96, 40, 40, ['#0e2150', '#1c3c80', '#2c5cac'])));
  sword(s, 46, 118, 84, 74, 3); sword(s, 82, 118, 44, 74, 3);
  sprite(s, '#241004', t => poly(t, [[52, 84], [64, 80], [76, 84], [76, 98], [64, 112], [52, 98]], (x, y) => ramp(x < 64 ? ['#cc2f35', '#f0584a'] : ['#3478d0', '#6cb0f4'], 1 - (y - 80) / 34, x, y))); line(s, 64, 81, 64, 111, '#ffe27a');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const m = Math.min(x, y, W - 1 - x, H - 1 - y); if (m < 2) s.set(x, y, '#c8901c'); else if (m < 4) s.set(x, y, '#1a0c10'); else if (m === 4) s.set(x, y, '#ffe27a'); else if (m === 5) s.set(x, y, '#b8861c'); }
}

/* ---------- Ô cờ 48x48 ---------- */
const THEME = [
  { name: 'BÌNH MINH TRÊN THẢO NGUYÊN', stone: ['#4c6440', '#64804c', '#7c9c58', '#98b868'], stone2: ['#54704a', '#6c8c54', '#88a860', '#a8c878'], moss: '#c8e088', frame: ['#5e3420', '#8a5230', '#b47844', '#e0a868'] },
  { name: 'HOÀNG HÔN TRÊN SA MẠC', stone: ['#8c5038', '#a86848', '#c4845c', '#dca074'], stone2: ['#985c40', '#b47450', '#d09468', '#e8b488'], moss: '#ffd8a0', frame: ['#4c1c28', '#7c2c30', '#b04838', '#e88050'] },
  { name: 'ĐÊM TRĂNG TRÊN NÚI TUYẾT', stone: ['#3c4878', '#4c5c90', '#6074a8', '#7c94c4'], stone2: ['#445488', '#586ca0', '#6c84b8', '#8ca8d4'], moss: '#d8ecff', frame: ['#1c2450', '#34407c', '#5464a8', '#90a4e0'] }
];
const TEAM = [{ base: ['#7c2c14', '#b84820', '#e87038', '#ffa060', '#ffd0a0'], tile: ['#a04424', '#c45c30', '#e07c48', '#f4a06c'], glow: '#ffb070' }, { base: ['#10307c', '#1c54b4', '#3484e4', '#6cb8ff', '#b8e4ff'], tile: ['#1c4c98', '#2c68b8', '#4488d8', '#70acf0'], glow: '#80c8ff' }];
const C = 48;
function drawTile(th, owner, alt, seed) {
  const s = surf(C, C), pal = owner >= 0 ? TEAM[owner].tile : alt ? th.stone2 : th.stone;
  for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) {
    const m = Math.min(x, y, C - 1 - x, C - 1 - y); let c;
    if (m === 0) c = '#141828'; else if (x === 1 || y === 1 || x === 2 || y === 2) c = pal[3]; else if (x >= C - 3 || y >= C - 3) c = pal[0];
    else { const n = hash(x >> 2, y >> 2, seed) * 0.6 + hash(x, y, seed + 9) * 0.25 + 0.15; c = ramp(pal, 0.25 + n * 0.55 - (x + y) / 400, x, y, 0.4); }
    s.set(x, y, c);
  }
  /* vết nứt và cỏ rêu */
  if (owner < 0) { let x = 8 + hash(seed, 1) * 28, y = 6; for (let i = 0; i < 9 + hash(seed, 2) * 10; i++) { s.set(x, y, pal[0]); x += hash(i, seed) > 0.5 ? 1 : -1; y += 1; } for (let i = 0; i < 12; i++) { const a = 4 + hash(i, 4, seed) * 38, b = 38 + hash(i, 5, seed) * 6; if (hash(seed, 3) > 0.4) { s.set(a, b, th.moss); s.set(a, b - 1, th.moss); } } }
  else { const g = TEAM[owner].glow; for (let i = 5; i < C - 5; i++) for (const [a, b] of [[i, 5], [i, C - 6], [5, i], [C - 6, i]]) if ((i + 100) % 4 < 2) s.set(a, b, g); }
  return s.canvas();
}
/* tháp quân: Cam = tháp vuông mái nhọn, ấn mặt trời · Xanh = tháp tròn mái vòm, ấn trăng */
function drawTower(t) {
  const s = surf(C, C), T = TEAM[t].base, br = t ? ['#54607c', '#7484a4', '#98a8c8', '#c4d4ec'] : ['#8c5a40', '#b8805a', '#dca878', '#f8d0a0'];
  ell(s, 25, 41, 17, 4.5, (x, y) => (dither(x, y) > -0.25 ? '#141828' : null));
  if (t === 0) {
    sprite(s, '#1c0c10', a => { rect(a, 13, 22, 22, 20, (x, y) => (x > 28 ? brick(['#5c3424', '#744430', '#8c5a40', '#a87050'])(x, y) : brick(br)(x, y))); for (let x = 11; x < 37; x += 6) rect(a, x, 17, 4, 6, x > 27 ? '#b8805a' : '#f8d0a0'); rect(a, 11, 21, 26, 3, (x) => (x > 28 ? '#a87050' : '#f8d0a0')); });
    sprite(s, '#1c0c10', a => poly(a, [[14, 18], [24, 4], [34, 18]], (x, y) => (Math.floor((y - 4) / 3) % 2 && x % 3 === 0 ? T[0] : ramp(T, 0.9 - (x - 14) / 24, x, y))));
    sprite(s, '#1c0c10', a => { rect(a, 20, 32, 8, 10, '#3a1810'); ell(a, 24, 32, 4, 4, '#3a1810'); }); for (const x of [21, 24, 27]) line(s, x, 31, x, 41, '#7c4828');
    sprite(s, '#5c1c08', a => ell(a, 24, 26, 4, 3.4, '#ffd85c')); s.set(23, 25, '#ffffff');
  } else {
    sprite(s, '#0c1028', a => { for (let y = 20; y < 43; y++) for (let x = 13; x < 36; x++) if (y < 38 || Math.abs(x - 24) < 11.5 - (y - 38) * 0.8) a.set(x, y, ((y & 3) === 0 || ((x + ((y >> 2) & 1) * 4) & 7) === 0) ? ramp(br, 0.55 - (x - 13) / 40, x, y) : ramp(br, 1.05 - Math.abs(x - 19) / 17, x, y, 0.4)); ell(a, 24, 20, 13, 3.4, '#c4d4ec'); for (let x = 12; x < 38; x += 6) rect(a, x, 16, 3, 4, '#c4d4ec'); });
    sprite(s, '#0c1028', a => { ell(a, 24, 14, 10, 9.6, (x, y) => (y < 18 ? ramp(T, 0.95 - (x - 14) / 26 - (y - 4) / 40, x, y) : null)); rect(a, 14, 16, 21, 2, '#ffd85c'); rect(a, 23, 2, 2, 4, '#ffd85c'); });
    sprite(s, '#0c1028', a => { rect(a, 20, 33, 8, 9, '#101c40'); ell(a, 24, 33, 4, 4, '#101c40'); }); ell(s, 24, 36, 2, 3, '#ffd060');
    sprite(s, '#0c1c50', a => ell(a, 24, 26, 4, 3.6, '#e8f4ff')); ell(s, 25.6, 25, 2.6, 2.6, '#2c68b8');
  }
  return s.canvas();
}
function drawHole(th) {
  const s = surf(C, C); for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) { const m = Math.min(x, y, C - 1 - x, C - 1 - y); s.set(x, y, m === 0 ? '#141828' : ramp(['#241820', '#382830', '#503c40', '#685050'], 0.3 + hash(x >> 1, y >> 1, 4) * 0.55, x, y)); }
  ell(s, 24, 25, 20, 17, (x, y) => ramp(['#1c1018', '#54383c', '#8c6458'], hash(x, y, 2) * 0.5 + (y > 25 ? 0.5 : 0.1), x, y)); ell(s, 24, 25, 17, 14, '#120810'); ell(s, 24, 27, 14, 10.4, '#040208');
  for (const [a, b, c] of [[[8, 16], [4, 10], [3, 3]], [[40, 14], [43, 9], [45, 4]], [[9, 36], [6, 40], [3, 45]], [[38, 37], [42, 41], [44, 45]], [[24, 40], [22, 43], [25, 46]]]) { stroke(s, a, b, c, 1.1, '#ff6420'); s.set(a[0], a[1], '#ffe070'); }
  for (let i = 0; i < 26; i++) { const a = i * 0.25; if (i % 3) s.set(24 + Math.cos(a) * 16.4, 25 + Math.sin(a) * 13.6, '#ff8030'); }
  for (const [x, y, r] of [[7, 26, 3], [41, 27, 3.4], [15, 40, 2.4], [35, 9, 2.6]]) sprite(s, '#141018', t => ell(t, x, y, r, r * 0.8, lit(x, y, r * 1.2, r, ['#54404c', '#84686c', '#b89890'])));
  return s.canvas();
}
function drawLock() {
  const s = surf(C, C); for (let y = 2; y < C - 2; y++) for (let x = 2; x < C - 2; x++) { const d = Math.min(x, y, C - 1 - x, C - 1 - y); if (dither(x, y) + 0.5 > 0.35 + d / 34) s.set(x, y, '#a8f0ff'); }
  const ch = (x0, y0, x1, y1) => { for (let i = 0; i <= 9; i++) { const x = x0 + (x1 - x0) * i / 9, y = y0 + (y1 - y0) * i / 9; sprite(s, '#0c1020', t => { if (i % 2) ell(t, x, y, 1.6, 1.6, '#c0d0e4'); else { ell(t, x, y, 3.2, 3.2, lit(x, y, 4, 4, STEEL)); } }); if (!(i % 2)) s.set(x, y, '#1c2440'); } }; ch(4, 4, 44, 44); ch(44, 4, 4, 44);
  sprite(s, '#0c1020', t => { for (let a = Math.PI; a <= 6.3; a += 0.05) ell(t, 24 + Math.cos(a) * 6, 20 + Math.sin(a) * 7, 1.8, 1.8, '#c0d0e4'); rect(t, 17, 20, 3, 3, '#c0d0e4'); rect(t, 29, 20, 3, 3, '#8c9cb8'); });
  sprite(s, '#0c2838', t => rect(t, 14, 22, 20, 15, (x, y) => ramp(['#0f6c88', '#1c9cb8', '#44ccdc', '#98f4f4'], 1 - (x - 14) / 34 - (y - 22) / 30, x, y))); ell(s, 24, 28, 2.4, 2.4, '#06202c'); rect(s, 23, 29, 2, 5, '#06202c');
  return s.canvas();
}
function drawTrap(open) {
  const s = surf(C, C), n = 24; const P = open ? 12 : 3;
  for (const f of [-1, 1]) {
    sprite(s, '#10141c', t => { for (let i = 0; i <= n; i++) { const a = Math.PI * i / n, x = 24 + Math.cos(a) * 17, y = 28 + f * Math.sin(a) * P; ell(t, x, y, 2, 2, lit(x, y, 3, 3, STEEL)); } });
    for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8, x = 24 + Math.cos(a) * 17, y = 28 + f * Math.sin(a) * P; sprite(s, '#10141c', t => poly(t, [[x - 2, y], [x + 2, y], [x, y - (open ? 7 : f * 6)]], '#f4fbff')); }
  }
  for (const d of [-1, 1]) sprite(s, '#10141c', t => ell(t, 24 + d * 18, 28, 3, 3, '#ffd85c'));
  return s.canvas();
}

/* ---------- Hình quân cờ theo hiệp 48x48: mỗi hiệp 2 kiểu, thân quân mang màu đội, có ấn mặt trời (Cam) hoặc trăng (Xanh) ---------- */
const PIECES = [
  [{ id: 'tower', name: 'Tháp canh' }, { id: 'shroom', name: 'Nấm thần' }],
  [{ id: 'pyramid', name: 'Kim tự tháp' }, { id: 'cactus', name: 'Xương rồng' }],
  [{ id: 'snowman', name: 'Người tuyết' }, { id: 'crystal', name: 'Pha lê băng' }]
];
const emblem = (s, t, x, y) => { sprite(s, t ? '#0c1c50' : '#5c1c08', a => ell(a, x, y, 3.6, 3.4, t ? '#e8f4ff' : '#ffd85c')); if (t) ell(s, x + 1.6, y - 1, 2.4, 2.4, '#2c68b8'); else s.set(x - 1, y - 1, '#ffffff'); };
const PIECE = {
  shroom(s, t, T) {
    sprite(s, '#241004', a => { poly(a, [[17, 26], [31, 26], [33, 42], [15, 42]], (x, y) => ramp(['#c8a878', '#e8d0a0', '#fff0d0'], 1 - (x - 15) / 22, x, y)); });
    for (const x of [21, 27]) { rect(s, x, 30, 2, 4, '#241004'); s.set(x, 30, '#ffffff'); } line(s, 22, 37, 27, 37, '#a0583c');
    sprite(s, '#1c0c10', a => ell(a, 24, 19, 19, 15, (x, y) => (y < 27 ? ramp(T, 1.05 - (x - 8) / 36 - (y - 6) / 40, x, y) : null)));
    for (const [x, y, r] of [[13, 19, 3], [33, 14, 3.4], [37, 24, 2], [21, 8, 2.4]]) ell(s, x, y, r, r * 0.85, '#fff8e8');
    emblem(s, t, 24, 19); for (const x of [8, 11, 37, 40]) { line(s, x, 43, x + (x < 24 ? -1 : 1), 39, '#3c7c38'); } s.set(10, 39, '#ffffff'); s.set(39, 38, '#ffd85c');
  },
  pyramid(s, t, T) {
    sprite(s, '#1c0c10', a => { poly(a, [[5, 41], [24, 6], [29, 41]], (x, y) => ((y & 3) === 0 ? T[1] : ramp(T, 0.95 - (x - 5) / 60, x, y))); poly(a, [[29, 41], [24, 6], [43, 38]], (x, y) => ((y & 3) === 0 ? T[0] : ramp(T, 0.42 - (x - 24) / 70, x, y))); });
    sprite(s, '#3a1808', a => poly(a, [[19, 15], [24, 6], [30, 16]], (x, y) => (x < 26 ? '#fff4b0' : '#e8ac2c')));
    sprite(s, '#2a1418', a => rect(a, 14, 34, 7, 7, '#2a1418')); emblem(s, t, 19, 26); s.set(36, 10, '#ffffff'); star(s, 38, 11, 3, '#fff4b0');
  },
  cactus(s, t, T) {
    const G = [T[1], T[2], T[3]];
    sprite(s, '#1c0c10', a => { stroke(a, [24, 36], [24, 22], [24, 11], 6.4, G); stroke(a, [22, 27], [11, 28], [11, 17], 3.6, G); stroke(a, [26, 24], [37, 24], [37, 13], 3.6, G); });
    for (let y = 12; y < 34; y += 5) { s.set(21, y, T[4]); s.set(27, y + 2, T[4]); } for (const [x, y] of [[11, 20], [37, 17], [11, 25], [37, 22]]) s.set(x, y, T[4]);
    for (const [x, y] of [[24, 5], [11, 13], [37, 9]]) { sprite(s, '#5c1c38', a => ell(a, x, y, 3, 2.6, '#ff90b8')); s.set(x, y, '#fff4b0'); }
    sprite(s, '#1c0c10', a => poly(a, [[14, 34], [34, 34], [31, 43], [17, 43]], (x, y) => (y < 36 ? '#f0b878' : ramp(['#7c3428', '#a85030', '#d08048'], 1 - (x - 14) / 22, x, y))));
    emblem(s, t, 24, 39);
  },
  snowman(s, t, T) {
    const snow = (cx, cy, r) => sprite(s, '#1c2450', a => ell(a, cx, cy, r, r * 0.94, lit(cx, cy, r * 1.3, r * 1.3, ['#9cb4dc', '#d8ecff', '#ffffff'])));
    for (const d of [-1, 1]) { line(s, 24 + d * 9, 29, 24 + d * 19, 22, '#5c3418'); line(s, 24 + d * 15, 25, 24 + d * 17, 19, '#5c3418'); }
    snow(24, 33, 11.5); snow(24, 18, 8.5);
    for (const x of [21, 27]) rect(s, x, 15, 2, 2, '#10142c'); sprite(s, '#7c3408', a => poly(a, [[23, 18], [32, 21], [23, 22]], '#ff9c2c'));
    sprite(s, '#1c0c10', a => { rect(a, 15, 23, 18, 4, (x, y) => ramp(T, 0.85 - (x - 15) / 34, x, y)); rect(a, 28, 25, 5, 10, (x, y) => (y % 3 ? T[2] : T[4])); });
    sprite(s, '#1c0c10', a => { rect(a, 17, 4, 14, 7, (x, y) => ramp(T, 0.8 - (x - 17) / 24, x, y)); rect(a, 14, 10, 20, 3, T[1]); });
    emblem(s, t, 21, 33);
  },
  crystal(s, t, T) {
    const shard = (x, y, w, h) => sprite(s, '#0c1020', a => { poly(a, [[x - w, y - h * 0.25], [x, y - h], [x, y], [x - w * 0.6, y]], (i, j) => ramp([T[2], T[3], T[4]], 1 - (j - y + h) / (h * 1.3), i, j)); poly(a, [[x, y - h], [x + w, y - h * 0.3], [x + w * 0.6, y], [x, y]], (i, j) => ramp([T[0], T[1], T[2]], 1 - (j - y + h) / (h * 1.3), i, j)); });
    shard(13, 39, 6, 20); shard(35, 39, 6, 24); shard(24, 41, 10, 36);
    line(s, 21, 11, 17, 19, '#ffffff'); sprite(s, '#1c2450', a => { ell(a, 24, 41, 17, 4, (x, y) => ramp(['#9cb4dc', '#d8ecff', '#ffffff'], 1 - (y - 37) / 9, x, y)); });
    emblem(s, t, 24, 27); star(s, 9, 12, 3, '#ffffff'); star(s, 40, 8, 3, '#d0fbff');
  }
};
function drawPiece(id, t) {
  if (id === 'tower' || !PIECE[id]) return drawTower(t);
  const s = surf(C, C); ell(s, 25, 41, 17, 4.5, (x, y) => (dither(x, y) > -0.25 ? '#141828' : null)); PIECE[id](s, t, TEAM[t].base); return s.canvas();
}
const bigger = (c, w, hgt) => { const b = document.createElement('canvas'); b.width = w; b.height = hgt; const g = b.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, w, hgt); return b.toDataURL(); };

/* ---------- Khung cảnh nền từng hiệp 384x240 ---------- */
const SW = 384, SH = 240;
function castle(s, x, y, k, pal, roof, flagPal) {
  const b = brick(pal), edge = '#1c1420', R = Math.round;
  const tw = (cx, w, h, rf) => { sprite(s, edge, t => { rect(t, R(cx - w / 2), y - h, w, h, b); for (let i = 0; i < w + 2; i += 6) rect(t, R(cx - w / 2) - 1 + i, y - h - 4, 4, 5, pal[3]); rect(t, R(cx - 1), y - h + 8, 3, 6, '#ffd060'); }); if (rf) sprite(s, edge, t => poly(t, [[cx - w / 2 - 2, y - h - 4], [cx, y - h - 4 - w * 1.1], [cx + w / 2 + 2, y - h - 4]], (i, j) => ramp(roof, 0.9 - (i - cx + w / 2) / (w * 1.4), i, j))); if (flagPal && rf) flag(s, R(cx), R(y - h - 2 - w * 1.1), 10, 9, flagPal); };
  sprite(s, edge, t => { rect(t, x - 34 * k, y - 22 * k, 68 * k, 22 * k, b); for (let i = -34 * k; i < 34 * k; i += 7) rect(t, R(x + i), R(y - 22 * k) - 4, 4, 5, pal[3]); });
  tw(x - 34 * k, R(14 * k), R(36 * k), true); tw(x + 34 * k, R(14 * k), R(36 * k), true); tw(x, R(20 * k), R(50 * k), true);
  sprite(s, edge, t => { rect(t, x - 5 * k, y - 11 * k, 10 * k, 11 * k, '#2a1418'); ell(t, x, y - 11 * k, 5 * k, 5 * k, '#2a1418'); });
}
const SCENE = [
  s => {
    sky(s, ['#2c5c9c', '#4c8cc4', '#84bce0', '#c8e4ec', '#ffe8c0', '#ffd098'], 150); rays(s, 300, 70, 16, 30, 190, '#fff0c0', 0.62); halo(s, 300, 70, 26, 50, '#fff0c0'); orb(s, 300, 70, 26, ['#ffd870', '#fff0a8', '#fffde8']);
    ridge(s, [[0, 120], [50, 86], [90, 112], [140, 74], [190, 116], [240, 94], [290, 122], [340, 84], [384, 110]], ['#6c94b8', '#7ca4c4', '#94b8d0', '#b8d4e0'], 2, { snow: 8, mist: [14, 50, '#dcecec'] });
    ridge(s, [[0, 150], [60, 132], [130, 146], [200, 130], [270, 148], [330, 134], [384, 146]], ['#3c7050', '#4c845c', '#68a068', '#90c078'], 5, { mist: [16, 60, '#b8d890'] });
    castle(s, 80, 158, 1.1, ['#6c6458', '#8c8474', '#b0a890', '#d8d0b0'], TEAM[0].base, ['#94182a', '#cc2f35', '#f0584a']); castle(s, 312, 156, 1, ['#586074', '#747c94', '#98a0b8', '#c4ccdc'], TEAM[1].base, BLUE);
    ridge(s, [[0, 164], [90, 158], [190, 170], [300, 157], [384, 166]], ['#b8d870', '#3c7c38', '#549844', '#78b850'], 8, { dark: 30 });
    for (let i = 0; i < 40; i++) { const x = hash(i, 1, 61) * SW, y = 178 + hash(i, 2, 61) * 60; if (i % 4) sprite(s, '#143820', t => bush(t, x, y, 4 + hash(i, 3, 61) * 6, LEAF)); else pine(s, Math.round(x), Math.round(y), 24, ['#14442c', '#1f6438', '#38884c']); }
    grass(s, 0, SW, 176, 300, 9, ['#a8d860', '#2c6c30', '#f8e870', '#8cc850']); for (let i = 0; i < 70; i++) rect(s, hash(i, 5, 8) * SW, 176 + hash(i, 6, 8) * 62, 2, 2, ['#ffffff', '#ffd85c', '#ff90a8'][i % 3]);
  },
  s => {
    sky(s, ['#2c1450', '#642070', '#a83470', '#e85c58', '#ff9850', '#ffd078'], 150); stars(s, 60, 50, 4, '#ffc0e0'); rays(s, 190, 118, 20, 40, 210, '#ffb858', 0.6); halo(s, 190, 118, 38, 66, '#ffc868'); orb(s, 190, 118, 38, ['#ffc058', '#ffe088', '#fff8d0']);
    for (const [x, y, w, c] of [[20, 50, 90, '#c0407c'], [120, 34, 110, '#8c2c78'], [260, 56, 100, '#d85068'], [300, 28, 70, '#8c2c78'], [30, 84, 70, '#ff7c58'], [290, 90, 80, '#ff8858']]) streak(s, x, y, w, c);
    const pyr = (x, y, w, h) => sprite(s, '#4c1c28', t => { poly(t, [[x - w, y], [x, y - h], [x + w * 0.35, y]], (i, j) => ((j & 3) === 0 ? '#b86c40' : hash((i + (j >> 2) * 5) >> 3, j >> 2, 3) > 0.6 ? '#ffc888' : '#f0a868')); poly(t, [[x + w * 0.35, y], [x, y - h], [x + w, y]], (i, j) => ((j & 3) === 0 ? '#5c2838' : hash((i + (j >> 2) * 5) >> 3, j >> 2, 4) > 0.6 ? '#94485c' : '#7c3848')); });
    ridge(s, [[0, 140], [70, 124], [130, 144], [230, 146], [300, 122], [384, 140]], ['#94304c', '#a83c50', '#c05058', '#e07860'], 3, { mist: [14, 44, '#ff9c60'] });
    pyr(66, 160, 56, 74); pyr(130, 160, 30, 38); castle(s, 316, 160, 1.15, ['#7c4430', '#a0603c', '#c88850', '#f0b878'], RED, ['#94182a', '#cc2f35', '#f0584a']);
    ridge(s, [[0, 160], [100, 166], [210, 156], [300, 168], [384, 158]], ['#ffd890', '#a85030', '#c87040', '#e89850'], 7, { dark: 34 }); ridge(s, [[0, 200], [120, 186], [240, 206], [384, 190]], ['#ffc070', '#7c3428', '#9c4830', '#c0683c'], 12, { dark: 26 });
    const cac = (x, y, h) => sprite(s, '#1c2818', t => { stroke(t, [x, y], [x, y - h / 2], [x, y - h], 4, ['#1c4c34', '#2c7048', '#5ca060']); stroke(t, [x, y - h * 0.4], [x - 13, y - h * 0.4], [x - 12, y - h * 0.8], 2.8, ['#1c4c34', '#2c7048', '#5ca060']); stroke(t, [x, y - h * 0.55], [x + 12, y - h * 0.5], [x + 11, y - h * 0.9], 2.8, ['#1c4c34', '#2c7048', '#5ca060']); }); cac(24, 222, 44); cac(360, 226, 50); cac(210, 200, 26); cac(98, 236, 34);
    for (let i = 0; i < 26; i++) { const x = hash(i, 1, 71) * SW, y = 180 + hash(i, 2, 71) * 58; sprite(s, '#4c1c20', t => ell(t, x, y, 3 + hash(i, 3, 71) * 4, 2 + hash(i, 3, 71) * 2, lit(x, y, 7, 5, ['#7c3828', '#b06040', '#e8a060']))); }
  },
  s => {
    sky(s, ['#060824', '#0c1444', '#182468', '#2c3c90', '#5464b4', '#94a0d8'], 156); stars(s, 260, 120, 6, '#b8c8ff');
    for (let i = 0; i < 700; i++) { const t = hash(i, 1, 81), x = t * SW, y = 100 - t * 84 + (hash(i, 2, 81) - 0.5) * 34 * (0.4 + hash(i, 4, 81)); s.set(x, y, hash(i, 3, 81) > 0.75 ? '#e0d0ff' : '#6c70c8'); }
    halo(s, 92, 52, 26, 54, '#5468b8'); orb(s, 92, 52, 26, ['#c8d8f8', '#e8f0ff', '#ffffff']); for (const [x, y, r] of [[100, 44, 4], [84, 60, 5], [104, 62, 3], [82, 42, 2.4]]) ell(s, x, y, r, r * 0.85, '#c0d0f0');
    ridge(s, [[0, 128], [44, 82], [88, 124], [150, 66], [214, 122], [270, 88], [320, 126], [384, 80]], ['#ffffff', '#34447c', '#485c98', '#6c84bc'], 3, { snow: 26, mist: [32, 60, '#8498d0'] });
    ridge(s, [[0, 152], [80, 138], [170, 154], [260, 140], [384, 154]], ['#a8b8e0', '#28386c', '#3c5088', '#5c74ac'], 5, { snow: 7, mist: [18, 60, '#7c90c8'] });
    castle(s, 262, 164, 1.25, ['#2c3860', '#3c4c7c', '#54689c', '#7c94c8'], ['#1c1c58', '#34348c', '#5858c0', '#9090f0'], ['#3c2080', '#6c40c0', '#a878ff']);
    ridge(s, [[0, 172], [100, 164], [210, 174], [300, 162], [384, 172]], ['#ffffff', '#8094c8', '#a8bce4', '#dce8fc'], 8, { dark: 28 });
    for (let i = 0; i < 30; i++) { const x = Math.round(hash(i, 1, 91) * SW), y = Math.round(184 + hash(i, 2, 91) * 56), h = 22 + Math.round(hash(i, 3, 91) * 18); sprite(s, '#0c1838', t => { pine(t, x, y, h, ['#14304c', '#1c4460', '#2c6078']); for (let j = 2; j < h; j += 4) { const r = Math.floor(j / 3.2); for (let k = -r; k <= 0; k++) t.set(x + k, y - h + j, '#e8f4ff'); } }); }
    for (let i = 0; i < 160; i++) s.set(hash(i, 1, 95) * SW, hash(i, 2, 95) * SH, '#ffffff');
  }
];
/* cổng thành đóng kín: màn che khi chọn bài / đặt bẫy */
function drawGate(s) {
  rect(s, 0, 0, SW, SH, brick(['#241c34', '#342a48', '#463a5c', '#5c4e74']));
  sprite(s, '#100a18', t => { rect(t, 62, 40, 260, 200, brick(['#4c3c50', '#64506a', '#806a84', '#a48ca4'])); ell(t, 192, 60, 130, 56, brick(['#4c3c50', '#64506a', '#806a84', '#a48ca4'])); });
  sprite(s, '#100a18', t => { const f = (x, y) => { const p = (x - 76) % 19; return p === 0 || p === 1 ? '#24120c' : ramp(WOOD, 0.82 - p / 30 + (hash(x >> 1, y >> 4, 3) - 0.5) * 0.5, x, y); }; rect(t, 76, 60, 232, 180, f); ell(t, 192, 62, 116, 46, (x, y) => (y < 63 ? f(x, y) : null)); });
  rect(s, 191, 16, 3, 224, '#100a18');
  for (const y of [70, 140, 210]) { sprite(s, '#100a18', t => rect(t, 76, y, 232, 12, vert(y, y + 12, ['#ffe27a', '#d09828', '#7a4a10']))); for (let x = 84; x < 306; x += 14) { ell(s, x, y + 6, 3, 3, '#5c3408'); ell(s, x - 0.5, y + 5.5, 2, 2, '#fff4b0'); } }
  for (const x of [168, 217]) { sprite(s, '#100a18', t => ell(t, x, 114, 13, 13, lit(x, 114, 16, 16, GOLD))); ell(s, x, 113, 6, 6, '#b87818'); ell(s, x, 113, 3.6, 3.6, '#e04838'); s.set(x - 1, 112, '#ffd0c0'); sprite(s, '#3a1c08', t => { for (let a = 0; a < 3.2; a += 0.04) ell(t, x + Math.cos(a) * 9, 119 + Math.sin(a) * 13, 1.8, 1.8, '#ffd85c'); }); }
  for (const x of [32, 351]) { halo(s, x, 92, 8, 44, '#8c5c50'); sprite(s, '#100a18', t => { rect(t, x - 2, 104, 5, 26, WOOD[2]); poly(t, [[x - 8, 100], [x + 9, 100], [x + 5, 110], [x - 4, 110]], '#8c9cb8'); }); sprite(s, '#8c1c08', t => poly(t, [[x - 7, 100], [x - 7, 90], [x - 2, 92], [x, 76], [x + 5, 90], [x + 8, 86], [x + 8, 100]], '#ff7820')); poly(s, [[x - 3, 100], [x, 86], [x + 4, 100]], '#ffe060'); }
}
/* cúp vô địch */
function drawCup(t) {
  const s = surf(96, 84); rays(s, 48, 38, 12, 14, 46, TEAM[t].glow, 0.4); halo(s, 48, 38, 20, 36, '#fff0b0');
  for (const d of [-1, 1]) sprite(s, '#3a1808', q => { for (let a = -1.4; a < 1.9; a += 0.04) ell(q, 48 + d * (20 + Math.cos(a) * 11), 30 + Math.sin(a) * 11, 2.6, 2.6, lit(48 + d * 24, 30, 16, 16, GOLD)); });
  sprite(s, '#3a1808', q => { poly(q, [[27, 14], [69, 14], [66, 36], [56, 50], [40, 50], [30, 36]], (x, y) => ramp(GOLD, 1 - Math.abs(x - 38) / 40 - (y - 14) / 70, x, y)); rect(q, 44, 50, 8, 10, lit(48, 54, 8, 10, GOLD)); poly(q, [[34, 70], [38, 60], [58, 60], [62, 70]], lit(48, 64, 18, 10, GOLD)); }); sprite(s, '#3a1808', q => rect(q, 30, 70, 36, 9, lit(48, 74, 26, 12, WOOD))); sprite(s, '#3a1808', q => ell(q, 48, 14, 21, 4, '#fff4b0')); ell(s, 48, 14, 18, 2.6, '#b87818');
  sprite(s, '#3a1808', q => ell(q, 48, 32, 9, 9, lit(48, 32, 11, 11, TEAM[t].base))); const p = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 2.8 : 6.4; p.push([48 + Math.cos(a) * r, 32 + Math.sin(a) * r]); } poly(s, p, '#fff8d8'); star(s, 34, 20, 4, '#ffffff'); star(s, 78, 54, 3, '#fff4b0'); star(s, 14, 50, 3, '#fff4b0');
  return s;
}

/* bốn lá thêm: Gợi ý, Hoán đổi, Gia cố, Khóa bài */
const burstBg = (s, pal, ray, glow, seed) => { sky(s, pal, 140); rays(s, 64, 78, 16, 20, 110, ray, 0.55); halo(s, 64, 78, 28, 54, glow); stars(s, 70, 130, seed, ray); };
DRAW.swap = s => {
  burstBg(s, ['#140c30', '#2c1c54', '#4c2c70', '#7c4c8c', '#c07898'], '#e0b0ff', '#a878e0', 12);
  for (const [x, y, pal, roof] of [[36, 100, ['#8c5a40', '#b8805a', '#dca878', '#f8d0a0'], TEAM[0].base], [92, 100, ['#54607c', '#7484a4', '#98a8c8', '#c4d4ec'], TEAM[1].base]]) {
    sprite(s, '#1c0c10', t => { rect(t, x - 15, y - 30, 30, 38, brick(pal)); for (let i = 0; i < 30; i += 9) rect(t, x - 16 + i, y - 37, 6, 8, pal[3]); });
    sprite(s, '#1c0c10', t => poly(t, [[x - 13, y - 36], [x, y - 58], [x + 13, y - 36]], (i, j) => ramp(roof, 0.9 - (i - x + 13) / 34, i, j)));
    ell(s, x, y - 6, 5, 7, '#2a1418');
  }
  sprite(s, '#3a1808', t => { stroke(t, [34, 34], [64, 4], [92, 30], 4, GOLD); poly(t, [[84, 34], [100, 38], [98, 20]], GOLD[3]); });
  sprite(s, '#3a1808', t => { stroke(t, [94, 116], [64, 142], [36, 120], 4, GOLD); poly(t, [[44, 116], [28, 112], [30, 130]], GOLD[3]); });
};
DRAW.fort = s => {
  sky(s, ['#0c2444', '#1c4c74', '#3c80a0', '#78b8c0', '#e8e0b0'], 130); stars(s, 40, 60, 13, '#c8e8ff'); halo(s, 64, 70, 40, 64, '#ffe8a0');
  castle(s, 64, 122, 1.25, ['#586074', '#747c94', '#98a0b8', '#c4ccdc'], BLUE, ['#94182a', '#cc2f35', '#f0584a']);
  ridge(s, [[0, 124], [40, 120], [90, 122], [128, 126]], ['#b8d870', '#2c6c30', '#468c3c', '#68a84c'], 14, { dark: 12 });
  sprite(s, '#241004', t => poly(t, [[48, 94], [64, 88], [80, 94], [80, 112], [64, 130], [48, 112]], (x, y) => ramp(GOLD, 1 - (x - 48) / 56 - (y - 88) / 90, x, y)));
  sprite(s, '#5c3408', t => poly(t, [[54, 99], [64, 95], [74, 99], [74, 111], [64, 122], [54, 111]], (x, y) => ramp(BLUE, 1 - (y - 95) / 34, x, y)));
  star(s, 64, 106, 5, '#fff4b0'); star(s, 20, 90, 3, '#ffffff'); star(s, 108, 30, 4, '#fff4b0');
};
DRAW.seal = s => {
  burstBg(s, ['#10141c', '#202838', '#384458', '#586478', '#8c94a8'], '#c0d0e4', '#8c9cb8', 14);
  for (const a of [0.55, -0.55, Math.PI + 0.55, Math.PI - 0.55]) for (let i = 2; i < 10; i++) { const x = 64 + Math.cos(a) * i * 8, y = 82 + Math.sin(a) * i * 8; sprite(s, '#0c1020', t => ell(t, x, y, i % 2 ? 5 : 3, i % 2 ? 3 : 5, lit(x, y, 6, 6, STEEL))); if (i % 2) ell(s, x, y, 2, 1, '#1c2440'); }
  sprite(s, '#0c1020', t => { for (let a = Math.PI; a <= 6.3; a += 0.05) ell(t, 64 + Math.cos(a) * 17, 72 + Math.sin(a) * 20, 4.5, 4.5, lit(64 + Math.cos(a) * 17, 72 + Math.sin(a) * 20, 6, 6, STEEL)); rect(t, 45, 70, 9, 8, STEEL[2]); rect(t, 74, 70, 9, 8, STEEL[2]); });
  sprite(s, '#2c1408', t => rect(t, 40, 76, 48, 40, (x, y) => ramp(GOLD, 1 - (x - 40) / 80 - (y - 76) / 70, x, y)));
  ell(s, 64, 92, 7, 7, '#2a1420'); rect(s, 61, 95, 7, 14, '#2a1420'); for (const x of [45, 82]) for (const y of [81, 110]) ell(s, x, y, 2, 2, '#fff4b0');
  star(s, 22, 30, 3, '#ffffff'); star(s, 106, 116, 4, '#d0fbff');
};
Object.assign(TYPE, {
  swap: { edge: '#b070e8', plate: ['#5c3494', '#422470', '#24123c'], gam: '#7c4cb4' },
  fort: { edge: '#70b8e0', plate: ['#2c6484', '#1c465c', '#0c2430'], gam: '#3c84a8' }, seal: { edge: '#a0aac0', plate: ['#4c5468', '#343a4c', '#1c2030'], gam: '#6c748c' }
});
Object.assign(NAMES, { swap: ['HOÁN ĐỔI'], fort: ['GIA CỐ'], seal: ['KHÓA BÀI'] });

DRAW.recall = s => {
  burstBg(s, ['#062c24', '#0c4c3c', '#187458', '#38a878', '#98e0b0'], '#d8ffe8', '#7cf0a0', 11);
  sprite(s, '#1c0c10', t => { rect(t, 46, 52, 36, 56, (x, y) => ramp(['#1c3c80', '#2c5cac', '#3c74c8', '#6cb0f4'], 1 - (y - 52) / 70, x, y)); rect(t, 50, 56, 28, 48, (x, y) => ramp(['#e8ac2c', '#ffd85c', '#fff4b0'], 1 - (y - 56) / 60, x, y)); });
  star(s, 64, 80, 9, '#ffffff');
  for (const [a0, a1, hx, hy, p] of [[3.5, 5.9, 108, 66, [[98, 60], [118, 58], [108, 76]]], [0.36, 2.76, 20, 94, [[10, 102], [30, 100], [20, 84]]]]) { sprite(s, '#0c2c1c', t => { for (let a = a0; a < a1; a += 0.04) ell(t, 64 + Math.cos(a) * 44, 80 + Math.sin(a) * 46, 4, 4, lit(64, 80, 60, 60, ['#38a878', '#7cf0a0', '#d8ffe8'])); poly(t, p, '#d8ffe8'); }); star(s, hx, hy, 2, '#ffffff'); }
  star(s, 26, 34, 4, '#fff4b0'); star(s, 104, 122, 3, '#fff4b0');
};
DRAW.seize = s => {
  burstBg(s, ['#24081c', '#4c1030', '#7c1c3c', '#b83c48', '#f08858'], '#ffb080', '#e86050', 12);
  sprite(s, '#1c0c10', t => { poly(t, [[30, 34], [62, 24], [78, 70], [46, 80]], (x, y) => ramp(['#1c3c80', '#2c5cac', '#3c74c8'], 1 - (y - 24) / 66, x, y)); poly(t, [[38, 39], [58, 33], [70, 67], [50, 73]], (x, y) => ramp(['#e8ac2c', '#ffd85c', '#fff4b0'], 1 - (y - 33) / 46, x, y)); });
  sprite(s, '#2a1420', t => { ell(t, 74, 92, 20, 18, lit(74, 92, 26, 24, SKIN)); for (const [a, b, c] of [[[62, 84], [50, 70], [52, 58]], [[72, 78], [64, 60], [68, 48]], [[82, 80], [80, 62], [84, 52]], [[90, 88], [94, 74], [98, 68]]]) stroke(t, a, b, c, 5.4, SKIN); stroke(t, [62, 100], [48, 98], [44, 88], 6, SKIN); });
  sprite(s, '#10081c', t => poly(t, [[66, 104], [94, 96], [122, 132], [88, 144]], (x, y) => ramp(['#1c1430', '#2c2050', '#43307c'], 1 - (x - 66) / 70, x, y)));
  line(s, 68, 108, 94, 100, '#ffd85c'); line(s, 69, 110, 95, 102, '#ffd85c');
  for (const [x, y] of [[24, 100], [104, 40], [20, 56]]) star(s, x, y, 3, '#fff4b0');
};
Object.assign(TYPE, { recall: { edge: '#58d898', plate: ['#1c7c54', '#12563c', '#083224'], gam: '#2c986c' }, seize: { edge: '#e86070', plate: ['#8c1c3c', '#64102c', '#3c0818'], gam: '#a82c4c' } });
Object.assign(NAMES, { recall: ['HỒI BÀI'], seize: ['TỊCH THU'] });

/* ---------- Lá mới: Phản đòn, Ô bí mật · khung cảnh hiệp 4, 5 · dấu "?" trên bàn ---------- */
DRAW.counter = s => {
  burstBg(s, ['#140a2c', '#2c1450', '#52247c', '#8c48b0', '#d890d8'], '#ffd0ff', '#d070e0', 17);
  /* gương khiên */
  sprite(s, '#241004', t => poly(t, [[34, 50], [64, 38], [94, 50], [92, 92], [64, 122], [36, 92]], (x, y) => ramp(GOLD, 1 - (x - 34) / 90 - (y - 38) / 130, x, y)));
  sprite(s, '#10204c', t => poly(t, [[43, 57], [64, 48], [85, 57], [83, 89], [64, 110], [45, 89]], (x, y) => ramp(['#3c74c8', '#6cb0f4', '#b8e4ff', '#ffffff'], 1.05 - (x - 43) / 60 - (y - 48) / 110, x, y)));
  line(s, 52, 62, 70, 56, '#ffffff'); line(s, 50, 70, 60, 66, '#ffffff');
  /* mũi tên dội ngược */
  sprite(s, '#3a0c10', t => { stroke(t, [14, 34], [40, 66], [62, 80], 3.6, ['#94182a', '#cc2f35', '#f0584a']); });
  sprite(s, '#0c2c1c', t => { stroke(t, [64, 80], [92, 70], [108, 34], 4.4, ['#38a878', '#7cf0a0', '#d8ffe8']); poly(t, [[96, 36], [118, 20], [116, 48]], '#d8ffe8'); });
  star(s, 64, 81, 7, '#fff4b0'); star(s, 20, 110, 3, '#ffffff'); star(s, 108, 116, 4, '#ffd0ff');
};
const qmark = (s, cx, cy, k, pal, edge) => sprite(s, edge, t => { for (const [i, j] of [[1, 0], [2, 0], [3, 0], [0, 1], [4, 1], [4, 2], [3, 3], [2, 4], [2, 6]]) rect(t, cx + (i - 2.5) * k, cy + (j - 3.5) * k, k, k, pal[j < 2 ? 0 : j < 4 ? 1 : 2]); });
DRAW.mystery = s => {
  burstBg(s, ['#0c0c30', '#181c5c', '#2c2c8c', '#5444b4', '#a070d8'], '#ffe890', '#ffd050', 19);
  sprite(s, '#241004', t => { poly(t, [[34, 68], [64, 54], [94, 68], [64, 82]], (x, y) => ramp(['#e8ac2c', '#ffd85c', '#fff4b0'], 1 - (y - 54) / 34, x, y)); poly(t, [[34, 68], [64, 82], [64, 122], [34, 106]], (x, y) => ramp(['#b87818', '#e8ac2c', '#ffd85c'], 1 - (x - 34) / 44, x, y)); poly(t, [[94, 68], [64, 82], [64, 122], [94, 106]], (x, y) => ramp(['#7a4410', '#b87818'], 1 - (x - 64) / 40, x, y)); });
  qmark(s, 49, 94, 4, ['#ffffff', '#fff4b0', '#ffd85c'], '#3a1808'); qmark(s, 79, 94, 4, ['#fff4b0', '#ffd85c', '#e8ac2c'], '#241004'); qmark(s, 64, 36, 5, ['#ffffff', '#d0fbff', '#7ce0f0'], '#10204c');
  for (const [x, y, r] of [[24, 46, 4], [104, 40, 3], [18, 92, 3], [110, 98, 4], [88, 28, 2], [42, 26, 3]]) star(s, x, y, r, '#fff4b0');
};
Object.assign(TYPE, { counter: { edge: '#d070e0', plate: ['#6c2484', '#4c1464', '#2a0838'], gam: '#8c3ca0' }, mystery: { edge: '#ffd050', plate: ['#3c34a0', '#282478', '#141048'], gam: '#5448b8' } });
Object.assign(NAMES, { counter: ['PHẢN ĐÒN'], mystery: ['Ô BÍ MẬT'] });
function drawQ() {
  const s = surf(C, C); halo(s, 24, 24, 8, 22, '#fff0a0');
  qmark(s, 24, 24, 5, ['#ffffff', '#fff4b0', '#ffc83c'], '#3a1808'); star(s, 9, 11, 2, '#ffffff'); star(s, 39, 36, 2, '#ffffff');
  return s.canvas();
}
THEME.push(
  { name: 'RỪNG NẤM BÍ ẨN', stone: ['#1c4444', '#285c58', '#38786c', '#4c9480'], stone2: ['#244c50', '#326864', '#448478', '#58a08c'], moss: '#8cffd0', frame: ['#2c1444', '#4c2870', '#7c48a8', '#c890e8'] },
  { name: 'ĐẤU TRƯỜNG PHA LÊ', stone: ['#3c2458', '#543474', '#704890', '#9064ac'], stone2: ['#482c60', '#603c7c', '#7c5498', '#9c70b4'], moss: '#ffb0e0', frame: ['#4c0c24', '#84183c', '#c03454', '#ff8c78'] }
);
SCENE.push(
  s => { /* hiệp 4: rừng nấm phát sáng */
    sky(s, ['#0a0c28', '#141c48', '#1c3864', '#245c70', '#38847c', '#70b890'], 160); stars(s, 90, 70, 101, '#b0ffe0'); halo(s, 196, 60, 20, 58, '#48a088'); orb(s, 196, 60, 20, ['#a8f0c8', '#d8ffe8', '#ffffff']);
    ridge(s, [[0, 116], [60, 92], [130, 120], [200, 100], [280, 118], [384, 90]], ['#2c7468', '#1c4c54', '#245c60', '#2c6c68'], 21, { mist: [18, 54, '#3c8478'] });
    ridge(s, [[0, 156], [90, 142], [180, 160], [290, 140], [384, 154]], ['#48a080', '#102c38', '#183c44', '#20504c'], 23, { mist: [20, 60, '#286058'] });
    const shroom = (x, y, h, r, cap, glow) => { if (glow) halo(s, x, y - h, r * 0.7, r * 1.7, glow); sprite(s, '#100a20', t => stroke(t, [x, y], [x + 3, y - h / 2], [x, y - h], r * 0.24, ['#8c88a8', '#c8c4d8', '#f0ecf8'])); sprite(s, '#100a20', t => ell(t, x, y - h, r, r * 0.7, (i, j) => (j <= y - h + 2 ? ramp(cap, 0.6 - (i - x) / (r * 2.4) - (j - y + h) / (r * 1.2), i, j) : null))); for (const [a, b, c] of [[-0.45, -0.3, 0.16], [0.25, -0.45, 0.12], [0.55, -0.15, 0.1], [-0.1, -0.15, 0.09]]) ell(s, x + a * r, y - h + b * r, c * r, c * r * 0.8, '#fff8e8'); };
    shroom(30, 196, 98, 36, ['#4c1c6c', '#7c2ca0', '#b048c8', '#e880e0'], '#6c3490'); shroom(356, 200, 112, 42, ['#0c5c6c', '#1490a0', '#2cc4c4', '#80f0e0'], '#1c8088'); shroom(84, 176, 44, 18, ['#8c1c3c', '#c02c48', '#f0584a', '#ffa080']); shroom(304, 178, 50, 20, ['#946018', '#c8901c', '#f0c040', '#fff0a0']); shroom(150, 166, 22, 10, ['#4c1c6c', '#7c2ca0', '#b048c8', '#e880e0']); shroom(238, 168, 26, 11, ['#0c5c6c', '#1490a0', '#2cc4c4', '#80f0e0']);
    ridge(s, [[0, 180], [100, 174], [200, 184], [290, 172], [384, 180]], ['#70e0a8', '#0c2c28', '#144038', '#1c544a'], 27, { dark: 26 });
    grass(s, 0, SW, 186, 260, 29, ['#48c890', '#14503c', '#8cffd0', '#2c8c64']); for (let i = 0; i < 90; i++) { const x = hash(i, 1, 31) * SW, y = 100 + hash(i, 2, 31) * 136; s.set(x, y, ['#c0ffe0', '#fff4a0', '#e0b0ff'][i % 3]); if (i % 9 === 0) star(s, x, y, 2, '#c0ffe0'); }
  },
  s => { /* hiệp 5: đấu trường pha lê dưới trời đỏ */
    sky(s, ['#14041c', '#38082c', '#6c1038', '#a42440', '#dc5844', '#ffa858'], 158); stars(s, 120, 66, 111, '#ffc8d8'); rays(s, 192, 134, 26, 36, 230, '#ff9868', 0.62); halo(s, 192, 134, 40, 78, '#ffc070'); orb(s, 192, 134, 40, ['#ffb050', '#ffe080', '#fffae0']);
    ridge(s, [[0, 120], [40, 78], [78, 126], [140, 112], [192, 146], [250, 110], [310, 124], [346, 74], [384, 118]], ['#e06880', '#3c1038', '#541848', '#6c2458'], 33, { mist: [26, 60, '#c04858'] });
    /* khán đài */
    sprite(s, '#1c0818', t => { for (let k = 0; k < 4; k++) rect(t, 0, 146 + k * 9, SW, 9, brick([['#2c1028', '#3c1834', '#4c2040', '#603050'], ['#341430', '#48203c', '#5c2c48', '#743c5c']][k % 2])); });
    for (let i = 0; i < 260; i++) { const x = hash(i, 1, 37) * SW, k = i % 4; rect(s, x, 147 + k * 9, 2, 2, ['#ffd0a0', '#ff8c9c', '#ffe890', '#b8e4ff'][(i * 7) % 4]); }
    for (const x of [52, 332]) { sprite(s, '#1c0818', t => rect(t, x - 9, 92, 18, 94, vert(92, 186, ['#c88898', '#8c5474', '#4c2448']))); sprite(s, '#3a1808', t => rect(t, x - 13, 86, 26, 8, vert(86, 94, ['#ffe27a', '#d09828', '#7a4a10']))); halo(s, x, 76, 6, 30, '#ff9840'); sprite(s, '#8c1c08', t => poly(t, [[x - 8, 86], [x - 9, 76], [x - 3, 79], [x, 62], [x + 4, 76], [x + 9, 72], [x + 8, 86]], '#ff7820')); poly(s, [[x - 4, 86], [x, 72], [x + 4, 86]], '#ffe060'); }
    ridge(s, [[0, 186], [110, 190], [192, 184], [280, 190], [384, 184]], ['#ff9c90', '#2c0c24', '#401434', '#541c44'], 39, { dark: 30 });
    const gem = (x, y, w, h, p) => { halo(s, x, y - h / 2, w, w * 3, p[0]); sprite(s, '#180820', t => { poly(t, [[x - w, y - h * 0.3], [x, y - h], [x, y], [x - w * 0.6, y]], p[2]); poly(t, [[x, y - h], [x + w, y - h * 0.35], [x + w * 0.6, y], [x, y]], p[1]); }); line(s, x - 1, y - h + 4, x - w + 2, y - h * 0.3, '#ffffff'); };
    gem(22, 228, 12, 54, ['#8c2c68', '#c03c8c', '#ff90c8']); gem(46, 232, 8, 30, ['#2c4c8c', '#3c6cc0', '#90c8ff']); gem(362, 228, 13, 58, ['#2c4c8c', '#3c6cc0', '#90c8ff']); gem(338, 234, 8, 30, ['#8c2c68', '#c03c8c', '#ff90c8']); gem(192, 238, 7, 24, ['#946018', '#c8901c', '#ffe080']);
    for (let i = 0; i < 90; i++) s.set(hash(i, 1, 41) * SW, hash(i, 2, 41) * SH, i % 3 ? '#ffe890' : '#ffffff');
  }
);

/* ---------- Kho hình (vẽ một lần rồi giữ) ---------- */
const memo = {}; const once = (k, f) => memo[k] || (memo[k] = f());
/* đồng xu tung đầu trận: mặt 0 = Mặt Trời (đỏ son, viền vàng), mặt 1 = Mặt Trăng (đen, viền bạc) */
function coinSVG(side) {
  const [o1, o2, i1, i2, line] = side ? ['#ffffff', '#70768c', '#3a3a48', '#0c0c12', '#d8dcea'] : ['#fff0a8', '#a87408', '#f0503a', '#a80f12', '#ffd45a'];
  let ring = '', body = '';
  for (let i = 0; i < 24; i++) ring += i % 2 ? `<circle cx="100" cy="30" r="2.6" fill="${line}" transform="rotate(${i * 15} 100 100)"/>` : `<path d="M100 25l3.4 5-3.4 5-3.4-5z" fill="${line}" transform="rotate(${i * 15} 100 100)"/>`;
  const star = (x, y, r) => `<polygon fill="#f2f4fb" points="${Array.from({ length: 10 }, (_, i) => { const a = Math.PI * i / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; return (x + Math.cos(a) * q).toFixed(1) + ',' + (y + Math.sin(a) * q).toFixed(1); }).join(' ')}"/>`;
  if (side) body = '<path d="M108 54A46 46 0 1 0 108 146C86 138 74 120 74 100C74 80 86 62 108 54Z" fill="#f2f4fb" transform="translate(-4 0)"/>' + star(132, 86, 10) + star(124, 120, 6.5);
  else {
    for (let i = 0; i < 12; i++) body += `<path d="M100 44L109 70H91Z" fill="#ffd45a" stroke="#a86a08" stroke-width="1.5" transform="rotate(${i * 30} 100 100)"/><path d="M100 56L103.5 70H96.5Z" fill="#ffe9a0" transform="rotate(${i * 30 + 15} 100 100)"/>`;
    body += '<circle cx="100" cy="100" r="29" fill="#ffd45a" stroke="#a86a08" stroke-width="2"/><circle cx="100" cy="100" r="22" fill="#ffe58a"/>';
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><defs><linearGradient id="o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${o1}"/><stop offset="1" stop-color="${o2}"/></linearGradient><radialGradient id="i" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="${i1}"/><stop offset="1" stop-color="${i2}"/></radialGradient></defs><circle cx="100" cy="100" r="99" fill="url(#o)"/><circle cx="100" cy="100" r="85" fill="url(#i)" stroke="${line}" stroke-width="3"/><circle cx="100" cy="100" r="62" fill="none" stroke="${line}" stroke-width="1.5"/>${ring}${body}</svg>`;
}

const A = NS.TACART = {
  C, THEME, TEAM, hash,
  cardURL: id => once('u' + id, () => { const s = surf(W, H); if (id === 'back') drawBack(s); else { DRAW[id](s); frame(s, TYPE[id], NAMES[id]); } return s.canvas(3).toDataURL(); }),
  /* phần tranh trên lá, làm ảnh nhỏ */
  tile: (r, owner, alt, seed) => once('t' + [r, owner, alt, seed % 6], () => drawTile(THEME[r], owner, alt, seed % 6)),
  tower: t => once('w' + t, () => drawTower(t)), hole: () => once('h', () => drawHole()), lock: () => once('l', () => drawLock()), q: () => once('q', () => drawQ()), trap: open => once('p' + open, () => drawTrap(open)),
  scene: r => once('s' + r, () => { const s = surf(SW, SH); SCENE[r](s); return s.canvas(); }), gateURL: () => once('g', () => { const s = surf(SW, SH); drawGate(s); return s.canvas(2).toDataURL(); }),
  cloud: r => once('c' + r, () => { const s = surf(96, 30); cloud(s, 8, 24, 80, 3 + r, [['#a8c8dc', '#e8f4f8', '#ffffff'], ['#a83c70', '#e87878', '#ffb890'], ['#2c3c80', '#4c60a8', '#7c94d0'], ['#1c5c60', '#38887c', '#70b8a0'], ['#641c40', '#a03454', '#e06c68']][r]); return s.canvas(); }),
  towerURL: t => once('tu' + t, () => bigger(drawTower(t), 144, 144)),
  PIECES, piece: (id, t) => once('q' + id + t, () => drawPiece(id, t)), pieceURL: (id, t) => once('qu' + id + t, () => bigger(A.piece(id, t), 144, 144)),
  sceneURL: r => once('su' + r, () => A.scene(r).toDataURL()),
  cupURL: t => once('cu' + t, () => drawCup(t).canvas(3).toDataURL()),
  coinURL: side => once('co' + side, () => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(coinSVG(side))),
  /* biểu tượng nhỏ của lá: cắt phần giữa tranh */
  icon: id => once('i' + id, () => { const s = surf(W, H); DRAW[id](s); const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.drawImage(s.canvas(), 16, 26, 96, 96, 0, 0, 96, 96); return c; })
};
})();

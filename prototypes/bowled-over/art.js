// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is juggling customers and shrinking prep bins fun for 24 days?
// Date: 2026-12-23
// The game's art. Each piece has a name, a size and a drawing. The game shows
// assets/art/<name>.png when it is there, and draws the piece from here when it is not, so a
// PNG dropped over the same filename replaces it (see ART.md). tools/bake-art.js remakes the PNGs.
'use strict';
(function () {
const INK = '#2f1c14', TAU = Math.PI * 2;
function lcg(a) { return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash(s) { let h = 7; for (const c of s) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h; }

// ---- Points -------------------------------------------------------------------------------
function ell(cx, cy, rx, ry = rx, rot = 0, a0 = 0, a1 = TAU, n = 40) {
  const o = [], c = Math.cos(rot), s = Math.sin(rot);
  const m = a1 - a0 >= TAU ? n : n + 1;
  for (let i = 0; i < m; i++) { const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry; o.push([cx + x * c - y * s, cy + x * s + y * c]); }
  return o;
}
function smooth(p, closed = true, k = 10) { // Catmull-Rom through the points
  const o = [], n = p.length, at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); }
  }
  if (!closed) o.push(p[n - 1]);
  return o;
}
function rr(x, y, w, h, r = 8) {
  const o = []; r = Math.min(r, w / 2, h / 2);
  [[x + w - r, y + r, -TAU / 4], [x + w - r, y + h - r, 0], [x + r, y + h - r, TAU / 4], [x + r, y + r, TAU / 2]].forEach(([cx, cy, a]) => { for (let i = 0; i <= 5; i++) o.push([cx + Math.cos(a + i / 5 * TAU / 4) * r, cy + Math.sin(a + i / 5 * TAU / 4) * r]); });
  return o;
}
function mirror(p, cx = 0) { return p.concat(p.slice().reverse().filter(q => Math.abs(q[0] - cx) > 0.01).map(q => [2 * cx - q[0], q[1]])); }

// ---- The pen: wobbly ink of changing width, flat colour with one hard shadow --------------
class Pen {
  constructor(c, seed) { this.c = c; this.r = lcg(seed); c.lineJoin = c.lineCap = 'round'; }
  wob(p, amp, closed) {
    const o = [], q = closed ? p.concat([p[0]]) : p; let L = 0; const seg = [];
    for (let i = 1; i < q.length; i++) { const l = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); seg.push(l); L += l; }
    const f = [1, 2, 3].map(k => [Math.max(1, Math.round(L / 60 * k)), this.r() * TAU, 1 / k, this.r() * TAU]); let s = 0;
    for (let i = 0; i < seg.length; i++) {
      const n = Math.max(1, Math.round(seg[i] / 5));
      for (let j = 0; j < n; j++) {
        const t = j / n, a = (s + seg[i] * t) / (L || 1) * TAU; let dx = 0, dy = 0;
        for (const [k, ph, m, ph2] of f) { dx += Math.sin(a * k + ph) * m; dy += Math.cos(a * k + ph2) * m; }
        o.push([q[i][0] + (q[i + 1][0] - q[i][0]) * t + dx * amp * 0.6, q[i][1] + (q[i + 1][1] - q[i][1]) * t + dy * amp * 0.6]);
      }
      s += seg[i];
    }
    if (!closed) o.push(q[q.length - 1]);
    return o;
  }
  path(p, closed = true) { const c = this.c; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (closed) c.closePath(); }
  ink(p, w, col, closed, taper) {
    const c = this.c, n = p.length, ph = this.r() * TAU, fr = 2 + this.r() * 2;
    c.strokeStyle = col; const q = closed ? p.concat([p[0], p[1] || p[0]]) : p;
    for (let i = 0; i < q.length - 1; i += 2) {
      const t = i / n; let k = 0.82 + 0.3 * Math.sin(t * TAU * fr + ph); if (taper) k *= 0.35 + 0.9 * Math.sin(Math.min(1, t) * Math.PI);
      c.lineWidth = Math.max(0.6, w * k); c.beginPath(); c.moveTo(q[i][0], q[i][1]); c.lineTo(...(q[i + 1])); if (q[i + 2]) c.lineTo(...(q[i + 2])); c.stroke();
    }
  }
  // f fill, sh shadow colour, d shadow offset [dx,dy], w ink width (0 none), a wobble
  shape(pts, { f = '#fff', sh, d = [-7, -7], w = 4, a = 1.5, ink = INK, hi } = {}) {
    const c = this.c, p = this.wob(pts, a, true);
    if (f) { this.path(p); c.fillStyle = sh || f; c.fill(); }
    if (sh) { c.save(); this.path(p); c.clip(); c.translate(d[0], d[1]); this.path(p); c.fillStyle = f; c.fill(); c.restore(); }
    if (hi) { c.save(); this.path(p); c.clip(); this.path(ell(...hi.e)); c.fillStyle = hi.c || 'rgba(255,255,255,.45)'; c.fill(); c.restore(); }
    if (w) this.ink(p, w, ink, true);
    return p;
  }
  line(pts, { w = 3.5, ink = INK, a = 1.2, t = true } = {}) { this.ink(this.wob(pts, a, false), w, ink, false, t); }
  clip(pts, fn) { this.c.save(); this.path(pts); this.c.clip(); fn(); this.c.restore(); }
  flat(pts, f) { this.path(pts); this.c.fillStyle = f; this.c.fill(); }
}

// ---- The register ------------------------------------------------------------------------
const defs = {}, cache = {}, img = {};
function def(name, w, h, note, fn) { defs[name] = { w, h, note, fn }; }
function render(name, k = 2) {
  const d = defs[name]; if (d.face) return faceOf(d, k); const cv = document.createElement('canvas'); cv.width = d.w * k; cv.height = d.h * k;
  const c = cv.getContext('2d'); c.scale(k, k); d.fn(new Pen(c, hash(name.replace(/_(happy|ok|mad)$/, ''))), c); return cv;
}
function faceOf(d, k) { // the pixels of this frame that differ from the usual picture, and a little round them
  const a = render(d.of, k); pose = d.face; const b = render(d.of, k); pose = null; const w = a.width, h = a.height, c = b.getContext('2d', { willReadFrequently: true }), A = a.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, I = c.getImageData(0, 0, w, h), B = I.data, keep = new Uint8Array(w * h), R = 3;
  for (let i = 0; i < w * h; i++) { const q = i * 4; if (Math.abs(A[q] - B[q]) + Math.abs(A[q + 1] - B[q + 1]) + Math.abs(A[q + 2] - B[q + 2]) + Math.abs(A[q + 3] - B[q + 3]) < 6) continue; const x = i % w, y = (i - x) / w; for (let v = Math.max(0, y - R); v <= Math.min(h - 1, y + R); v++) keep.fill(1, v * w + Math.max(0, x - R), v * w + Math.min(w, x + R + 1)); }
  for (let i = 0; i < w * h; i++) if (!keep[i]) B[i * 4 + 3] = 0; c.putImageData(I, 0, 0); return b;
}
// A face frame, or null while there is none: it loads the first time it is asked for. With no PNGs at all
// it is drawn here. If someone's own picture is there and its frame is not, their mouth simply stays still.
const wait = [];
function face(name) {
  const d = defs[name]; if (!d) return null; const of = img[d.of]; if (!of || (!of.ok && !of.gone)) return null; let r = img[name]; if (r && r.ok) return r.el; if (of.gone) { if (!cache[name] && !wait.includes(name)) wait.push(name); return cache[name] || null; }
  if (!r) { r = img[name] = { el: new Image(), ok: false }; r.el.onload = () => { r.ok = true; }; r.el.src = path(name); } return null;
}
const readied = {}; // somebody came in: fetch their mouths and their blink, so the first word is not missed
function ready(of) { const r = img[of]; if (readied[of] || !r || !r.ok) return; readied[of] = true; for (const n of ['talk1', 'talk2', 'talk3', 'blink']) face(`${of}_${n}`); }
function drawWaiting() { const n = wait.shift(); if (n) cache[n] = render(n, 1.5); }
const path = n => 'assets/art/' + (defs[n].face ? 'faces/' : '') + n + '.png';
function get(name) {
  if (img[name] && img[name].ok) return img[name].el;
  if (!defs[name]) throw new Error('no art: ' + name);
  return cache[name] || (cache[name] = render(name, 1.5));
}
function load() {
  for (const n in defs) { if (defs[n].face) continue; const el = new Image(), r = img[n] = { el, ok: false }; el.onerror = () => { r.gone = true; }; el.onload = () => { r.ok = true; delete cache[n]; window.ART.loaded++; }; el.src = path(n); }
}
// draw with the anchor at (ax, ay) of the piece: 0.5,1 is its foot
function draw(c, name, x, y, { s = 1, sx = 1, sy = 1, rot = 0, ax = 0.5, ay = 1, alpha = 1, flip = false } = {}) {
  const d = defs[name]; if (!d) throw new Error('no art: ' + name);
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s * sx * (flip ? -1 : 1), s * sy); if (alpha < 1) c.globalAlpha *= alpha;
  c.drawImage(get(name), -d.w * ax, -d.h * ay, d.w, d.h); c.restore();
}

// ==== People ==============================================================================
// Each is a bust, 300 x 380, cut off at the counter. A mood changes the brows, eyes and mouth.
const CX = 150;
function headPts(cy, w, h, top = 1, jaw = 1) { return smooth(mirror([[0, -h], [0.72 * top * w, -0.78 * h], [w * (0.5 + 0.5 * top), -0.15 * h], [0.95 * jaw * w, 0.42 * h], [0.55 * jaw * w, 0.88 * h], [0, h]]).map(([x, y]) => [CX + x, cy + y])); }
function shoulders(y, w, slope = 34, neck = 34) { return smooth([[CX - neck, y], [CX + neck, y], [CX + w * 0.82, y + slope * 0.6], [CX + w, y + slope * 1.8], [CX + w + 6, 400], [CX - w - 6, 400], [CX - w, y + slope * 1.8], [CX - w * 0.82, y + slope * 0.6]], true, 8); }
// A face frame redraws the whole person with another mouth or other eyes, then keeps only what changed.
// The usual strokes still run, unseen, so every line after them wobbles the same way.
let pose = null; const unseen = document.createElement('canvas').getContext('2d');
function instead(p, usual, other) { const c = p.c, r = p.r; p.c = unseen; usual(); p.c = c; const after = p.r; p.r = lcg(5); other(); p.r = after === r ? r : after; }
function eyes(p, cy, mood, o = {}) { return pose && pose.eyes ? instead(p, () => usualEyes(p, cy, mood, o), () => otherEyes(p, cy, mood, o, pose.eyes)) : usualEyes(p, cy, mood, o); }
function mouth(p, cy, mood, w = 30, o = {}) { return pose && pose.mouth ? instead(p, () => usualMouth(p, cy, mood, w, o), () => talking(p, cy, mood, w, o, pose.mouth)) : usualMouth(p, cy, mood, w, o); }
function brows(p, x, s, r, cy, mood, brow, browCol, browY) { const by = cy - r - 12 + browY + (mood === 'happy' ? -7 : 0), b = mood === 'mad' ? 11 : mood === 'happy' ? -3 : 1; p.line(smooth([[x - s * r * 0.9, by + b], [x, by - 3 + b * 0.1], [x + s * r * 1.05, by - b * 0.6]], false), { w: brow, ink: browCol, t: true }); }
function otherEyes(p, cy, mood, { dx = 27, r = 17, pup = 7, col = '#2f1c14', lid, brow = 7, browCol = INK, browY = 0, bags } = {}, kind) {
  for (const s of [-1, 1]) {
    const x = CX + s * dx, sq = mood === 'mad' ? 0.72 : 1; if (bags) p.line(ell(x, cy + r * 0.75, r * 0.9, r * 0.5, 0, 0.3, 2.8, 10), { w: 3, ink: bags });
    if (kind === 'blink') { if (lid) p.flat(ell(x, cy, r, r * 0.8), lid); p.line(ell(x, cy - (mood === 'happy' ? -5 : 4), r * 1.02, r * 0.62, 0, mood === 'happy' ? Math.PI + 0.25 : 0.25, mood === 'happy' ? TAU - 0.25 : Math.PI - 0.25, 12), { w: 4.2 }); brows(p, x, s, r, cy + 3, mood, brow, browCol, browY); continue; }
    p.shape(ell(x, cy, r, r * (mood === 'happy' ? 1.12 : sq)), { f: '#fffdf6', w: 3.2, a: 0.8 }); p.flat(ell(x + r * 0.42, cy, pup), col); p.flat(ell(x + r * 0.42 - pup * 0.3, cy - pup * 0.35, pup * 0.35), '#fff');
    if (lid && mood !== 'happy') p.clip(ell(x, cy, r, r * sq), () => { p.flat(rr(x - r, cy - r - 2, r * 2, r * 0.72, 1), lid); p.line([[x - r, cy - r * 0.3], [x + r, cy - r * 0.3]], { w: 3, t: false }); }); brows(p, x, s, r, cy - (s > 0 ? 3 : 0), mood, brow, browCol, browY);
  }
}
// 1 a small word, 2 a big one, 3 an "oh". The mood bends the corners: up when happy, down when angry.
function talking(p, cy, mood, w, { gap, lips, teeth = true } = {}, n) {
  const c = p.c, [k, up, down] = [[0.62, 0.12, 0.36], [mood === 'ok' ? 0.78 : 0.95, 0.26, 0.86], [0.4, 0.3, 0.62]][n - 1], end = n === 3 ? 0.1 : mood === 'happy' ? -0.26 : mood === 'mad' ? 0.34 : 0.02, W = w * k;
  const m = n === 3 ? ell(CX, cy + w * 0.16, W, w * (down + up) * 0.52) : smooth([[CX - W, cy + w * end], [CX - W * 0.5, cy - w * up * 0.8], [CX, cy - w * up], [CX + W * 0.5, cy - w * up * 0.8], [CX + W, cy + w * end], [CX + W * 0.66, cy + w * down * 0.86], [CX, cy + w * down], [CX - W * 0.66, cy + w * down * 0.86]]);
  p.shape(m, { f: '#7a1f27', w: 3.8 }); p.clip(m, () => { if (teeth && n !== 3) p.flat(rr(CX - w, cy - w * up - 8, w * 2, 8 + w * (n === 2 ? 0.3 : 0.16), 2), '#fffdf6'); if (gap && n === 2) p.flat(rr(CX - 4, cy - w * up - 8, 8, 18, 1), '#7a1f27'); if (n !== 1) p.flat(ell(CX, cy + w * (n === 2 ? 0.92 : 0.6), W * 0.62, w * 0.3), '#e2707a'); }); p.ink(p.wob(m, 0.3, true), 3.4, INK, true);
  if (lips) p.line(smooth([[CX - 8, cy + w * 0.95 + 5], [CX, cy + w * 0.95 + 8], [CX + 8, cy + w * 0.95 + 5]], false), { w: 2.5 });
}
function usualEyes(p, cy, mood, { dx = 27, r = 17, pup = 7, col = '#2f1c14', lid, brow = 7, browCol = INK, browY = 0, bags } = {}) {
  for (const s of [-1, 1]) {
    const x = CX + s * dx, sq = mood === 'mad' ? 0.72 : 1;
    if (bags) p.line(ell(x, cy + r * 0.75, r * 0.9, r * 0.5, 0, 0.3, 2.8, 10), { w: 3, ink: bags });
    if (mood === 'happy') { p.shape(ell(x, cy, r, r * 1.12), { f: '#fffdf6', w: 3.2, a: 0.8 }); p.flat(ell(x + 1, cy - 1, pup * 1.2), col); p.flat(ell(x - pup * 0.3, cy - pup * 0.6, pup * 0.4), '#fff'); }
    else { p.shape(ell(x, cy, r, r * sq), { f: '#fffdf6', w: 3.2, a: 0.8 }); p.flat(ell(x + (mood === 'mad' ? -s * 3 : 0), cy + 2, pup), col); p.flat(ell(x - pup * 0.3, cy - pup * 0.2, pup * 0.35), '#fff'); }
    if (lid && mood !== 'happy') p.clip(ell(x, cy, r, r * sq), () => { p.flat(rr(x - r, cy - r - 2, r * 2, r * (mood === 'mad' ? 0.9 : 0.72), 1), lid); p.line([[x - r, cy - r * 0.3], [x + r, cy - r * 0.3]], { w: 3, t: false }); });
    const by = cy - r - 12 + browY + (mood === 'happy' ? -7 : 0), b = mood === 'mad' ? 11 : mood === 'happy' ? -3 : 1;
    p.line(smooth([[x - s * r * 0.9, by + b], [x, by - 3 + b * 0.1], [x + s * r * 1.05, by - b * 0.6]], false), { w: brow, ink: browCol, t: true });
  }
}
function nose(p, cy, kind, f, sh) {
  if (kind === 'bulb') p.shape(ell(CX, cy, 17, 14), { f, sh, d: [-3, -4], w: 3.2 });
  else if (kind === 'long') p.line(smooth([[CX - 4, cy - 26], [CX + 15, cy + 8], [CX - 8, cy + 12]], false), { w: 4 });
  else if (kind === 'hook') p.shape(smooth([[CX - 5, cy - 24], [CX + 7, cy - 18], [CX + 19, cy + 4], [CX + 6, cy + 14], [CX - 11, cy + 8]]), { f, sh, d: [-3, -4], w: 3.2 });
  else p.line(ell(CX, cy, 8, 6, 0, 0.2, 2.9, 10), { w: 3.6 });
}
function usualMouth(p, cy, mood, w = 30, { gap, lips, teeth = true } = {}) {
  const c = p.c;
  if (mood === 'happy') {
    const m = smooth([[CX - w, cy - 6], [CX, cy - 1], [CX + w, cy - 6], [CX + w * 0.72, cy + w * 0.6], [CX, cy + w * 0.86], [CX - w * 0.72, cy + w * 0.6]]);
    p.shape(m, { f: '#7a1f27', w: 3.8 });
    p.clip(m, () => { if (teeth) p.flat(rr(CX - w, cy - 12, w * 2, 15 + w * 0.12, 3), '#fffdf6'); if (gap) p.flat(rr(CX - 4, cy - 12, 8, 24, 1), '#7a1f27'); p.flat(ell(CX, cy + w * 0.95, w * 0.55, w * 0.4), '#e2707a'); });
    p.ink(p.wob(m, 0.3, true), 3.4, INK, true);
  } else if (mood === 'mad') {
    const m = smooth([[CX - w * 0.9, cy + 15], [CX - w * 0.5, cy - 3], [CX, cy - 7], [CX + w * 0.5, cy - 3], [CX + w * 0.9, cy + 15], [CX, cy + 10]]);
    p.shape(m, { f: '#fffdf6', w: 3.8 }); for (let i = -2; i <= 2; i++) p.line([[CX + i * w * 0.28, cy - 4], [CX + i * w * 0.3, cy + 10]], { w: 2.2, t: false });
  } else p.line(smooth([[CX - w * 0.6, cy + 1], [CX - w * 0.1, cy + 4], [CX + w * 0.3, cy], [CX + w * 0.62, cy - 4]], false), { w: 4.4 });
  if (lips) p.line(smooth([[CX - 8, cy + w * 0.95 + 5], [CX, cy + w * 0.95 + 8], [CX + 8, cy + w * 0.95 + 5]], false), { w: 2.5 });
}
const neck = (p, y, h, f, sh, w = 21) => p.shape(rr(CX - w, y, w * 2, h, 6), { f, sh, d: [0, 14], w: 3.5 });
const ears = (p, cy, dx, f, sh, r = 13) => { for (const s of [-1, 1]) p.shape(ell(CX + s * dx, cy, r, r * 1.3), { f, sh, d: [-3, -3], w: 3.5 }); };
const blush = (p, cy, dx = 48) => { for (const s of [-1, 1]) p.flat(ell(CX + s * dx, cy, 13, 8), 'rgba(226,90,80,.28)'); };

const PEOPLE = {
  gran: { label: 'Gran', draw(p, m) {
    const f = '#f3c9a5', sh = '#dfa57d';
    p.shape(ell(CX, 92, 38, 33), { f: '#f4f0ea', sh: '#d3cbd2', w: 4 }); p.line(ell(CX, 92, 20, 16, 0, 0.6, 5, 18), { w: 2.6 });
    p.shape(ell(CX, 172, 84, 74), { f: '#f4f0ea', sh: '#d3cbd2' });
    p.shape(shoulders(258, 98, 46, 40), { f: '#8b5aa8', sh: '#6c4187' });
    p.shape(smooth([[CX - 30, 250], [CX, 320], [CX + 30, 250]]), { f: '#f7e9d2', w: 3.4 });
    for (let i = -4; i <= 4; i++) p.shape(ell(CX + i * 12, 292 - i * i * 1.9, 7, 7), { f: '#fffaf0', w: 2.4, a: 0.4 });
    p.shape(headPts(190, 66, 66, 1, 1.08), { f, sh });
    p.shape(smooth([[CX - 70, 178], [CX - 58, 118], [CX, 104], [CX + 58, 118], [CX + 70, 178], [CX + 44, 142], [CX + 6, 132], [CX - 36, 146]]), { f: '#f4f0ea', sh: '#d3cbd2' });
    blush(p, 214, 44); eyes(p, 186, m, { dx: 27, r: 14, pup: 6, brow: 5, browCol: '#a99fa8', browY: -8 });
    for (const s of [-1, 1]) p.line(ell(CX + s * 27, 187, 23, 21), { w: 4, ink: '#a8432f', t: false }); p.line([[CX - 5, 184], [CX + 5, 184]], { w: 4, ink: '#a8432f', t: false });
    nose(p, 208, 'button'); mouth(p, 228, m, 21, { lips: true });
  } },
  gym: { label: 'Rex', draw(p, m) {
    const f = '#b9773f', sh = '#935628';
    p.shape(smooth([[CX - 40, 190], [CX - 98, 208], [CX - 126, 262], [CX - 124, 402], [CX + 124, 402], [CX + 126, 262], [CX + 98, 208], [CX + 40, 190]]), { f, sh });
    p.shape(smooth([[CX - 62, 202], [CX - 38, 258], [CX, 274], [CX + 38, 258], [CX + 62, 202], [CX + 78, 300], [CX + 80, 402], [CX - 80, 402], [CX - 78, 300]]), { f: '#e2483d', sh: '#b52f2c' });
    for (const s of [-1, 1]) { p.line(smooth([[CX + s * 92, 300], [CX + s * 98, 340], [CX + s * 88, 382]], false), { w: 4 }); p.line(ell(CX + s * 104, 252, 17, 22, 0, s > 0 ? 3.4 : 5, s > 0 ? 5 : 6.1, 8), { w: 3 }); }
    p.c.fillStyle = '#fff6e6'; p.c.font = '900 30px sans-serif'; p.c.textAlign = 'center'; p.c.fillText('KALE', CX, 334); p.c.fillText('YEAH', CX, 364);
    p.shape(rr(CX - 40, 150, 80, 62, 12), { f, sh, d: [0, 16] }); ears(p, 134, 50, f, sh, 10);
    p.shape(smooth(mirror([[0, -54], [38, -52], [47, -26], [48, 18], [40, 44], [0, 50]]).map(([x, y]) => [CX + x, 132 + y])), { f, sh });
    p.shape(smooth([[CX - 48, 98], [CX - 40, 70], [CX, 58], [CX + 40, 70], [CX + 48, 98], [CX, 92]]), { f: '#2c1a14', w: 4 });
    p.shape(smooth([[CX - 50, 94], [CX, 87], [CX + 50, 94], [CX + 50, 110], [CX, 104], [CX - 50, 110]]), { f: '#fdf6e4', sh: '#d8cdb8', d: [0, -4], w: 3.4 });
    eyes(p, 129, m, { dx: 19, r: 10, pup: 5, brow: 8, browY: 5 }); nose(p, 146, 'button'); mouth(p, 160, m, 22);
  } },
  teen: { label: 'Milo', draw(p, m) {
    const f = '#f0c096', sh = '#d79a6e';
    p.shape(shoulders(262, 94, 40, 40), { f: '#f2b632', sh: '#cf8d1c' });
    p.shape(smooth([[CX - 66, 262], [CX - 40, 296], [CX, 306], [CX + 40, 296], [CX + 66, 262], [CX + 50, 236], [CX - 50, 236]]), { f: '#d99b22', sh: '#b57915' });
    for (const s of [-1, 1]) p.line(smooth([[CX + s * 16, 300], [CX + s * 20, 332], [CX + s * 15, 356]], false), { w: 5, ink: '#fff3d6' });
    p.shape(headPts(196, 60, 68, 1, 0.92), { f, sh });
    mouth(p, 236, m, 22); nose(p, 214, 'button'); eyes(p, 196, m, { dx: 25, r: 14, pup: 6, brow: 0.1 });
    p.shape(smooth([[CX - 76, 214], [CX - 82, 146], [CX - 42, 96], [CX + 20, 88], [CX + 72, 120], [CX + 78, 206], [CX + 58, 178], [CX + 48, 206], [CX + 26, 172], [CX + 8, 198], [CX - 18, 168], [CX - 44, 204], [CX - 56, 180]]), { f: '#6b3a22', sh: '#4e2816' });
    p.line(ell(CX, 170, 88, 92, 0, 3.35, 6.07, 24), { w: 11, ink: INK, t: false }); p.line(ell(CX, 170, 88, 92, 0, 3.37, 6.05, 24), { w: 5, ink: '#e8e3dc', t: false });
    for (const s of [-1, 1]) p.shape(rr(CX + s * 82 - 17, 162, 34, 60, 15), { f: '#e4574a', sh: '#b73b34', d: [-5, -5] });
  } },
  suit: { label: 'Ms. Park', draw(p, m) {
    const f = '#f1cda9', sh = '#d9a67e';
    p.shape(smooth([[CX - 50, 100], [CX, 68], [CX + 50, 100], [CX + 64, 180], [CX + 60, 236], [CX - 60, 236], [CX - 64, 180]]), { f: '#22181c', w: 4 });
    neck(p, 214, 60, f, sh, 17);
    p.shape(shoulders(254, 86, 24, 30), { f: '#2d3e63', sh: '#1f2b49' });
    p.shape([[CX - 22, 250], [CX + 22, 250], [CX, 326]], { f: '#fffaf0', w: 3 });
    for (const s of [-1, 1]) p.shape([[CX + s * 24, 246], [CX + s * 50, 268], [CX + s * 30, 296], [CX, 336]], { f: '#3b5080', sh: '#2d3e63', w: 3.4 });
    p.shape(headPts(166, 46, 72, 1, 0.82), { f, sh });
    p.shape(smooth([[CX - 54, 190], [CX - 54, 120], [CX - 20, 84], [CX + 26, 86], [CX + 56, 124], [CX + 54, 190], [CX + 42, 140], [CX - 14, 112], [CX - 40, 144]]), { f: '#2f2228', sh: '#1d1418' });
    eyes(p, 160, m, { dx: 20, r: 12, pup: 6, brow: 5, lid: '#c98d78' }); nose(p, 184, 'long'); mouth(p, 210, m, 18);
    p.shape(rr(CX + 45, 160, 12, 26, 5), { f: '#d9e4ec', w: 3 }); p.line(smooth([[CX + 50, 186], [CX + 44, 208], [CX + 24, 216]], false), { w: 3 });
  } },
  kid: { label: 'Pip', draw(p, m) {
    const f = '#8d5533', sh = '#6d3d22', body = shoulders(312, 62, 26, 24);
    p.shape(body, { f: '#fff4dd', w: 0 }); p.clip(body, () => { for (let y = 318; y < 390; y += 26) p.flat(rr(60, y, 190, 13, 2), '#3d9bb8'); }); p.shape(body, { f: null });
    p.shape(headPts(258, 66, 58, 1.02, 1.12), { f, sh }); ears(p, 262, 70, f, sh, 13);
    blush(p, 284, 46); eyes(p, 254, m, { dx: 28, r: 19, pup: 9, brow: 5 }); nose(p, 276, 'button'); mouth(p, 291, m, 24, { gap: true });
    p.shape(smooth([[CX - 66, 226], [CX - 54, 184], [CX, 166], [CX + 54, 184], [CX + 66, 226], [CX, 212]]), { f: '#e4483d', sh: '#b53030' });
    p.shape(smooth([[CX - 22, 214], [CX - 18, 178], [CX, 166], [CX + 18, 178], [CX + 22, 214], [CX, 211]]), { f: '#f5bf35', w: 3 });
    p.line([[CX, 168], [CX, 146]], { w: 4, t: false }); for (const s of [-1, 1]) p.shape(ell(CX + s * 23, 145 - s * 4, 24, 8, -0.15), { f: '#4db06a', sh: '#358650', d: [0, -3], w: 3 });
  } },
  beard: { label: 'Gus', draw(p, m) {
    const f = '#f2bf9b', sh = '#d99a74', b = shoulders(256, 112, 34, 40);
    p.shape(b, { f: '#a63c35', w: 0 }); p.clip(b, () => { for (let x = 30; x < 280; x += 34) p.flat(rr(x, 230, 12, 180, 1), 'rgba(40,18,20,.4)'); for (let y = 270; y < 390; y += 34) p.flat(rr(20, y, 270, 12, 1), 'rgba(40,18,20,.4)'); }); p.shape(b, { f: null });
    p.shape(headPts(178, 60, 64), { f, sh });
    p.shape(smooth([[CX - 64, 176], [CX - 42, 200], [CX, 198], [CX + 42, 200], [CX + 64, 176], [CX + 74, 248], [CX + 40, 312], [CX, 336], [CX - 40, 312], [CX - 74, 248]]), { f: '#b5622b', sh: '#8c4519' });
    for (const [x, y] of [[-34, 256], [-10, 284], [16, 270], [38, 246], [0, 306]]) p.line(smooth([[CX + x, y], [CX + x + 3, y + 12], [CX + x - 2, y + 24]], false), { w: 3 });
    eyes(p, 172, m, { dx: 24, r: 13, pup: 6, brow: 10, browCol: '#8c4519' }); nose(p, 196, 'bulb', f, sh); mouth(p, 222, m, 24);
    p.shape(smooth([[CX - 68, 146], [CX - 60, 92], [CX - 20, 58], [CX + 24, 58], [CX + 62, 94], [CX + 68, 146], [CX, 136]]), { f: '#4a6d5c', sh: '#345044' });
    p.shape(smooth([[CX - 72, 132], [CX, 118], [CX + 72, 132], [CX + 72, 156], [CX, 144], [CX - 72, 156]]), { f: '#5c8571', sh: '#466a59', d: [0, -6] });
    for (let i = -3; i <= 3; i++) p.line([[CX + i * 18, 126 + i * i], [CX + i * 18, 146 + i * i]], { w: 2.4, t: false });
  } },
  punk: { label: 'Vex', draw(p, m) {
    const f = '#eac8b2', sh = '#c99b85';
    p.shape([[CX - 14, 128], [CX - 46, 92], [CX - 30, 88], [CX - 40, 42], [CX - 16, 56], [CX - 8, 10], [CX + 12, 48], [CX + 30, 14], [CX + 30, 62], [CX + 52, 52], [CX + 36, 92], [CX + 20, 130]], { f: '#ef4f97', sh: '#b92e71', a: 2 });
    neck(p, 222, 54, f, sh, 19); p.shape(shoulders(262, 88, 26, 30), { f: '#59708f', sh: '#3f5270' });
    p.shape([[CX - 26, 258], [CX + 26, 258], [CX + 30, 400], [CX - 30, 400]], { f: '#1f1a20', w: 3.4 });
    p.shape(smooth([[CX - 24, 244], [CX, 252], [CX + 24, 244], [CX + 24, 260], [CX, 268], [CX - 24, 260]]), { f: '#1f1a20', w: 3 }); for (let i = -2; i <= 2; i++) p.shape([[CX + i * 10 - 4, 256], [CX + i * 10 + 4, 256], [CX + i * 10, 270]], { f: '#e5e8ec', w: 1.8, a: 0.4 });
    p.shape(headPts(182, 52, 60, 1, 0.86), { f, sh }); ears(p, 186, 54, f, sh, 11);
    p.flat(smooth([[CX - 50, 158], [CX - 40, 130], [CX, 122], [CX + 40, 130], [CX + 50, 158], [CX, 144]]), 'rgba(120,70,90,.35)');
    for (const s of [-1, 1]) p.flat(ell(CX + s * 23, 180, 19, 17), '#3a2a45'); eyes(p, 181, m, { dx: 23, r: 13, pup: 5, brow: 5, lid: '#3a2a45' });
    nose(p, 204, 'button'); p.line(ell(CX, 211, 6, 6, 0, 0, 3.1, 10), { w: 3, ink: '#8f97a3' }); mouth(p, 222, m, 19);
    for (let i = 0; i < 3; i++) p.line(ell(CX + 60, 192 + i * 8, 5, 5), { w: 2.4, ink: '#8f97a3' });
  } },
  farmer: { label: 'June', draw(p, m) {
    const f = '#d99a63', sh = '#b87643';
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.shape(ell(CX + s * (62 + i * 4), 218 + i * 26, 17 - i, 17), { f: '#8f4a22', sh: '#6b3315', d: [-4, -4] });
    p.shape(shoulders(260, 90, 34, 34), { f: '#f4e4c2', sh: '#d8c096' });
    p.shape(rr(CX - 48, 312, 96, 100, 8), { f: '#4d78a8', sh: '#365a85' }); for (const s of [-1, 1]) { p.shape([[CX + s * 46, 318], [CX + s * 30, 318], [CX + s * 44, 262], [CX + s * 60, 266]], { f: '#4d78a8', w: 3.4 }); p.shape(ell(CX + s * 37, 324, 6), { f: '#f5bf35', w: 2.4, a: 0.4 }); }
    p.shape(headPts(196, 58, 60), { f, sh }); blush(p, 218, 40); for (const [x, y] of [[-40, 208], [-33, 214], [-45, 216], [40, 208], [33, 214], [45, 216]]) p.flat(ell(CX + x, y, 2.4), '#8f4a22');
    eyes(p, 188, m, { dx: 24, r: 14, pup: 7, brow: 6, browCol: '#6b3315' }); nose(p, 207, 'button'); mouth(p, 224, m, 24);
    p.shape(smooth([[CX - 134, 154], [CX - 74, 128], [CX, 120], [CX + 74, 128], [CX + 134, 154], [CX + 66, 162], [CX, 158], [CX - 66, 162]]), { f: '#eec15a', sh: '#c8932f', d: [0, -9] });
    p.shape(smooth([[CX - 58, 140], [CX - 46, 86], [CX, 70], [CX + 46, 86], [CX + 58, 140], [CX, 132]]), { f: '#eec15a', sh: '#c8932f' }); p.shape(smooth([[CX - 56, 126], [CX, 116], [CX + 56, 126], [CX + 58, 142], [CX, 133], [CX - 58, 142]]), { f: '#c0392f', w: 3 });
  } },
  rabbit: { label: 'Harold', draw(p, m) {
    const w = '#f3eee6', ws = '#cfc6c4', f = '#e9b48c', sh = '#c98c62';
    for (const s of [-1, 1]) { p.shape(smooth([[CX + s * 22, 112], [CX + s * 14, 40], [CX + s * 36, 4], [CX + s * 58, 44], [CX + s * 52, 116]]), { f: w, sh: ws }); p.flat(smooth([[CX + s * 28, 100], [CX + s * 26, 46], [CX + s * 37, 22], [CX + s * 47, 48], [CX + s * 44, 100]]), '#eda5a5'); }
    p.shape(shoulders(256, 104, 44, 40), { f: w, sh: ws }); p.shape(smooth([[CX - 44, 400], [CX - 52, 330], [CX, 290], [CX + 52, 330], [CX + 44, 400]]), { f: '#fffaf2', w: 3 });
    p.shape(headPts(182, 82, 84, 1, 1.04), { f: w, sh: ws }); p.shape(headPts(194, 54, 54), { f, sh, w: 3.6 });
    eyes(p, 184, m, { dx: 22, r: 13, pup: 5, brow: 6, bags: '#b8764f', lid: sh }); nose(p, 203, 'bulb', '#eda5a5', '#d98080'); mouth(p, 222, m, 20);
    for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) p.line([[CX + s * 50, 208 + i * 6], [CX + s * 92, 204 + i * 13]], { w: 2.4 });
    p.shape([[CX - 26, 262], [CX, 272], [CX + 26, 262], [CX + 26, 290], [CX, 278], [CX - 26, 290]], { f: '#e4483d', sh: '#b53030', w: 3.2 });
  } },
  influ: { label: 'Bree', draw(p, m) {
    const f = '#a9673f', sh = '#834a29';
    p.shape(smooth([[CX, 78], [CX + 66, 98], [CX + 92, 168], [CX + 84, 232], [CX + 104, 296], [CX + 62, 330], [CX - 62, 330], [CX - 104, 296], [CX - 84, 232], [CX - 92, 168], [CX - 66, 98]]), { f: '#e6a43a', sh: '#b97a1f' });
    neck(p, 226, 50, f, sh, 17); p.shape(shoulders(268, 78, 30, 26), { f: '#ff8f7b', sh: '#dc6455' });
    p.shape(headPts(186, 55, 64, 1.02, 0.84), { f, sh });
    p.shape(smooth([[CX - 60, 194], [CX - 62, 130], [CX - 14, 94], [CX + 44, 104], [CX + 64, 150], [CX + 60, 198], [CX + 44, 152], [CX, 128], [CX - 38, 154]]), { f: '#f4b94d', sh: '#d1932f' });
    eyes(p, 184, m, { dx: 24, r: 15, pup: 8, brow: 5, browCol: '#6b3a1a', lid: '#7b4a8f' }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.line([[CX + s * (34 + i * 3), 172 + i * 4], [CX + s * (43 + i * 4), 164 + i * 5]], { w: 2.6 });
    nose(p, 206, 'button'); mouth(p, 224, m, 23);
    for (const s of [-1, 1]) p.shape(ell(CX + s * 26, 114, 25, 18, s * 0.1), { f: '#3d3350', sh: '#251e36', hi: { e: [CX + s * 26 - 8, 108, 8, 5] } });
    p.shape(rr(CX + 78, 236, 50, 92, 9), { f: '#2a2430', w: 4 }); p.shape(rr(CX + 84, 244, 16, 16, 5), { f: '#7f8aa0', w: 2.4 });
    p.shape(smooth([[CX + 70, 330], [CX + 74, 296], [CX + 96, 290], [CX + 130, 292], [CX + 128, 318], [CX + 116, 400], [CX + 74, 400]]), { f, sh });
  } },
  stranger: { label: 'The Stranger', draw(p, m) {
    const f = '#cf9a72', sh = '#a87250';
    p.shape(shoulders(248, 112, 34, 44), { f: '#8a7350', sh: '#645137' });
    p.shape(headPts(186, 54, 72, 0.96, 0.94), { f, sh });
    nose(p, 204, 'hook', f, sh); mouth(p, 232, m, 18);
    for (const s of [-1, 1]) p.shape(rr(CX + s * 28 - 24, 162, 48, 32, 10), { f: '#1d1a24', w: 4, hi: { e: [CX + s * 28 - 10, 168, 14, 5, -0.4], c: 'rgba(170,200,255,.5)' } }); p.line([[CX - 6, 172], [CX + 6, 172]], { w: 6, t: false });
    if (m !== 'ok') for (const s of [-1, 1]) p.line([[CX + s * 12, m === 'mad' ? 156 : 146], [CX + s * 46, m === 'mad' ? 146 : 148]], { w: 7, ink: '#b9b2ae' });
    for (const s of [-1, 1]) p.shape([[CX + s * 14, 290], [CX + s * 40, 226], [CX + s * 84, 204], [CX + s * 96, 262], [CX + s * 40, 330]], { f: '#a08860', sh: '#7a6544' });
    p.shape(smooth([[CX - 116, 146], [CX - 62, 126], [CX, 134], [CX + 62, 126], [CX + 116, 146], [CX + 58, 158], [CX, 154], [CX - 58, 158]]), { f: '#4d3f33', sh: '#33291f', d: [0, -8] });
    p.shape(smooth([[CX - 62, 136], [CX - 54, 78], [CX - 24, 62], [CX, 74], [CX + 24, 62], [CX + 54, 78], [CX + 62, 136], [CX, 142]]), { f: '#5d4d3f', sh: '#3f3328' }); p.shape(smooth([[CX - 61, 118], [CX, 126], [CX + 61, 118], [CX + 62, 137], [CX, 143], [CX - 62, 137]]), { f: '#23201e', w: 3 });
  } },
  inspector: { label: 'Inspector', draw(p, m) {
    const f = '#eec0a0', sh = '#cf9474';
    p.shape(shoulders(258, 92, 26, 34), { f: '#7d8278', sh: '#5d6259' }); p.shape([[CX - 20, 254], [CX + 20, 254], [CX, 322]], { f: '#fffaf0', w: 3 }); p.shape([[CX - 9, 266], [CX + 9, 266], [CX + 12, 320], [CX, 334], [CX - 12, 320]], { f: '#3b7f86', sh: '#285a60', w: 3 });
    p.shape(headPts(186, 62, 66, 0.86, 1.14), { f, sh }); ears(p, 188, 60, f, sh, 11);
    eyes(p, 176, m === 'ok' ? 'mad' : m, { dx: 20, r: 10, pup: 5, brow: 7 }); nose(p, 200, 'bulb', '#e79a86', '#c97766'); mouth(p, 232, m, 16);
    p.shape(smooth([[CX, 212], [CX + 26, 208], [CX + 44, 220], [CX + 20, 228], [CX, 220], [CX - 20, 228], [CX - 44, 220], [CX - 26, 208]]), { f: '#4a2f22', w: 3 });
    p.shape(smooth([[CX - 78, 144], [CX, 130], [CX + 78, 144], [CX + 66, 156], [CX, 150], [CX - 66, 156]]), { f: '#34303a', sh: '#201d26', d: [0, -5] }); p.shape(ell(CX, 142, 52, 58, 0, Math.PI, TAU), { f: '#34303a', sh: '#201d26' });
    p.shape(rr(CX + 48, 286, 78, 104, 6), { f: '#a5713f', sh: '#7f5229' }); p.shape(rr(CX + 56, 300, 62, 90, 3), { f: '#fffaf0', w: 2.6 }); for (let i = 0; i < 5; i++) p.line([[CX + 64, 316 + i * 14], [CX + 108 - i * 5, 316 + i * 14]], { w: 2.6, ink: '#b3402f' });
  } },
  dev: { label: 'Dev', draw(p, m) {
    const f = '#e3ad85', sh = '#c08560';
    p.shape(smooth([[CX - 78, 196], [CX - 92, 134], [CX - 60, 82], [CX, 62], [CX + 58, 78], [CX + 92, 130], [CX + 80, 196]]), { f: '#2b262f', sh: '#19161c' });
    p.shape(shoulders(262, 100, 38, 42), { f: '#5b8f4e', sh: '#40703a' });
    p.shape(smooth([[CX - 64, 266], [CX - 34, 300], [CX, 308], [CX + 34, 300], [CX + 64, 266], [CX + 44, 238], [CX - 44, 238]]), { f: '#4a7a40', sh: '#345c2e' });
    p.shape(headPts(188, 62, 68, 1, 0.94), { f, sh }); ears(p, 194, 64, f, sh, 12);
    eyes(p, 188, m, { dx: 26, r: 18, pup: 6, brow: 7, bags: '#a56d6d', lid: sh }); nose(p, 212, 'long'); mouth(p, 236, m, 25);
    for (const [x, y] of [[-16, 252], [-6, 256], [6, 255], [17, 251], [0, 262]]) p.line([[CX + x, y], [CX + x + 1, y + 4]], { w: 1.8 });
    p.shape(smooth([[CX - 74, 178], [CX - 84, 110], [CX - 52, 74], [CX - 38, 48], [CX - 18, 70], [CX + 6, 42], [CX + 20, 70], [CX + 52, 56], [CX + 54, 84], [CX + 84, 116], [CX + 72, 176], [CX + 56, 138], [CX + 34, 158], [CX + 16, 126], [CX - 10, 154], [CX - 30, 128], [CX - 52, 152]]), { f: '#39333d', sh: '#231f27' });
    p.shape(rr(CX - 128, 300, 58, 62, 8), { f: '#fdf6e4', sh: '#d8cdb8' }); p.line(ell(CX - 130, 330, 13, 17, 0, 1.4, 4.9, 14), { w: 6 }); p.line(smooth([[CX - 108, 290], [CX - 114, 276], [CX - 102, 266], [CX - 108, 252]], false), { w: 3, ink: '#cbbfae' });
    p.shape(smooth([[CX - 98, 400], [CX - 94, 336], [CX - 78, 318], [CX - 60, 324], [CX - 58, 348], [CX - 54, 400]]), { f: '#5b8f4e', sh: '#40703a' }); p.shape(ell(CX - 78, 332, 19, 15), { f, sh, d: [-3, -4], w: 3.4 });
  } },
  blaine: { label: 'Blaine', draw(p, m) {
    const f = '#f6cfae', sh = '#dda37e', M = m === 'ok' ? 'happy' : m;
    neck(p, 214, 60, f, sh, 25); p.shape(smooth([[CX - 40, 252], [CX + 40, 252], [CX + 128, 268], [CX + 132, 320], [CX + 112, 400], [CX - 112, 400], [CX - 132, 320], [CX - 128, 268]]), { f: '#1fa3a3', sh: '#14797d' });
    p.shape([[CX - 24, 250], [CX + 24, 250], [CX, 336]], { f: '#fff', w: 3 }); p.shape([[CX - 10, 264], [CX + 10, 264], [CX + 13, 326], [CX, 342], [CX - 13, 326]], { f: '#d6f3ee', sh: '#9fd8d2', w: 3 });
    for (const s of [-1, 1]) p.shape([[CX + s * 26, 246], [CX + s * 62, 262], [CX + s * 36, 300], [CX, 350]], { f: '#35bdb9', sh: '#1fa3a3', w: 3.4 });
    p.shape(rr(CX + 56, 304, 44, 22, 4), { f: '#fff', w: 2.8 }); p.line([[CX + 63, 315], [CX + 92, 315]], { w: 3, ink: '#1fa3a3' });
    p.shape(smooth(mirror([[0, -70], [44, -62], [56, -20], [62, 30], [40, 66], [0, 74]]).map(([x, y]) => [CX + x, 176 + y])), { f, sh });
    eyes(p, 162, M, { dx: 23, r: 13, pup: 5, col: '#1a7f86', brow: 7, browCol: '#c98f2d' }); nose(p, 188, 'long');
    const grin = () => { const g = smooth([[CX - 44, 204], [CX, 214], [CX + 44, 204], [CX + 34, 230], [CX, 240], [CX - 34, 230]]); p.shape(g, { f: '#fff', w: 4 }); p.clip(g, () => { for (let i = -4; i <= 4; i++) p.line([[CX + i * 10, 200], [CX + i * 9, 244]], { w: 1.8, t: false }); }); if (m === 'mad') p.line(smooth([[CX - 36, 222], [CX - 12, 226], [CX + 12, 220], [CX + 36, 224]], false), { w: 3.6 }); }; pose && pose.mouth ? instead(p, grin, () => talking(p, 216, M, 36, {}, pose.mouth)) : grin();
    p.shape(smooth([[CX - 60, 154], [CX - 66, 108], [CX - 36, 76], [CX + 30, 66], [CX + 78, 88], [CX + 60, 156], [CX + 50, 122], [CX, 118], [CX - 46, 128]]), { f: '#f5cf5e', sh: '#d19f2e', hi: { e: [CX + 10, 88, 30, 6, -0.1] } });
  } },
  crispin: { label: 'Sir Crispin', draw(p, m) {
    const c = '#e0a14c', s = '#b67628';
    p.line([[CX + 104, 392], [CX + 126, 150]], { w: 21, t: false }); p.line([[CX + 104, 392], [CX + 126, 150]], { w: 14, ink: '#d9954a', t: false }); for (let i = 0; i < 6; i++) p.line([[CX + 104 + i * 3.5, 356 - i * 38], [CX + 116 + i * 3.4, 348 - i * 38]], { w: 3 }); p.shape(rr(CX + 82, 322, 52, 14, 5), { f: '#c4ccd4', sh: '#8f9aa8' });
    p.shape([[CX - 88, 166], [CX + 58, 150], [CX + 88, 176], [CX + 84, 400], [CX - 84, 400]], { f: c, sh: s, a: 2.6 });
    p.flat([[CX - 80, 172], [CX + 54, 157], [CX + 76, 176], [CX - 60, 190]], '#f3c67c');
    for (const [x, y, r] of [[-56, 352, 8], [46, 330, 10], [-30, 372, 6], [62, 372, 6], [-64, 282, 7], [24, 372, 7], [66, 272, 7]]) p.shape(ell(CX + x, y, r, r * 0.8), { f: s, w: 2.6 });
    eyes(p, 238, m, { dx: 28, r: 20, pup: 8, brow: 9 }); mouth(p, 286, m, 32);
    p.shape(smooth([[CX - 10, 96], [CX - 44, 60], [CX - 26, 44], [CX - 34, 14], [CX, 24], [CX + 22, 4], [CX + 30, 36], [CX + 56, 40], [CX + 34, 66], [CX + 12, 100]]), { f: '#8fd05f', sh: '#5da53c', a: 2.4 });
    p.shape(smooth([[CX - 92, 200], [CX - 88, 124], [CX - 40, 90], [CX + 40, 88], [CX + 88, 122], [CX + 94, 200], [CX + 58, 190], [CX, 200], [CX - 58, 192]]), { f: '#d3dbe2', sh: '#97a3b2', hi: { e: [CX - 44, 122, 22, 9, -0.6] } }); p.line([[CX - 72, 170], [CX + 72, 168]], { w: 5, t: false }); for (const q of [-1, 1]) p.shape(ell(CX + q * 80, 182, 9), { f: '#35bdb9', w: 3 });
    p.shape(ell(CX + 100, 352, 26, 23), { f: c, sh: s }); p.shape(rr(CX - 142, 270, 74, 92, 26), { f: '#1fa3a3', sh: '#14797d' }); p.shape(smooth([[CX - 106, 346], [CX - 126, 316], [CX - 106, 284], [CX - 86, 316]]), { f: '#d6f3ee', w: 3 });
  } },
  cobb: { label: 'Cobb', draw(p, m) {
    const f = '#cf9a72', sh = '#a87250', h = '#e9e5e2', hs = '#b9b2ae';
    p.shape(smooth([[CX - 62, 236], [CX - 82, 160], [CX - 60, 90], [CX, 66], [CX + 60, 88], [CX + 84, 160], [CX + 66, 240]]), { f: h, sh: hs });
    neck(p, 226, 50, f, sh, 22); p.shape(shoulders(256, 110, 32, 40), { f: '#4a77a6', sh: '#345a84' });
    p.shape([[CX - 30, 252], [CX + 30, 252], [CX + 18, 400], [CX - 18, 400]], { f: '#f6e6c8', w: 3 }); for (const s of [-1, 1]) { p.shape([[CX + s * 28, 246], [CX + s * 66, 262], [CX + s * 48, 304], [CX + s * 18, 296]], { f: '#6794c2', sh: '#4a77a6', w: 3.4 }); p.line([[CX + s * 60, 316], [CX + s * 96, 316]], { w: 2.6, ink: '#f0c050', t: false }); }
    p.shape(smooth([[CX - 92, 330], [CX - 48, 330], [CX - 54, 356], [CX - 70, 364], [CX - 86, 356]]), { f: '#f0c050', sh: '#c8932f', w: 3 }); p.shape(smooth([[CX - 86, 330], [CX - 78, 316], [CX - 68, 322], [CX - 58, 314], [CX - 52, 330]]), { f: '#8fd05f', w: 2.6 });
    p.shape(headPts(186, 54, 72, 0.96, 0.94), { f, sh });
    for (const s of [-1, 1]) p.line(ell(CX + s * 28, 196, 24, 14, 0, s > 0 ? 0.2 : 1.7, s > 0 ? 1.4 : 2.9, 8), { w: 2.6, ink: sh });
    eyes(p, 180, m, { dx: 24, r: 14, pup: 7, col: '#2e5e4e', brow: 9, browCol: hs }); nose(p, 206, 'hook', f, sh); mouth(p, 234, m, 22);
    p.shape(smooth([[CX - 64, 172], [CX - 70, 104], [CX - 26, 58], [CX + 38, 56], [CX + 78, 100], [CX + 66, 172], [CX + 50, 122], [CX + 6, 112], [CX - 30, 128], [CX - 48, 146]]), { f: h, sh: hs }); p.line(smooth([[CX - 40, 112], [CX, 84], [CX + 46, 92]], false), { w: 3, ink: hs });
  } },
};
const MOODS = ['happy', 'ok', 'mad'];
for (const id in PEOPLE) for (const m of MOODS) def(`${id}_${m}`, 300, 380, `${PEOPLE[id].label}, bust, ${m === 'ok' ? 'neutral' : m === 'mad' ? 'angry' : 'happy'}, cut off at the bottom edge`, p => PEOPLE[id].draw(p, m));

// ==== Food ================================================================================
function frill(cx, cy, rx, ry, bumps, depth, rnd, rot = 0) { const o = []; for (let i = 0; i < bumps * 2; i++) { const a = i / (bumps * 2) * TAU, k = i % 2 ? 1 - depth * (0.7 + rnd() * 0.6) : 1, x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k; o.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]); } return smooth(o); }
const seeds = (p, l, f) => l.forEach(([x, y, r = 3, k = 1.5]) => p.flat(ell(x, y, r, r * k, x), f));

// raw: whole on the board, 420 x 190; cut left to right
// The two meats, in one shape for raw, cooked and burnt
function BIRD(p, f, sh, mark) {
  p.shape(smooth([[20, 110], [44, 58], [130, 34], [260, 40], [360, 66], [404, 108], [360, 144], [240, 160], [110, 158], [44, 146]]), { f, sh, d: [-4, -14] });
  if (mark) for (let i = 0; i < 6; i++) p.line([[70 + i * 50, 140 - i * 2], [116 + i * 48, 58 + i * 5]], { w: 9, ink: mark });
}
function STEAK(p, f, sh, fat, mark) {
  p.shape(smooth([[18, 92], [48, 44], [140, 24], [236, 40], [318, 30], [392, 62], [404, 112], [350, 156], [230, 150], [120, 172], [44, 146]]), { f: fat, sh, d: [-3, -10] });
  p.shape(smooth([[42, 92], [66, 58], [142, 42], [234, 56], [316, 46], [374, 72], [384, 108], [342, 138], [228, 132], [122, 152], [62, 132]]), { f, w: 3 });
  p.line(smooth([[150, 60], [176, 90], [166, 132]], false), { w: 7, ink: fat }); if (mark) for (let i = 0; i < 6; i++) p.line([[72 + i * 50, 134 - i * 3], [112 + i * 48, 62 + i * 2]], { w: 9, ink: mark });
}
const RAW = {
  lettuce(p) {
    p.shape(frill(214, 95, 192, 82, 15, 0.13, p.r), { f: '#7cc24f', sh: '#549a35', d: [-4, -12], a: 2.4 });
    p.shape(frill(200, 98, 158, 58, 13, 0.13, p.r), { f: '#a5da6d', sh: '#7cc24f', d: [-4, -9], w: 3, a: 2 }); p.shape(smooth([[26, 80], [110, 84], [270, 92], [360, 96], [270, 104], [110, 112], [26, 114]]), { f: '#eef6c9', sh: '#cde59a', w: 3 });
    for (let i = 0; i < 6; i++) { p.line([[110 + i * 38, 86], [134 + i * 38, 56]], { w: 2.8, ink: '#549a35' }); p.line([[110 + i * 38, 110], [134 + i * 38, 140]], { w: 2.8, ink: '#549a35' }); }
  },
  tomato(p) {
    for (const x of [118, 300]) { p.shape(smooth([[x, 28], [x + 56, 22], [x + 92, 66], [x + 86, 124], [x + 40, 166], [x - 40, 166], [x - 86, 124], [x - 92, 66], [x - 56, 22]]), { f: '#e8483a', sh: '#b92d2b', d: [-10, -10], hi: { e: [x - 42, 62, 22, 13, -0.6] } }); p.shape([[x, 40], [x - 34, 26], [x - 14, 22], [x - 10, 4], [x + 8, 18], [x + 34, 10], [x + 20, 28], [x + 38, 42], [x + 8, 36]], { f: '#5da53c', sh: '#43802b', d: [-2, -4], w: 3 }); }
  },
  cucumber(p) {
    p.shape(smooth([[18, 98], [40, 62], [120, 50], [300, 48], [384, 64], [404, 96], [384, 128], [300, 144], [120, 142], [40, 132]]), { f: '#4fa14a', sh: '#2f7736', d: [-3, -20], hi: { e: [180, 70, 120, 6] } });
    for (let i = 0; i < 4; i++) p.line([[60 + i * 8, 84 + i * 14], [360 - i * 8, 82 + i * 14]], { w: 3, ink: '#8fce6e' });
  },
  crouton(p) {
    p.shape(smooth([[12, 100], [34, 58], [120, 42], [300, 40], [390, 62], [408, 100], [386, 138], [300, 152], [120, 150], [32, 136]]), { f: '#dd9a4a', sh: '#b46d26', d: [-3, -16] });
    for (let i = 0; i < 6; i++) p.shape(smooth([[70 + i * 52, 62], [92 + i * 52, 70], [82 + i * 52, 112], [60 + i * 52, 118], [66 + i * 52, 92]]), { f: '#f8dda6', w: 3 });
  },
  carrot(p) {
    p.shape(smooth([[352, 72], [400, 30], [382, 66], [418, 58], [392, 90], [418, 112], [386, 112], [396, 146], [352, 122]]), { f: '#5da53c', sh: '#43802b' });
    p.shape(smooth([[8, 104], [70, 80], [220, 58], [338, 48], [372, 72], [374, 122], [338, 148], [220, 140], [70, 120]]), { f: '#f08a2c', sh: '#c9631a', d: [-3, -16], hi: { e: [250, 76, 74, 6, -0.06] } });
    for (const [x, y] of [[90, 90], [150, 108], [210, 76], [270, 118], [310, 78]]) p.line([[x, y], [x + 7, y + 18]], { w: 3, ink: '#b3520f' });
  },
  avocado(p) {
    p.shape(smooth([[24, 96], [60, 60], [160, 44], [270, 26], [366, 50], [392, 98], [364, 146], [270, 168], [160, 150], [60, 132]]), { f: '#476d31', sh: '#2f4c22', d: [-3, -10] });
    p.shape(smooth([[44, 96], [74, 72], [168, 60], [270, 42], [352, 62], [374, 98], [352, 134], [270, 152], [168, 134], [74, 120]]), { f: '#e6ea93', sh: '#b9d062', d: [2, 2], w: 3 }); p.shape(ell(282, 97, 48, 42), { f: '#9a5a2c', sh: '#6f3c1a', hi: { e: [266, 80, 14, 9, -0.5] } });
  },
  feta(p) {
    p.shape([[40, 74], [330, 44], [388, 70], [380, 146], [90, 168], [44, 142]], { f: '#fffdf4', sh: '#dcdccf', d: [-6, -14], a: 2.4 }); p.line([[44, 78], [94, 100], [388, 72]], { w: 3 }); p.line([[94, 100], [92, 164]], { w: 3 });
    for (const [x, y, r] of [[150, 126, 9], [210, 112, 6], [260, 138, 8], [320, 108, 7], [180, 80, 7], [280, 70, 6]]) p.shape(ell(x, y, r, r * 0.7), { f: '#dcdccf', w: 2.2 });
  },
  onion(p) {
    for (const x of [112, 304]) { p.shape(smooth([[x - 98, 96], [x - 72, 42], [x, 22], [x + 62, 40], [x + 86, 84], [x + 106, 96], [x + 86, 110], [x + 62, 152], [x, 170], [x - 72, 150]]), { f: '#b04a86', sh: '#7f2c5f', d: [-4, -12], hi: { e: [x - 30, 56, 24, 10, -0.4] } }); for (const k of [-34, -12, 12, 34]) p.line(smooth([[x - 90, 96], [x, 96 + k * 1.9], [x + 88, 97]], false), { w: 2.6, ink: '#e09cc3' }); }
  },
  chicken(p) { BIRD(p, '#e3a45a', '#b87431', '#7b4018'); },
  steak(p) { STEAK(p, '#8a4a2c', '#5e2d1a', '#f0d9b0', '#3b1a10'); },
  kale(p) {
    p.shape(frill(224, 94, 184, 84, 22, 0.24, p.r), { f: '#3f7f4a', sh: '#275a35', d: [-4, -12], a: 3 }); p.shape(frill(220, 95, 146, 56, 19, 0.24, p.r), { f: '#5a9c5a', sh: '#3f7f4a', w: 3, a: 2.5 });
    p.shape(smooth([[10, 86], [140, 88], [340, 95], [140, 104], [10, 108]]), { f: '#c9e0a5', w: 3 }); for (let i = 0; i < 6; i++) { p.line([[110 + i * 36, 90], [130 + i * 36, 56]], { w: 2.8, ink: '#c9e0a5' }); p.line([[110 + i * 36, 102], [130 + i * 36, 136]], { w: 2.8, ink: '#c9e0a5' }); }
  },
  egg(p) { for (const x of [86, 210, 334]) p.shape(smooth([[x - 58, 100], [x - 44, 54], [x, 34], [x + 44, 54], [x + 58, 100], [x + 42, 146], [x, 160], [x - 42, 146]]), { f: '#fffaf0', sh: '#dccfc6', d: [-8, -10], hi: { e: [x - 18, 72, 12, 8, -0.5], c: '#fff' } }); },
  strawberry(p) { for (const x of [80, 208, 336]) { p.shape(smooth([[x - 54, 62], [x, 46], [x + 54, 62], [x + 46, 116], [x, 176], [x - 46, 116]]), { f: '#ea3f4d', sh: '#b62239', d: [-7, -8] }); seeds(p, [[x - 26, 80], [x, 74], [x + 26, 82], [x - 14, 104], [x + 14, 106], [x - 28, 110], [x, 132], [x + 28, 112]], '#ffe08a'); p.shape([[x, 58], [x - 44, 60], [x - 24, 44], [x - 30, 24], [x, 38], [x + 28, 22], [x + 24, 44], [x + 46, 58]], { f: '#5da53c', sh: '#43802b', w: 3 }); } },
};
// piece: a handful, 120 x 90, for the bins, the bowl and the order
const PIECE = {
  lettuce(p) { for (const [x, y, r, c, s] of [[42, 38, 0.2, '#7cc24f', '#549a35'], [82, 40, -0.4, '#a5da6d', '#7cc24f'], [60, 56, 0.1, '#8fd05f', '#5da53c']]) { p.shape(frill(x, y, 33, 24, 8, 0.2, p.r, r), { f: c, sh: s, d: [-2, -5], w: 3.2 }); p.line([[x - 20, y + 5], [x + 18, y - 3]], { w: 2.8, ink: '#eef6c9' }); } },
  tomato(p) { for (const [x, y, r] of [[38, 40, -0.4], [80, 36, 0.5], [60, 62, 0.05]]) { p.shape(ell(x, y, 25, 21, r), { f: '#e8483a', sh: '#b92d2b', d: [-2, -4], w: 3.2 }); for (const s of [-1, 1]) p.shape(ell(x + s * 10, y, 6.5, 10, r), { f: '#f9917a', w: 0 }); seeds(p, [[x - 10, y - 2, 1.8], [x - 9, y + 4, 1.8], [x + 10, y - 3, 1.8], [x + 11, y + 4, 1.8]], '#ffe08a'); } },
  cucumber(p) { for (const [x, y] of [[38, 36], [82, 38], [60, 60]]) { p.shape(ell(x, y, 26, 22), { f: '#3b8b3f', w: 3.2 }); p.flat(ell(x, y, 20, 17), '#d6efb0'); seeds(p, [0, 1, 2, 3, 4].map(i => [x + Math.cos(i * 1.257) * 9, y + Math.sin(i * 1.257) * 8, 2, 1.5]), '#8fbf62'); } },
  crouton(p) { for (const [x, y] of [[34, 40], [80, 36], [58, 62]]) { p.shape([[x - 20, y - 8], [x + 4, y - 18], [x + 22, y - 9], [x + 21, y + 12], [x - 1, y + 20], [x - 19, y + 11]], { f: '#dd9a4a', sh: '#b46d26', w: 3.2 }); p.flat([[x - 16, y - 7], [x + 4, y - 14], [x + 17, y - 8], [x - 1, y + 1]], '#f8dda6'); } },
  carrot(p) { for (const [x, y] of [[36, 38], [80, 34], [60, 60], [98, 60]]) { p.shape(ell(x, y, 21, 17, x), { f: '#f08a2c', sh: '#c9631a', d: [-2, -4], w: 3.2 }); p.line(ell(x, y, 9, 7, x), { w: 2.4, ink: '#ffc37d', t: false }); } },
  avocado(p) { for (const [x, y, r] of [[48, 32, -0.25], [58, 48, -0.12], [66, 65, 0]]) { p.shape(smooth([[x - 38, y - 4], [x - 10, y - 17], [x + 24, y - 13], [x + 40, y + 5], [x + 16, y + 1], [x - 10, y + 2]].map(([a, b]) => [x + (a - x) * Math.cos(r) - (b - y) * Math.sin(r), y + (a - x) * Math.sin(r) + (b - y) * Math.cos(r)])), { f: '#dfe786', sh: '#8db347', d: [1, 4], w: 3.2 }); } },
  feta(p) { for (const [x, y, r] of [[34, 36, 16], [66, 30, 14], [90, 50, 16], [54, 60, 17], [80, 72, 10], [26, 62, 10]]) p.shape([[x - r, y - r * 0.4], [x - r * 0.2, y - r], [x + r, y - r * 0.5], [x + r * 0.8, y + r * 0.7], [x - r * 0.3, y + r], [x - r, y + r * 0.4]], { f: '#fffdf4', sh: '#d5d6c9', d: [-2, -4], w: 3 }); },
  onion(p) { for (const [x, y, r] of [[40, 38, 0.2], [80, 40, -0.3], [58, 60, 0]]) { p.line(ell(x, y, 26, 18, r), { w: 12, t: false }); p.line(ell(x, y, 26, 18, r), { w: 6.5, ink: '#c869a0', t: false }); p.line(ell(x, y, 21, 14, r), { w: 2.4, ink: '#f6e1ee', t: false }); } },
  chicken(p) { for (const [x, y] of [[56, 28], [64, 48], [56, 68]]) { p.shape(smooth([[x - 44, y + 2], [x - 26, y - 11], [x + 30, y - 11], [x + 46, y], [x + 28, y + 11], [x - 28, y + 11]]), { f: '#f0c285', sh: '#c68642', d: [-1, -5], w: 3.2 }); for (const k of [-20, 2, 24]) p.line([[x + k - 5, y + 8], [x + k + 5, y - 8]], { w: 4.5, ink: '#7b4018' }); } },
  steak(p) { for (const [x, y] of [[54, 27], [66, 48], [54, 69]]) { p.shape(smooth([[x - 42, y + 1], [x - 26, y - 12], [x + 28, y - 12], [x + 44, y + 1], [x + 26, y + 12], [x - 28, y + 12]]), { f: '#7a3d24', sh: '#532716', d: [-1, -5], w: 3.2 }); p.shape(smooth([[x - 32, y + 1], [x - 20, y - 6], [x + 22, y - 6], [x + 33, y + 1], [x + 20, y + 6], [x - 22, y + 6]]), { f: '#d9696a', w: 0 }); } },
  kale(p) { for (const [x, y, r] of [[42, 38, 0.5], [82, 38, -0.5], [60, 58, 0]]) { p.shape(frill(x, y, 34, 25, 11, 0.32, p.r, r), { f: '#3f7f4a', sh: '#275a35', d: [-2, -5], w: 3.2 }); p.line([[x - 20, y + 8 * Math.sign(r)], [x + 18, y - 4]], { w: 3, ink: '#c9e0a5' }); } },
  egg(p) { for (const [x, y, r] of [[40, 40, -0.3], [80, 48, 0.3]]) { p.shape(ell(x, y, 31, 25, r), { f: '#fffaf0', sh: '#dccfc6', d: [-3, -4], w: 3.2 }); p.shape(ell(x + 2, y, 15, 13), { f: '#f7b52e', sh: '#dc8d1b', d: [-2, -3], w: 2 }); } },
  strawberry(p) { for (const [x, y, r] of [[38, 40, -0.4], [80, 38, 0.4], [60, 62, 0]]) { const q = smooth([[-22, -10], [0, -18], [22, -10], [15, 10], [0, 22], [-15, 10]].map(([a, b]) => [x + a * Math.cos(r) - b * Math.sin(r), y + a * Math.sin(r) + b * Math.cos(r)])); p.shape(q, { f: '#ea3f4d', sh: '#b62239', d: [-2, -4], w: 3.2 }); p.flat(ell(x, y, 9, 11, r), '#f9b3ae'); } },
};
const FOOD = { lettuce: 'lettuce', tomato: 'tomato', cucumber: 'cucumber', crouton: 'croutons (a baguette when whole)', carrot: 'carrot', avocado: 'avocado', feta: 'feta', onion: 'red onion', chicken: 'grilled chicken', steak: 'grilled steak', kale: 'kale', egg: 'boiled egg', strawberry: 'strawberry' };
for (const k in RAW) { def('raw_' + k, 420, 190, `${FOOD[k]}, whole, lying left to right`, RAW[k]); def('piece_' + k, 120, 90, `${FOOD[k]}, a small handful of cut pieces`, PIECE[k]); }

function bottle(p, body, bs, lab, cap, glass) {
  p.shape([[52, 6], [68, 6], [70, 44], [50, 44]], { f: cap, w: 3.4 }); p.shape(smooth([[44, 44], [76, 44], [96, 74], [98, 190], [88, 202], [32, 202], [22, 190], [24, 74]]), { f: body, sh: bs, d: [-8, -4], hi: { e: [38, 100, 6, 34] } });
  if (glass) p.clip(rr(26, 60, 68, 140, 10), () => p.flat([[20, 150], [100, 146], [100, 206], [20, 206]], glass));
  p.shape(rr(28, 100, 64, 56, 7), { f: '#fffaf0', w: 3 }); lab();
}
def('bottle_ranch', 120, 210, 'ranch dressing, a squeeze bottle', p => bottle(p, '#f7f3ea', '#d5cfc6', () => { p.shape(smooth([[44, 140], [40, 118], [54, 110], [60, 118], [68, 108], [80, 118], [76, 142], [60, 146]]), { f: '#5b9bd0', w: 2.6 }); }, '#5b9bd0'));
def('bottle_vinaigrette', 120, 210, 'vinaigrette, a glass bottle of oil and vinegar', p => bottle(p, '#f0cf6a', '#d3a637', () => { p.shape(smooth([[60, 108], [74, 130], [60, 146], [46, 130]]), { f: '#8a3a5a', w: 2.6 }); }, '#7a5230', '#8a3a4a'));
for (const [k, a, b, n] of [['ranch', '#fffdf6', '#d8d2c4', 'ranch'], ['vinaigrette', '#e9b93c', '#a86a1e', 'vinaigrette']]) {
  def('drizzle_' + k, 200, 90, `${n} drizzled in a zigzag, to lie on top of a bowl`, p => { const z = []; for (let i = 0; i < 9; i++) z.push([18 + i * 20.5, i % 2 ? 66 - Math.abs(i - 4) * 4 : 22 + Math.abs(i - 4) * 4]); const s = smooth(z, false); p.line(s, { w: 15, t: false }); p.line(s, { w: 9.5, ink: a, t: false }); p.line(s.map(([x, y]) => [x + 1, y + 3]), { w: 2, ink: b, t: false }); });
  def('piece_' + k, 120, 90, `${n}, a small splash, for the order bubble`, p => p.shape(smooth([[60, 10], [82, 44], [76, 72], [44, 72], [38, 44]]), { f: a, sh: b, d: [-5, -5], hi: { e: [52, 50, 5, 10] } }));
}

def('grill_chicken_raw', 420, 190, 'chicken, raw, as it goes on the grill (same outline as raw_chicken, which is the cooked one)', p => BIRD(p, '#f6c3b4', '#e09a8c'));
def('grill_chicken_burnt', 420, 190, 'chicken, burnt (same outline as raw_chicken)', p => BIRD(p, '#4a332a', '#2c1d18', '#1a100d'));
def('grill_steak_raw', 420, 190, 'steak, raw, as it goes on the grill (same outline as raw_steak, which is the cooked one)', p => STEAK(p, '#d2403f', '#a92c33', '#ffe9dc'));
def('grill_steak_burnt', 420, 190, 'steak, burnt (same outline as raw_steak)', p => STEAK(p, '#33221d', '#1a100d', '#5b4438', '#120a08'));

// ==== Props ===============================================================================
def('bowl_back', 280, 90, 'the bowl: its far rim and inside (food goes on top of this)', p => { p.shape(ell(140, 46, 132, 38), { f: '#8a5429', sh: '#6d3e1b', d: [0, 9] }); });
def('bowl_front', 280, 130, 'the bowl: its near rim and body (drawn over the food)', p => { p.shape(smooth([[8, 8], [40, 30], [140, 45], [240, 30], [272, 8], [262, 60], [214, 112], [140, 122], [66, 112], [18, 60]]), { f: '#c98544', sh: '#9c5f29', d: [-8, -9] }); for (const [a, b] of [[60, 54], [110, 66], [176, 62]]) p.line(smooth([[a, b], [a + 26, b + 7], [a + 54, b + 3]], false), { w: 3, ink: '#9c5f29' }); });
def('bin', 116, 92, 'an ingredient tray, empty', p => { p.shape(rr(4, 8, 108, 78, 12), { f: '#e7edf0', sh: '#b8c4cc', d: [-3, -5] }); p.shape(rr(13, 16, 90, 58, 9), { f: '#7d8b96', sh: '#a3b0b9', d: [0, 9], w: 3 }); });
def('board', 640, 270, 'the cutting board', p => { p.shape(rr(8, 10, 624, 248, 34), { f: '#dfae6c', sh: '#b9803f', d: [-4, -12] }); for (const [y, a, b] of [[44, 60, 420], [96, 180, 560], [156, 50, 330], [206, 240, 540]]) p.line(smooth([[a, y], [(a + b) / 2, y + 7], [b, y]], false), { w: 3, ink: '#c08b4a' }); p.shape(ell(594, 48, 15), { f: '#6a4220', w: 3.6 }); });
def('knife', 110, 260, 'the kitchen knife, point down', p => { p.shape(smooth([[30, 92], [84, 92], [84, 200], [70, 250], [44, 214], [30, 150]]), { f: '#e4ebef', sh: '#a9b7c2', d: [-14, -4] }); p.shape(rr(34, 6, 46, 90, 13), { f: '#7a4524', sh: '#57301a' }); for (const y of [30, 64]) p.shape(ell(57, y, 5), { f: '#e7edf0', w: 2.4 }); });
def('coin', 60, 60, 'a coin', p => { p.shape(ell(30, 30, 25, 25), { f: '#f7c840', sh: '#d3962a', d: [-4, -4], hi: { e: [21, 20, 6, 4, -0.6] } }); p.line(ell(30, 30, 16, 16), { w: 2.4, ink: '#d3962a' }); p.shape(smooth([[20, 28], [40, 28], [36, 39], [24, 39]]), { f: '#fff1b8', w: 2.4 }); });
def('avocado_stolen', 64, 48, 'a stolen avocado with a teal MegaLeaf sticker: one hides in the shop each day', p => { p.shape(smooth([[4, 26], [16, 12], [34, 5], [52, 9], [60, 24], [52, 40], [34, 44], [16, 39]]), { f: '#476d31', sh: '#2f4c22', d: [-2, -5], w: 3.6 }); p.shape(ell(38, 24, 9, 9), { f: '#35bdb9', w: 2.2 }); p.flat(ell(38, 24, 3, 5, 0.6), '#e8fffd'); });
def('padlock', 80, 90, 'a padlock, on a tray MegaLeaf has emptied', p => { p.line(smooth([[20, 44], [20, 18], [40, 6], [60, 18], [60, 44]], false), { w: 12, t: false }); p.line(smooth([[20, 44], [20, 18], [40, 6], [60, 18], [60, 44]], false), { w: 5, ink: '#c4ccd4', t: false }); p.shape(rr(8, 40, 64, 46, 8), { f: '#35bdb9', sh: '#1f8f8f' }); p.shape(smooth([[40, 50], [48, 60], [43, 76], [37, 76], [32, 60]]), { f: '#0f4b50', w: 0 }); });
def('note', 60, 70, 'a teal music note from the MegaLeaf jingle', p => { p.line([[42, 54], [42, 10]], { w: 7, t: false }); p.shape(smooth([[42, 8], [58, 18], [56, 34], [42, 26]]), { f: '#35bdb9', w: 3 }); p.shape(ell(30, 55, 16, 11, -0.3), { f: '#35bdb9', sh: '#1f8f8f', w: 3.4 }); });
def('logo_bowl', 520, 350, 'the title bowl, tipped, with salad flying out', p => {
  p.c.save(); p.c.translate(262, 196); p.c.rotate(-0.16);
  p.shape(ell(0, -10, 216, 52), { f: '#8a5429' });
  const put = (k, x, y, s, r) => { p.c.save(); p.c.translate(x, y); p.c.rotate(r); p.c.scale(s, s); p.c.translate(-60, -45); PIECE[k](p); p.c.restore(); };
  put('kale', -140, -34, 1.2, -0.3); put('lettuce', -66, -58, 1.45, 0.2); put('lettuce', 70, -56, 1.4, -0.2); put('avocado', 146, -36, 1, 0.5); put('tomato', 4, -56, 1.2, 0.2); put('cucumber', -108, -30, 1, 0); put('carrot', 100, -32, 0.95, 0.4); put('egg', 20, -26, 1, 0.1); put('crouton', -46, -26, 0.95, 0);
  p.shape(smooth([[-218, -14], [-160, 26], [0, 46], [160, 26], [218, -14], [204, 48], [130, 116], [0, 132], [-130, 116], [-204, 48]]), { f: '#c98544', sh: '#9c5f29', d: [-12, -12], w: 5 }); for (const [a, b] of [[-140, 62], [-30, 84], [80, 66]]) p.line(smooth([[a, b], [a + 40, b + 9], [a + 86, b + 2]], false), { w: 3.4, ink: '#9c5f29' });
  p.c.restore(); put('crouton', 60, 42, 0.8, 0.5); put('strawberry', 446, 40, 0.75, 0.7); put('tomato', 330, 26, 0.6, -0.5);
});

// ==== Places ==============================================================================
function planks(p, x, y, w, h, n, a, b, line) { for (let i = 0; i < n; i++) { p.c.fillStyle = i % 2 ? a : b; p.c.fillRect(x + i * w / n, y, w / n + 1, h); } for (let i = 0; i <= n; i++) p.line([[x + i * w / n, y], [x + i * w / n + 1, y + h]], { w: 2.6, ink: line, t: false }); for (let i = 0; i < n * 2; i++) { const X = x + p.r() * w, Y = y + p.r() * h * 0.8; p.line(smooth([[X, Y], [X + 3, Y + 24], [X - 1, Y + 50]], false), { w: 2, ink: line }); } }
function plant(p, x, y, s = 1) { for (const [a, b] of [[-34, -30], [-16, -56], [8, -62], [30, -36], [44, -14], [-46, -8]]) p.shape(smooth([[x, y], [x + a * 0.4 * s - b * 0.18 * s, y + b * 0.5 * s + a * 0.18 * s], [x + a * s, y + b * s], [x + a * 0.6 * s + b * 0.16 * s, y + b * 0.42 * s - a * 0.16 * s]]), { f: '#6fb04c', sh: '#4c8a37', d: [-3, -4], w: 3 }); p.shape([[x - 24 * s, y - 4], [x + 24 * s, y - 4], [x + 17 * s, y + 34 * s], [x - 17 * s, y + 34 * s]], { f: '#c8653f', sh: '#9c472a' }); }
function lamp(p, x, h) { p.line([[x, 0], [x, h]], { w: 4, t: false }); p.flat(smooth([[x - 30, h + 34], [x + 30, h + 34], [x + 96, 400], [x - 96, 400]], true, 2), 'rgba(255,224,140,.13)'); p.shape(smooth([[x - 12, h], [x + 12, h], [x + 44, h + 38], [x - 44, h + 38]], true, 6), { f: '#e2733d', sh: '#b4502a' }); p.shape(ell(x, h + 42, 14, 9), { f: '#fff0b3', w: 3 }); }
function shelf(p) { p.shape(rr(1196, 250, 78, 12, 3), { f: '#8d4f29', w: 3 }); for (const [x, f, g, h] of [[1212, '#b8483a', '#8e312a', 44], [1246, '#e8c14a', '#c4962b', 36]]) { p.shape(rr(x - 13, 250 - h, 28, h, 6), { f, sh: g, w: 3 }); p.shape(rr(x - 15, 244 - h, 32, 9, 3), { f: '#efe6d3', w: 2.6 }); } }
// The shop front is built in layers, back to front: bg_shop, megaleaf, window_frame, shop_tables,
// the customers, then counter. The room's lines all run to one point (640, 250).
def('bg_shop', 1280, 720, 'inside your shop, looking from the counter to the street: door on the left, a big window (the street shows at x 384-1164, y 130-372), tiled floor', (p, c) => {
  const q = (pts, f) => p.flat(pts, f), VX = 640, VY = 250;
  // floor tiles in perspective
  q([[0, 430], [1280, 430], [1280, 720], [0, 720]], '#f1dfbb');
  const Y = z => VY + 470 / z, X = (u, z) => VX + u / z, zs = []; for (let i = 0; i <= 9; i++) zs.push(1 + i * 0.172);
  for (let i = 0; i < 9; i++) for (let j = -14; j < 14; j++) if ((i + j) % 2) q([[X(j * 128, zs[i]), Y(zs[i])], [X((j + 1) * 128, zs[i]), Y(zs[i])], [X((j + 1) * 128, zs[i + 1]), Y(zs[i + 1])], [X(j * 128, zs[i + 1]), Y(zs[i + 1])]], '#a8c088');
  c.save(); c.globalAlpha = 0.4; for (const z of zs) p.line([[0, Y(z)], [1280, Y(z)]], { w: 2.2, ink: '#7f8f5f', t: false }); for (let j = -14; j <= 14; j++) p.line([[X(j * 128, 1), 720], [X(j * 128, 2.55), Y(2.55)]], { w: 2.2, ink: '#7f8f5f', t: false }); c.restore();
  q([[470, 440], [1110, 440], [1220, 640], [330, 640]], 'rgba(255,252,225,.26)');
  // back wall, ceiling and side walls
  c.save(); c.beginPath(); c.rect(118, 80, 1064, 362); c.clip(); planks(p, 118, 80, 1064, 362, 15, '#dc9657', '#d38a4b', '#b8713b'); c.restore();
  q([[0, 0], [1280, 0], [1182, 86], [118, 86]], '#8a4e2a'); for (const x of [0, 260, 520, 780, 1040, 1280]) p.line([[x, 0], [VX + (x - VX) * 0.83, 86]], { w: 5, ink: '#6b3a1d', t: false });
  p.shape([[-10, -4], [118, 84], [118, 442], [-10, 536]], { f: '#c67f43', sh: '#a96732', d: [-8, 0], w: 4 }); p.shape([[1290, -4], [1182, 84], [1182, 442], [1290, 536]], { f: '#c67f43', sh: '#a96732', d: [8, 0], w: 4 });
  // leafy green panelling along the bottom of the walls
  p.shape([[118, 378], [1182, 378], [1182, 442], [118, 442]], { f: '#6f9a57', sh: '#557b41', d: [0, -8], w: 4 }); for (let x = 398; x < 1150; x += 96) p.shape(rr(x, 392, 78, 36, 4), { f: '#7fab64', sh: '#5f874a', d: [-3, -3], w: 2.6 });
  p.shape([[-10, 442], [118, 378], [118, 442], [-10, 536]], { f: '#5f874a', w: 4 }); p.shape([[1290, 442], [1182, 378], [1182, 442], [1290, 536]], { f: '#5f874a', w: 4 });
  // the street through the big window
  q([[384, 130], [1164, 130], [1164, 372], [384, 372]], '#bfe8ee'); for (const [x, y, r] of [[470, 176, 26], [502, 168, 32], [540, 180, 24], [720, 156, 20], [748, 152, 26]]) q(ell(x, y, r * 1.5, r * 0.62), '#e6f7f7');
  for (const [x, w, h, f, g] of [[384, 90, 120, '#d9b59a', '#f4e3c4'], [476, 74, 160, '#c9a0a0', '#f4e3c4'], [604, 96, 142, '#d6c08c', '#fff1cd'], [702, 120, 112, '#bfa6b8', '#f4e3c4']]) { p.shape(rr(x, 340 - h, w, h, 2), { f, w: 2.6, ink: '#8b6f68' }); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) q(rr(x + 14 + i * (w - 46), 354 - h + j * 40, 18, 24, 2), g); }
  q([[384, 336], [1164, 336], [1164, 372], [384, 372]], '#a9a4a0'); q([[384, 334], [1164, 334], [1164, 342], [384, 342]], '#d8d0c2');
  // the door the line comes in by
  p.shape(rr(150, 122, 184, 320, 6), { f: '#4f7a3c', sh: '#3a5c2b', d: [-5, -5], w: 5 }); p.shape(rr(174, 148, 136, 192, 5), { f: '#d3f0f1', sh: '#a9dbe0', d: [-10, -14] }); p.line([[196, 312], [270, 176]], { w: 9, ink: '#effbfb' }); p.shape(rr(174, 356, 136, 64, 4), { f: '#5f8f49', sh: '#446b33', d: [-4, -4], w: 3 }); p.shape(ell(320, 306, 7), { f: '#f5c94a', w: 3 });
  p.line([[214, 176], [242, 160], [270, 176]], { w: 3 }); p.shape(rr(200, 176, 86, 40, 6), { f: '#fff3d0', sh: '#e0c996', d: [0, -4], w: 3.4 }); c.fillStyle = '#c8402f'; c.font = '900 24px sans-serif'; c.textAlign = 'center'; c.fillText('OPEN', 243, 205);
  shelf(p); // the plants and lamps are their own pictures, so they can be swapped (art4.js)
});
def('window_frame', 800, 266, 'the big shop window: frame, one upright bar and a neon bowl; the panes are open (20-214 and 234-780 across, 14-240 down)', (p, c) => {
  c.save(); c.beginPath(); c.rect(0, 0, 800, 266); c.rect(214, 14, -194, 226); c.rect(780, 14, -546, 226); c.clip('evenodd'); p.shape(rr(4, 2, 792, 252, 6), { f: '#4f7a3c', sh: '#3a5c2b', d: [-4, -5] }); c.restore();
  for (const [a, b] of [[20, 214], [234, 780]]) p.line([[a, 14], [b, 14], [b, 240], [a, 240], [a, 14]], { w: 3.6, t: false });
  for (const [a, b] of [[40, 90], [262, 330], [700, 764]]) p.flat([[a, 236], [a + 22, 236], [b + 40, 18], [b + 18, 18]], 'rgba(255,255,255,.2)');
  p.shape(rr(0, 240, 800, 22, 5), { f: '#f3dfb6', sh: '#cfae76', d: [0, -7] });
  const neon = (l, k) => { p.line(l, { w: 11, ink: k + '55', t: false }); p.line(l, { w: 4.5, ink: k, t: false }); }; neon(smooth([[62, 120], [80, 164], [117, 176], [154, 164], [172, 120]], false), '#ff8a3c'); neon([[54, 118], [180, 118]], '#ff8a3c'); neon(smooth([[84, 108], [78, 78], [104, 60], [116, 84], [112, 108]], false), '#5fd35a'); neon(ell(140, 90, 16), '#ff5a6a');
});
function chair(p, x, y, s, side) { // side: -1 its back is on the left, 1 on the right
  const X = a => x + a * s * side, Y = a => y + a * s, wood = { f: '#b86f3a', sh: '#8d4f29', d: [-3, -4], w: 3.2 };
  for (const [a, b] of [[-24, -2], [22, 6], [28, -8]]) p.shape([[X(a - 4), Y(-54)], [X(a + 4), Y(-54)], [X(a + 3), Y(b)], [X(a - 3), Y(b)]], wood);
  p.shape([[X(24), Y(-54)], [X(32), Y(-60)], [X(42), Y(-138)], [X(33), Y(-140)]], wood); p.shape([[X(10), Y(-64)], [X(17), Y(-66)], [X(25), Y(-146)], [X(17), Y(-146)]], wood);
  for (const h of [-134, -108]) p.shape([[X(18), Y(h - 12)], [X(41), Y(h - 6)], [X(39), Y(h + 10)], [X(16), Y(h + 5)]], wood);
  p.shape(smooth([[X(-34), Y(-54)], [X(-10), Y(-66)], [X(28), Y(-64)], [X(36), Y(-52)], [X(10), Y(-44)], [X(-24), Y(-44)]]), { f: '#79a85c', sh: '#557b41', d: [0, -5], w: 3.4 });
}
function table(p, x, y, s, top) {
  p.flat(ell(x, y, 118 * s, 20 * s), 'rgba(70,50,20,.2)'); chair(p, x - 124 * s, y - 14 * s, s, -1); chair(p, x + 124 * s, y - 14 * s, s, 1);
  p.shape(smooth([[x - 44 * s, y], [x - 8 * s, y - 16 * s], [x + 8 * s, y - 16 * s], [x + 44 * s, y], [x, y + 9 * s]]), { f: '#8d4f29', sh: '#6b3a1d', w: 3.4 }); p.shape(rr(x - 9 * s, y - 90 * s, 18 * s, 82 * s, 3), { f: '#a8602f', sh: '#7f4420', d: [-4, 0], w: 3.4 });
  p.shape(ell(x, y - 90 * s, 100 * s, 28 * s), { f: '#8d4f29', w: 3.8 }); p.shape(ell(x, y - 100 * s, 100 * s, 28 * s), { f: '#efc07c', sh: '#d39a55', d: [-6 * s, -5 * s], w: 3.8 });
  if (top === 'plant') plant(p, x, y - 126 * s, 0.5 * s); else { p.shape(rr(x - 22 * s, y - 132 * s, 18 * s, 30 * s, 4), { f: '#e8c14a', sh: '#c4962b', w: 2.8 }); p.shape(rr(x + 4 * s, y - 122 * s, 26 * s, 20 * s, 3), { f: '#fffaf0', sh: '#d9ceb8', w: 2.8 }); }
}
def('shop_tables', 1280, 420, 'your tables and chairs, smaller toward the back (its top edge sits at y 240 in the room)', p => { for (const [x, y, s, t] of [[590, 232, 0.6, 'plant'], [842, 234, 0.6, ''], [1086, 232, 0.6, 'plant'], [716, 330, 0.92, ''], [1050, 336, 0.92, 'plant']]) table(p, x, y, s, t); });
function store(p, c, soon) {
  p.shape(rr(14, 40, 272, 176, 5), { f: '#eef8f8', sh: '#c3dfe1', d: [-6, 0] }); p.shape(rr(6, 24, 288, 54, 5), { f: soon ? '#cfd8d8' : '#1fa3a3', sh: soon ? '#a8b5b5' : '#14797d' });
  c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '900 35px sans-serif'; if (!soon) c.fillText('MegaLeaf', 158, 63); else { c.fillStyle = '#5b6868'; c.font = '900 25px sans-serif'; c.fillText('COMING SOON', 150, 60); }
  if (!soon) p.shape(smooth([[44, 66], [26, 46], [42, 32], [62, 38], [60, 58]]), { f: '#8ee6cf', sh: '#56bfae', w: 3 });
  for (const x of [34, 194]) { p.shape(rr(x, 96, 72, 80, 4), { f: soon ? '#8f7a5c' : '#8fdedb', sh: soon ? '#75624a' : '#5fc0c0', w: 3.4 }); if (soon) { p.line([[x + 6, 104], [x + 66, 168]], { w: 6, ink: '#5f4c36' }); p.line([[x + 66, 104], [x + 6, 168]], { w: 6, ink: '#5f4c36' }); } else p.line([[x + 14, 160], [x + 52, 108]], { w: 5, ink: '#e6fbfa' }); }
  p.shape(rr(120, 104, 60, 112, 4), { f: soon ? '#75624a' : '#14797d', sh: soon ? '#5f4c36' : '#0e5c60', w: 3.4 }); if (!soon) p.shape(ell(169, 164, 4), { f: '#fff', w: 2 });
}
def('megaleaf', 300, 220, 'the MegaLeaf shop across the street: cold teal and white', (p, c) => store(p, c, false));
def('megaleaf_soon', 300, 220, 'the MegaLeaf shop before it opens, boarded up', (p, c) => store(p, c, true));
def('counter', 1280, 250, 'your counter from behind, with the register and tip jar standing on it (the wooden top starts 130 down)', (p, c) => {
  p.c.save(); p.c.beginPath(); p.c.rect(0, 130, 1280, 120); p.c.clip(); p.c.fillStyle = '#e3ab66'; p.c.fillRect(0, 130, 1280, 120); for (let i = 0; i < 26; i++) { const x = p.r() * 1280, y = 164 + p.r() * 70; p.line(smooth([[x, y], [x + 60, y + 4], [x + 130, y]], false), { w: 2.6, ink: '#c78d4a' }); } p.c.restore();
  p.shape([[-20, 130], [1300, 130], [1300, 152], [-20, 152]], { f: '#f6cf93', sh: '#cf9650', d: [0, -7], w: 5 });
  p.shape(rr(16, 92, 176, 112, 10), { f: '#5b6b75', sh: '#414e57', d: [-7, -9], w: 4.4 }); p.shape([[34, 96], [174, 96], [160, 52], [48, 52]], { f: '#6d7f8a', sh: '#4f5e68', d: [-5, -5], w: 4 }); p.shape(rr(46, 12, 116, 46, 6), { f: '#3a474f', sh: '#2a343a', w: 4 }); p.shape(rr(56, 20, 96, 28, 4), { f: '#a8e07a', sh: '#7fbf55', d: [-4, -4], w: 3 }); c.fillStyle = '#24401a'; c.font = '900 20px monospace'; c.textAlign = 'center'; c.fillText('SALAD', 104, 41);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) p.shape(rr(60 + i * 19 - j * 3, 62 + j * 16, 14, 10, 2), { f: ['#fff3d0', '#f0b35a', '#fff3d0', '#8fd05f', '#fff3d0'][i], w: 2 }); p.shape(rr(32, 128, 144, 56, 5), { f: '#6d7f8a', sh: '#4f5e68', d: [-4, -5], w: 3.4 }); p.shape(rr(90, 148, 30, 10, 4), { f: '#e7edf0', w: 2.6 });
  p.shape(smooth([[212, 116], [262, 116], [268, 140], [264, 196], [210, 196], [206, 140]], true, 5), { f: 'rgba(222,243,244,.85)', sh: 'rgba(170,210,214,.9)', d: [-6, 0], w: 4 }); p.shape(ell(237, 114, 27, 7), { f: '#eef9f9', w: 3.4 }); for (const [x, y, f] of [[224, 184, '#f7c840'], [246, 186, '#f7c840'], [236, 172, '#f7c840']]) p.shape(ell(x, y, 12, 8), { f, sh: '#d3962a', w: 2.6 }); p.shape([[222, 160], [250, 152], [254, 166], [226, 174]], { f: '#8fc765', sh: '#5f9a45', w: 2.6 }); p.shape(rr(215, 134, 44, 18, 3), { f: '#fffaf0', w: 2.4 }); c.fillStyle = '#c8402f'; c.font = '900 13px sans-serif'; c.fillText('TIPS', 237, 148);
});
// The kitchen is seen from straight above: a tiled worktop on the left, a steel frame of trays on the right.
def('bg_kitchen', 1280, 720, 'your kitchen worktop from straight above: pale tiles on the left, a steel frame for three rows of five trays, with Dev and the grill under them, on the right (from x 606)', (p, c) => {
  for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) { c.fillStyle = (i + j) % 2 ? '#f7ecd2' : '#e6eed0'; c.fillRect(i * 80 - 20, j * 80 + 4, 80, 80); } c.save(); c.globalAlpha = 0.55; for (let i = 0; i < 8; i++) p.line([[i * 80 + 60, 0], [i * 80 + 60, 720]], { w: 2.4, ink: '#b9bf97', t: false }); for (let j = 0; j < 9; j++) p.line([[0, j * 80 + 4], [606, j * 80 + 4]], { w: 2.4, ink: '#b9bf97', t: false }); c.restore();
  p.shape([[-10, 620], [606, 620], [606, 730], [-10, 730]], { f: '#dfa765', sh: '#c08a4a', d: [0, 8], w: 4 }); for (let i = 0; i < 9; i++) { const x = p.r() * 480, y = 640 + p.r() * 66; p.line(smooth([[x, y], [x + 50, y + 3], [x + 110, y]], false), { w: 2.4, ink: '#c08a4a' }); }
  p.flat([[592, 0], [608, 0], [608, 720], [592, 720]], 'rgba(70,60,30,.16)'); p.shape(rr(606, 40, 690, 700, 12), { f: '#cfd9dd', sh: '#a9b7be', d: [-6, -6], w: 5 }); for (const [x, y] of [[612, 46]]) p.shape(ell(x + 1, y + 2, 3), { f: '#8b98a0', w: 0 });
});
def('bin_top', 126, 128, 'an ingredient tray from straight above, empty', p => { p.shape(rr(3, 3, 120, 122, 13), { f: '#eef3f5', sh: '#b3c0c7', d: [-4, -5] }); p.shape(rr(12, 13, 102, 100, 10), { f: '#75848e', sh: '#56646d', d: [6, 9], w: 3.2 }); });
def('bin_lid', 126, 158, 'a closed steel lid, over a tray you have not unlocked yet', p => { p.shape(rr(3, 3, 120, 150, 13), { f: '#dfe7ea', sh: '#b3c0c7', d: [-5, -6] }); p.shape(rr(15, 17, 96, 122, 9), { f: '#d3dde1', sh: '#bccacf', d: [4, 5], w: 2.6, ink: '#8b98a0' }); p.shape(rr(37, 68, 52, 20, 9), { f: '#8b98a0', sh: '#66737b', d: [0, -5], w: 3.4 }); });
def('grill', 326, 158, 'the grill from straight above, hot and empty: room for one piece of meat on the left, a plain steel shelf on the right (from x 216)', p => {
  p.shape(rr(3, 3, 320, 150, 15), { f: '#5a6269', sh: '#3b4147', d: [-4, -6], w: 4.6 }); p.shape(rr(14, 14, 196, 124, 9), { f: '#d8501f', sh: '#8f2a12', d: [5, 8], w: 3.6 });
  p.clip(rr(16, 16, 192, 120, 8), () => { for (let i = 0; i < 26; i++) p.flat(ell(24 + p.r() * 176, 24 + p.r() * 106, 5 + p.r() * 9, 4 + p.r() * 6), ['#ff9a3c', '#ffd15c', '#a8330f'][i % 3]); });
  for (let i = 0; i < 8; i++) p.line([[30 + i * 23, 17], [30 + i * 23, 135]], { w: 8, ink: '#262b30', t: false }); p.line([[17, 76], [208, 76]], { w: 6, ink: '#262b30', t: false });
});
def('grill_lid', 326, 158, 'the grill with its lid down, before you have any meat', p => { p.shape(rr(3, 3, 320, 150, 24), { f: '#6b747b', sh: '#474e54', d: [-6, -9], w: 4.6 }); p.line(smooth([[30, 34], [120, 24], [230, 26]], false), { w: 5, ink: '#98a3aa' }); p.shape(rr(103, 108, 120, 20, 10), { f: '#a5622f', sh: '#7a4524', d: [0, -5], w: 3.6 }); });
def('board_round', 500, 390, 'a round wooden serving board with its handle to the left, from above (the bowl stands on it)', p => { const o = smooth([[10, 195], [18, 168], [70, 164], [126, 154], [148, 98], [204, 34], [298, 8], [396, 36], [470, 110], [490, 195], [470, 280], [396, 354], [298, 382], [204, 356], [148, 292], [126, 236], [70, 226], [18, 222]]); p.flat(o.map(([x, y]) => [x + 5, y + 8]), 'rgba(80,60,30,.25)'); p.shape(o, { f: '#dfae6c', sh: '#b9803f', d: [-7, -9], w: 4.6 }); for (const [x, y, w] of [[180, 90, 120], [330, 70, 90], [160, 300, 100], [350, 330, 80], [60, 196, 60]]) p.line(smooth([[x, y], [x + w / 2, y + 5], [x + w, y]], false), { w: 3, ink: '#c08b4a' }); p.shape(ell(36, 195, 10), { f: '#e6eed0', w: 3.4 }); });
def('bowl_top', 360, 360, 'the bowl from straight above, empty', p => { p.flat(ell(186, 190, 170, 168), 'rgba(80,50,20,.28)'); p.shape(ell(180, 180, 170, 168), { f: '#cf8c4a', sh: '#a5672f', d: [-7, -9], w: 5 }); p.shape(ell(180, 180, 147, 145), { f: '#935b2e', sh: '#6d3e1b', d: [9, 12], w: 4 }); for (const [r, a, b] of [[158, 3.5, 4.6], [159, 0.4, 1.3], [120, 0.3, 1.2], [104, 0.5, 1.1]]) p.line(ell(180, 180, r, r * 0.985, 0, a, b), { w: 3, ink: r > 140 ? '#a5672f' : '#7a4823' }); });
def('bg_street', 1280, 720, 'the street at dusk: your warm shop on the left, MegaLeaf on the right', (p, c) => {
  const g = c.createLinearGradient(0, 0, 0, 480); g.addColorStop(0, '#3d3a6b'); g.addColorStop(0.55, '#c8637a'); g.addColorStop(1, '#f5b06a'); c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
  p.flat(smooth([[-20, 470], [60, 330], [170, 350], [240, 270], [360, 310], [470, 240], [610, 300], [720, 250], [860, 310], [980, 230], [1120, 300], [1300, 260], [1300, 520], [-20, 520]], true, 1), '#5d3b66');
  for (let i = 0; i < 26; i++) p.flat(rr(60 + p.r() * 1160, 330 + p.r() * 90, 9, 12, 1), 'rgba(255,214,130,.6)');
  p.flat([[0, 560], [1280, 560], [1280, 720], [0, 720]], '#5b5266'); p.flat([[0, 548], [1280, 548], [1280, 584], [0, 584]], '#8a7d8d'); for (let x = 40; x < 1280; x += 170) p.flat(rr(x, 650, 92, 12, 3), '#e8d9b0');
  p.shape(rr(40, 236, 380, 326, 6), { f: '#c8793f', sh: '#9c5828', w: 5 }); p.shape(rr(70, 356, 180, 134, 5), { f: '#ffe6a0', sh: '#f4c565', d: [-6, -20] }); p.shape(rr(290, 350, 92, 212, 5), { f: '#6f9e4c', sh: '#507a36' }); p.shape(rr(306, 368, 60, 78, 4), { f: '#ffe6a0', w: 3.4 });
  for (let i = 0; i < 6; i++) p.shape(smooth([[40 + i * 64, 300], [104 + i * 64, 300], [106 + i * 64, 338], [72 + i * 64, 352], [38 + i * 64, 338]], true, 4), { f: i % 2 ? '#fff4dd' : '#5da53c', sh: i % 2 ? '#dccbaa' : '#43802b', d: [0, -6] }); plant(p, 450, 530, 1.1);
  p.shape(rr(830, 150, 420, 412, 4), { f: '#dff3f4', sh: '#a9cfd4', w: 5 }); p.shape(rr(814, 176, 452, 78, 5), { f: '#1fa3a3', sh: '#14797d', w: 5 }); c.fillStyle = '#fff'; c.font = '900 52px sans-serif'; c.textAlign = 'center'; c.fillText('MegaLeaf', 1056, 234); p.shape(smooth([[884, 238], [852, 210], [874, 188], [902, 196], [902, 226]]), { f: '#8ee6cf', sh: '#56bfae' });
  for (const x of [856, 1110]) { p.shape(rr(x, 300, 114, 190, 4), { f: '#8fe6e2', sh: '#5cc3c4' }); p.line([[x + 20, 460], [x + 80, 330]], { w: 8, ink: '#dffaf8' }); } p.shape(rr(994, 320, 92, 242, 4), { f: '#14797d', sh: '#0e5c60' });
});
def('bg_avocados', 1280, 720, "Blaine's avocado room at MegaLeaf: a cold teal vault, avocados to the ceiling, one on a velvet cushion", (p, c) => {
  c.fillStyle = '#bfe6e4'; c.fillRect(0, 0, 1280, 720); for (let i = 0; i < 9; i++) p.line([[i * 160, 0], [i * 160, 470]], { w: 3, ink: '#8fcfcd', t: false }); p.flat([[0, 470], [1280, 470], [1280, 720], [0, 720]], '#8ec9c8'); p.flat([[0, 462], [1280, 462], [1280, 476], [0, 476]], '#14797d');
  const avo = (x, y, r, k) => { const q = smooth([[-34, 4], [-20, -14], [4, -24], [28, -18], [38, 2], [28, 20], [4, 26], [-20, 18]].map(([a, b]) => [x + (a * Math.cos(r) - b * Math.sin(r)) * k, y + (a * Math.sin(r) + b * Math.cos(r)) * k])); p.shape(q, { f: '#54803a', sh: '#365728', d: [-4, -6], w: 3.4 }); };
  for (const [cx, n] of [[190, 7], [1090, 7]]) for (let row = 0; row < n; row++) for (let i = 0; i <= n - row; i++) avo(cx + (i - (n - row) / 2) * 62, 480 - row * 44 + 40, (p.r() - 0.5) * 1.6, 1);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 12 - row; i++) avo(300 + row * 28 + i * 62, 440 - row * 40, (p.r() - 0.5) * 1.8, 0.9);
  p.flat([[520, 0], [760, 0], [860, 560], [420, 560]], 'rgba(255,245,190,.28)'); p.shape(rr(560, 400, 160, 190, 6), { f: '#fffdf6', sh: '#cfdcdb', d: [-8, -6], w: 5 }); p.shape(smooth([[536, 398], [560, 372], [640, 384], [720, 372], [744, 398], [720, 416], [560, 416]]), { f: '#a5355f', sh: '#73203f', w: 4.4 }); avo(640, 356, 0, 1.25);
  p.shape(rr(470, 60, 340, 74, 8), { f: '#1fa3a3', sh: '#14797d', w: 5 }); c.fillStyle = '#fff'; c.font = '900 38px sans-serif'; c.textAlign = 'center'; c.fillText('THE ROOM', 640, 110);
});
def('bg_parking', 1280, 720, 'the ending Dev drew in ten seconds, in marker on lined paper: a parking lot with one sad car (the game writes the words)', (p, c) => {
  c.fillStyle = '#fdfbf0'; c.fillRect(0, 0, 1280, 720); for (let y = 60; y < 720; y += 44) { c.fillStyle = '#c4dbea'; c.fillRect(0, y, 1280, 2.5); } c.fillStyle = '#eba4a4'; c.fillRect(110, 0, 3, 720); const L = (q, w = 9, ink = '#2b3a67', a = 5) => p.line(q, { w, ink, a, t: false });
  L([[150, 420], [1230, 400]]); for (let i = 0; i < 6; i++) L([[240 + i * 170, 418], [190 + i * 190, 540]]); for (let i = 0; i < 16; i++) L([[170 + i * 66, 100 + (i % 2) * 40], [220 + i * 66, 108 + (i % 3) * 20]], 5, '#8fb6dd', 8);
  L(smooth([[520, 480], [530, 420], [590, 412], [620, 350], [740, 346], [780, 408], [850, 424], [852, 484], [520, 486]], false), 11, '#c8402f', 6); for (const x of [596, 776]) { L(ell(x, 490, 30, 28), 10); L(ell(x, 490, 7, 6), 7); } L([[636, 410], [648, 368], [724, 366], [746, 408], [634, 412]], 6); for (const x of [664, 712]) L(ell(x, 386, 4, 5), 6); L(smooth([[668, 446], [690, 436], [714, 447]], false), 7);
  L(ell(1120, 130, 44, 40), 9, '#e0a21c'); for (let i = 0; i < 8; i++) L([[1120 + Math.cos(i * 0.785) * 60, 130 + Math.sin(i * 0.785) * 56], [1120 + Math.cos(i * 0.785) * 88, 130 + Math.sin(i * 0.785) * 82]], 7, '#e0a21c', 3); L(ell(1125, 134, 12, 8, 0, 3.4, 6), 5);
});
def('bg_arena', 1280, 440, 'the cook-off: a stage in the street with a crowd and bunting', (p, c) => {
  const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, '#26315c'); g.addColorStop(1, '#8a4a76'); c.fillStyle = g; c.fillRect(0, 0, 1280, 440);
  for (const [x, t] of [[200, 420], [640, 640], [1080, 860]]) p.flat([[x - 14, 0], [x + 14, 0], [t + 130, 440], [t - 130, 440]], 'rgba(255,236,170,.14)');
  for (let r = 0; r < 3; r++) for (let i = 0; i < 22; i++) { const x = i * 62 + r * 27 - 20, y = 262 + r * 40 + p.r() * 12, f = ['#4c3a63', '#5d446f', '#70507b'][r], w = 20 + p.r() * 9; p.shape(smooth([[x - w, y], [x - w * 0.7, y - w * 1.3], [x + w * 0.7, y - w * 1.3], [x + w, y], [x + w * 1.6, y + 40], [x + w * 1.7, y + 160], [x - w * 1.7, y + 160], [x - w * 1.6, y + 40]]), { f, w: 2.6, ink: '#2b1f3c' }); if (p.r() > 0.75) p.shape(smooth([[x + w * 1.2, y + 30], [x + w * 1.7, y - 40], [x + w * 2.3, y - 38], [x + w * 1.9, y + 40]]), { f, w: 2.4, ink: '#2b1f3c' }); }
  p.line(smooth([[0, 52], [320, 104], [640, 60], [960, 104], [1280, 52]], false), { w: 4, t: false }); for (let i = 0; i < 24; i++) { const x = 26 + i * 53, y = 56 + Math.abs(Math.sin(x / 640 * Math.PI)) * 38; p.shape([[x - 18, y], [x + 18, y], [x, y + 38]], { f: ['#5da53c', '#f7c840', '#1fa3a3', '#fff4dd'][i % 4], w: 3 }); }
});
def('bg_legion', 1280, 720, 'the Legion of Bowls: five hooded figures and one empty chair (second from the left) at a round table, lit from above', (p, c) => {
  c.fillStyle = '#120d1c'; c.fillRect(0, 0, 1280, 720); for (let i = 0; i < 9; i++) p.flat(rr(i * 150 - 6, 0, 54, 520, 2), '#1b1429');
  for (const x of [140, 340, 540, 740, 940, 1140]) { const g = c.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, 'rgba(255,220,130,.5)'); g.addColorStop(1, 'rgba(255,200,100,.05)'); p.flat([[x - 16, 0], [x + 16, 0], [x + 96, 560], [x - 96, 560]], g); }
  [['#8e3b34', 1], ['#456f9c', 1.08], ['#6a5a8c', 0.95], ['#a9803a', 1.05], ['#3f7a5a', 0.98], ['#8c4a6b', 1.03]].forEach(([f, k], i) => {
    const x = 140 + i * 200, y = 500, h = 290 * k; if (i === 1) { p.shape(smooth([[x, y - 250], [x + 64, y - 214], [x + 76, y - 60], [x + 80, y + 40], [x - 80, y + 40], [x - 76, y - 60], [x - 64, y - 214]]), { f: '#5a3324', sh: '#371c18', d: [-9, -8], w: 5, ink: '#0b0712' }); p.shape(smooth([[x, y - 214], [x + 44, y - 186], [x + 50, y - 40], [x - 50, y - 40], [x - 44, y - 186]]), { f: '#456f9c', sh: '#2b4a6e', d: [-7, -7], w: 4, ink: '#0b0712' }); return; } p.shape(smooth([[x, y - h], [x + 46, y - h + 46], [x + 58, y - h + 116], [x + 98, y - 90], [x + 104, y + 40], [x - 104, y + 40], [x - 98, y - 90], [x - 58, y - h + 116], [x - 46, y - h + 46]]), { f, sh: '#2a1c33', d: [-14, -10], w: 5, ink: '#0b0712' });
    p.shape(smooth([[x, y - h + 34], [x + 32, y - h + 66], [x + 30, y - h + 116], [x, y - h + 138], [x - 30, y - h + 116], [x - 32, y - h + 66]]), { f: '#0b0712', w: 3, ink: '#0b0712' }); for (const s of [-1, 1]) p.flat(ell(x + s * 12, y - h + 86, 6, 4, s * 0.3), '#ffe08a');
  });
  p.shape(smooth([[-60, 560], [200, 500], [640, 482], [1080, 500], [1340, 560], [1340, 760], [-60, 760]]), { f: '#4a2a3a', sh: '#2c1826', d: [0, 14], w: 6, ink: '#0b0712' });
  [140, 340, 540, 740, 940, 1140].forEach((x, i) => { const y = 536 - Math.sin((x + 60) / 1400 * Math.PI) * 14, col = [['#c98544', '#f08a2c'], ['#c98544', '#8fd05f'], ['#d8d2c4', '#e2733d'], ['#b8863a', '#f3dfb6'], ['#d5dde2', '#fffdf6'], ['#b53030', '#f7c840']][i]; p.shape(ell(x, y, 52, 14), { f: col[1], w: 4 }); p.shape(smooth([[x - 53, y + 2], [x, y + 15], [x + 53, y + 2], [x + 34, y + 42], [x, y + 48], [x - 34, y + 42]]), { f: col[0], sh: '#3a1d1a', d: [-8, -9], w: 4 }); });
});

window.ART = { loaded: 0, defs, draw, get, face, ready, drawWaiting, path, load, render, PEOPLE, MOODS, INK, Pen, ell, smooth, rr, hash, kit: { def, CX, TAU, mirror, headPts, shoulders, eyes, nose, mouth, neck, ears, blush, frill, seeds, plant, lamp, shelf, bottle, PIECE } }; // kit: what art2.js draws with
})();

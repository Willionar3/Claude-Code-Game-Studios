// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does the game turning on you, once, make Dev's files worth finding?
// Date: 2026-12-23
// The game coming apart once he is out: rooms torn into strips, melting, gone blocky, with holes that show the code
// underneath. All of it goes on the room, behind the people, the words and the buttons, so nothing you need is hidden.
// Pieces stay where they are for seconds at a time and creep: nothing here flashes.
'use strict';

function rotLevel() { // 0 is a healthy game, 1 is barely one
  if (isJob()) { const d = job().day / 25; return d * d * tune.rot_job; } if (!isScare()) return 0; const m = tune.rot_most;
  if (scene === 'reveal') return m * clamp((state.t - 8.4) / 3.6, 0, 1); if (scene === 'fight') return m * [0, 0.8, 1, 1][state.fight.round]; if (scene === 'story') return m * ({ scare0: 0.45, scarelose: 0.5 }[state.story.id] || 0.95); if (scene === 'title') return m * 0.8; return m * (0.6 + 0.4 * clamp(state.day.t / state.day.len, 0, 1));
}
const STILL = {
  room(c) { const o = { ax: 0, ay: 0 }; ART.draw(c, 'bg_shop', 0, 0, o); ART.draw(c, 'megaleaf', 1010, 362); ART.draw(c, 'window_frame', 364, 116, o); ART.draw(c, 'shop_tables', 0, 240, o); },
  kitchen(c) { ART.draw(c, 'bg_kitchen', 0, 0, { ax: 0, ay: 0 }); }, street(c) { ART.draw(c, 'bg_street', 0, 0, { ax: 0, ay: 0 }); },
};
const still = id => mini('still' + id, W, H, STILL[id]), tinted = (id, col) => mini('tint' + id + col, W, H, c => { c.drawImage(still(id), 0, 0, W, H); c.globalCompositeOperation = 'multiply'; c.fillStyle = col; c.fillRect(0, 0, W, H); });
const blocky = {}; function coarse(id) { const s = still(id); if (blocky[id] && blocky[id].of === s) return blocky[id]; const cv = document.createElement('canvas'); cv.width = 80; cv.height = 45; const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(s, 0, 0, 80, 45); cv.of = s; return blocky[id] = cv; }
// where the hole can open in each picture, how broken it has to be first, and how far it spreads
const HOLES = { room: [[985, 590, 0.4, 120], [40, 330, 0.55, 110], [640, 70, 0.75, 120], [1250, 330, 0.8, 100]], kitchen: [[590, 285, 0.4, 80], [10, 560, 0.55, 110], [1260, 700, 0.6, 120], [40, 260, 0.8, 90]], street: [[1010, 80, 0.3, 130], [330, 250, 0.6, 120], [700, 640, 0.75, 120]], desk: [[1180, 240, 0, 90], [640, 620, 0, 90], [330, 600, 0, 70]] };
const holeOf = {}; function holeCells(x, y, r) { const id = [x, y, r].join(); if (holeOf[id]) return holeOf[id]; const l = [], n = Math.ceil((r + 30) / 16); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const h = hash01(i * 7.7 + j * 31.3 + x), d = Math.hypot(i * 16, j * 19) + h * 46; if (d < r + 16) l.push([i, j, d < r - 6 ? 0 : h < 0.3 ? 1 : h < 0.6 ? 2 : 0]); } return holeOf[id] = l; }
function drawHole(x, y, r) {
  const l = holeCells(x, y, r), rows = {}; for (const [i, j, k] of l) { ctx.fillStyle = k === 1 ? PINK : k === 2 ? DARKINK : '#10131f'; ctx.fillRect(x + i * 16, y + j * 16, 16.5, 16.5); if (!k) { const q = rows[j] = rows[j] || [i, i]; q[0] = Math.min(q[0], i); q[1] = Math.max(q[1], i); } }
  ctx.fillStyle = '#6dff9a'; ctx.font = `13px ${MONO}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; const s = Math.floor(state.t * 1.2); for (const j in rows) { const [a, b] = rows[j], n = Math.floor((b - a - 1) * 16 / 8); if (n > 2) ctx.fillText(CODE[(((+j + s) % 7) + 7) % 7].padEnd(18).repeat(2).slice(0, n), x + (a + 1) * 16, y + j * 16 + 8); }
}
// The damage is painted on its own sheet a few times a second, and the sheet is laid over the room every frame
const sheet = { cv: document.createElement('canvas'), key: '' };
function spoil(id, L) {
  if (L < 0.06) return; const r = Math.min(1.25, ratio), key = [id, r, ART.loaded, scene, Math.floor(state.t * tune.rot_creep)].join(); if (sheet.key !== key) { sheet.key = key; const cv = sheet.cv, was = ctx; if (cv.width !== Math.ceil(W * r)) { cv.width = Math.ceil(W * r); cv.height = Math.ceil(H * r); } const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(r, 0, 0, r, 0, 0); ctx = c; try { damage(id, L); } finally { ctx = was; } }
  ctx.drawImage(sheet.cv, 0, 0, W, H);
}
function damage(id, L) {
  const S = still(id), k = S.width / W, t = state.t, cut = (img, q, sx, sy, sw, sh, dx, dy, dw = sw, dh = sh) => ctx.drawImage(img, sx * q, sy * q, sw * q, sh * q, dx, dy, dw, dh), at = (i, len) => i * 17.3 + Math.floor((t + i * 1.7) / len) * 5.9; ctx.save();
  if (id === 'room' && L > 0.55) { ctx.save(); ctx.translate(0, 452); ctx.scale(1, -1); ART.draw(ctx, 'shop_tables', 0, 0, { ax: 0, ay: 0 }); ctx.restore(); } // the tables, on the ceiling
  for (let i = 0; i < Math.round(6 * L); i++) { const h = at(i, 9), x = Math.floor(hash01(h) * 1150), w = 70 + hash01(h + 1) * 190, y = 70 + hash01(h + 2) * 400; for (let a = 0; a < w; a += 7) { const len = (20 + 210 * hash01(x + a) * hash01(a + 3)) * L * (0.8 + 0.2 * Math.sin(t * 0.5 + a)); cut(S, k, x + a, y, 7, 2, x + a, y, 7.5, len); } } // paint running down
  ctx.imageSmoothingEnabled = false; const C = coarse(id); for (let i = 0; i < Math.round(8 * L); i++) { const h = at(i + 20, 8), w = 96 + 32 * Math.floor(hash01(h) * 6), q = 64 + 32 * Math.floor(hash01(h + 1) * 4), x = Math.floor(hash01(h + 2) * 72) * 16, y = 48 + Math.floor(hash01(h + 3) * 34) * 16; cut(C, 1 / 16, x + Math.round((hash01(h + 4) - 0.5) * 6) * 16 * L, y, w, q, x, y, w, q); } ctx.imageSmoothingEnabled = true; // gone blocky
  const P = tinted(id, '#ff5be8'), Q = tinted(id, '#5bfff0'); for (let i = 0; i < Math.round(16 * L); i++) { const h = at(i + 40, 7), y = 46 + hash01(h) * 640, q = 6 + hash01(h + 1) * 40, w = 260 + hash01(h + 2) * 1000, x = hash01(h + 3) * 1150 - 80, d = (hash01(h + 4) - 0.5) * 260 * L + Math.sin(t * 0.6 + i) * 9; cut(P, k, x - d, y, w, q, x - 9, y); cut(Q, k, x - d, y, w, q, x + 9, y); cut(S, k, x - d, y + 2, w - 12, q - 4, x + 6, y + 2); } // torn into strips, colours apart
  for (let i = 0; i < Math.round(5 * L); i++) { const h = at(i + 70, 9); checks(ctx, Math.floor(hash01(h) * 76) * 16, 48 + Math.floor(hash01(h + 1) * 38) * 16, 32 * (1 + Math.floor(hash01(h + 2) * 4)), 32 * (1 + Math.floor(hash01(h + 3) * 3))); }
  for (const [x, y, from, r] of HOLES[id]) if (L > from) drawHole(x, y, Math.round(r * (0.45 + 0.55 * clamp((L - from) / 0.35, 0, 1)) / 8) * 8);
  if (id === 'room' && L > 0.25) { ctx.fillStyle = '#fff3d0'; ctx.fillRect(203, 179, 80, 34); text('STAY', 243, 197, 24, '#c8402f', 'center', DISPLAY); } ctx.restore();
}
function spoilDesk() { // round three: what is left of your shop, on his desktop
  const S = still('room'), k = S.width / W, C = coarse('room'), t = state.t; ctx.save(); ctx.globalAlpha = 0.5; for (let i = 0; i < 9; i++) { const h = i * 13.1 + Math.floor((t + i * 1.9) / 10) * 3.3, w = 120 + hash01(h) * 260, q = 20 + hash01(h + 1) * 110, x = hash01(h + 2) * 1100, y = 50 + hash01(h + 3) * 500, b = i % 3 === 0; ctx.imageSmoothingEnabled = !b; const z = b ? 1 / 16 : k; ctx.drawImage(b ? C : S, hash01(h + 4) * 900 * z, hash01(h + 5) * 480 * z, w * z, q * z, x + Math.sin(t * 0.4 + i) * 10, y, w, q); } ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true; for (const [x, y, , r] of HOLES.desk) drawHole(x, y, r); ctx.restore();
}
{ const was = drawRoom; drawRoom = function (...a) { was(...a); spoil('room', rotLevel()); }; }
{ const was = backdrop; backdrop = function (bg, y) { was(bg, y); if (bg === 'bg_street') spoil('street', rotLevel()); }; }
{ const was = ART.draw; ART.draw = function (c, name, ...a) { was.call(ART, c, name, ...a); if (name === 'bg_kitchen' && c === ctx) spoil('kitchen', rotLevel()); }; }

// The people: slices of them do not line up any more, and part of what they wear is missing
function tornBust(c, id, mood) {
  const cv = document.createElement('canvas'), n = Math.abs(ART.hash(id)) % 97, [fx, fy, u] = FACES[id]; cv.width = 600; cv.height = 760; const g = cv.getContext('2d'); g.scale(2, 2); g.drawImage(ART.get(`${id}_${mood}`), 0, 0, 300, 380); g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 3; i++) checks(g, 40 + Math.floor(hash01(n + i) * 13) * 14, 278 + Math.floor(hash01(n + i + 9) * 5) * 14, 14 * (2 + i), 28, 14); g.globalCompositeOperation = 'source-over'; ART.smile(g, fx, fy, u);
  for (let y = 0, i = 0; y < 380; i++) { const h = Math.min(380 - y, 9 + hash01(n + i * 3) * 30), face = Math.abs(y + h / 2 - fy) < u * 4.5, d = hash01(n + i * 5 + 1) < 0.5 ? 0 : (hash01(n + i * 7 + 2) - 0.5) * (face ? 14 : 62); if (d) { c.globalAlpha = 0.6; c.drawImage(cv, 0, y * 2, 600, h * 2, d * 1.5, y, 300, h); c.globalAlpha = 1; } c.drawImage(cv, 0, y * 2, 600, h * 2, d, y, 300, h); y += h; }
}
for (const id in FACES) for (const m of ART.MOODS) ART.defs[`${id}~_${m}`].fn = (p, c) => tornBust(c, id, m);
const lumps = {}; function lowFood(k, n, x, y) { // his food, up close, is not food
  const id = k + n, of = heap(k, n); if (!lumps[id] || lumps[id].of !== of) { const cv = lumps[id] = document.createElement('canvas'); cv.width = cv.height = 17; const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(of, 0, 0, 17, 17); for (let i = 0; i < 22; i++) { c.fillStyle = i % 2 ? PINK : DARKINK; c.fillRect(Math.floor(hash01(i + n) * 17), Math.floor(hash01(i * 3 + n) * 17), 1, 1); } cv.of = of; } ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(lumps[id], x, y, 102, 100); ctx.restore();
}
{ const was = drawHud; drawHud = function () { was(); if (!isScare() || state.cook || scene !== 'play') return; const s = Math.floor(state.t / 6) % 4; ctx.fillStyle = '#3a2219'; ctx.fillRect(280, 4, 84, 36); text(['now', '??:??', 'late', 'NaNam'][s], 288, 22, 21, '#ff9df2', 'left'); ctx.fillStyle = '#3a2219'; ctx.fillRect(400, 4, 136, 36); text('$NaN', 404, 22, 23, '#ff9df2', 'left', DISPLAY); ctx.fillStyle = TEAL; ctx.fillRect(800, 14, 118, 17); text('Him', 910, 23, 18, '#fff', 'right'); }; }

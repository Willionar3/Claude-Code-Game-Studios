// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does the game turning on you, once, make Dev's files worth finding?
// Date: 2026-12-23
// The fight with the one who is not Dev: he orders in riddles, he takes the shop, and you delete him. There are
// no health bars. What you do to him comes off his face; what he does to you breaks squares of your kitchen.
'use strict';

function startFight(round) {
  reset(); mode = 'scare'; state.meta = dealMeta(11); state.dev = newDev(); const d = deal(), whole = tune.scare_tiles; if (round > 1) d.broke = Math.max(0, (d.broke || 0) - tune.scare_mend); setFate('r' + round, { broke: clamp(d.broke || 0, 0, whole - 3) });
  state.fight = { round, t: 0, gone: [0, 0.04, 0.34, 0.62][round], broke: deal().broke, bits: [], shake: 0, said: '', saidT: 0, over: '', overT: 0, squares: Array.from({ length: whole }, (_, i) => i).sort((a, b) => hash01(a + 5) - hash01(b + 5)) };
  ROUND[round].start(state.fight); go('fight');
}
const F = () => state.fight, heSays = (s, t = 5) => { const f = F(); f.said = fill(s); f.saidT = t; tone(120, 0.18, 'sawtooth', 0.1, 95); };
function hurtYou(n = 1) { // on his desktop he can never break the last square, so round three cannot be lost
  const f = F(); if (f.over) return; if (f.round === 3 && f.broke + n >= tune.scare_tiles) { n = tune.scare_tiles - 1 - f.broke; if (!f.stuck) { f.stuck = true; heSays('Why will this one not break?', 5); } } f.broke += n; f.shake = 0.35; sfx.bad(); noise(0.4, 300, 0.5); deal().broke = f.broke; if (f.broke >= tune.scare_tiles) { f.over = 'lose'; f.overT = 0; f.held = null; sfx.lose(); } else keepFolder(); }
function hurtHim(x, y, to) { const f = F(); f.gone = to; f.shake = 0.2; tone(320, 0.4, 'square', 0.16, 60); noise(0.25, 3000, 0.3); for (let i = 0; i < 26; i++) f.bits.push({ x: x + (rng() - 0.5) * 130, y: y + (rng() - 0.5) * 150, vx: (rng() - 0.3) * 520, vy: -120 - rng() * 420, c: i % 3 ? '#e0a878' : i % 2 ? PINK : DARKINK, s: 8 + rng() * 14, t: 1.4 }); }
function winRound() { const f = F(); if (f.over) return; f.over = 'win'; f.overT = 0; f.held = null; sfx.boom(); if (f.round === 3) f.gone = 1; }
function afterRound() {
  const f = F(), r = f.round; if (f.over === 'win') { if (r < 3) { setFate('r' + (r + 1), { broke: f.broke }); return startStory('scare' + (r + 1), () => startFight(r + 1)); } const d = deal(); mode = ''; state.fight = null; startStory('scarewin', () => { setFate('won', {}); if (!TRYSCARE) try { localStorage.setItem(SAVE, JSON.stringify({ v: 2, seed: CONFIG.seed, meta: { ...newMeta(), player: d.player, shop: d.shop, told: { pour: 1, toss: 1 }, taught: true } })); } catch (e) { /* a private window */ } sfx.win(); go('scareend'); }); return; }
  setFate('job', { job: { day: 1, hid: 0, served: 0, left: 0, up: {} } }); mode = 'scare'; startStory('scarelose', () => { mode = ''; state.fight = null; jobMorning(); });
}
// How close a swipe came to an arm: the gap between two straight lines
function toLine(px, py, x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, k = clamp(((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - x0 - dx * k, py - y0 - dy * k); }
function gap(ax, ay, bx, by, cx, cy, dx, dy) { const side = (px, py, qx, qy, x, y) => (qx - px) * (y - py) - (qy - py) * (x - px); if (side(ax, ay, bx, by, cx, cy) * side(ax, ay, bx, by, dx, dy) < 0 && side(cx, cy, dx, dy, ax, ay) * side(cx, cy, dx, dy, bx, by) < 0) return 0; return Math.min(toLine(ax, ay, cx, cy, dx, dy), toLine(bx, by, cx, cy, dx, dy), toLine(cx, cy, ax, ay, bx, by), toLine(dx, dy, ax, ay, bx, by)); }
function smack(x, y) { sfx.chop(); noise(0.12, 1500, 0.55); tone(420, 0.18, 'triangle', 0.3, 110); float(x, Math.max(90, y - 40), 'Off!', '#fff3b0', 38); for (let i = 0; i < 12; i++) F().bits.push({ x, y, vx: Math.cos(i * 0.52) * (260 + rng() * 240), vy: Math.sin(i * 0.52) * (260 + rng() * 240) - 120, c: i % 3 ? '#fff3b0' : PINK, s: 7 + rng() * 8, t: 0.6 }); }
// A strip of your own kitchen along the bottom. When every square is gone, so are you
function drawSquares() {
  const f = F(), n = tune.scare_tiles, w = W / n; for (let i = 0; i < n; i++) { const dead = f.squares.indexOf(i) < f.broke, x = i * w; if (dead) { checks(ctx, x, 664, w, 56, 14); continue; } ctx.fillStyle = i % 2 ? '#e9d2a4' : '#f3e2bd'; ctx.fillRect(x, 664, w, 56); ART.draw(ctx, 'piece_' + TRAYS[i % 9], x + w / 2, 692, { s: 0.6, ay: 0.5 }); }
  ctx.fillStyle = INK; ctx.fillRect(0, 660, W, 5); for (let i = 1; i < n; i++) ctx.fillRect(i * w - 1.5, 664, 3, 56);
}
function drawBits() { for (const b of F().bits) { ctx.globalAlpha = clamp(b.t * 2, 0, 1); ctx.fillStyle = b.c; ctx.fillRect(b.x, b.y, b.s, b.s); } ctx.globalAlpha = 1; }
function voice(x, y, w, tail = 'left') { const f = F(); if (f.saidT > 0 && !f.over) { const n = wrap(f.said, w - 34, 26).length; panel(x, y, w, n * 30.7 + 24, '#1a1424', { r: 16, tail, sh: '#0c0912' }); wrap(f.said, w - 34, 26).forEach((l, i) => text(l, x + 17, y + 28 + i * 30.7, 26, '#ff9df2', 'left')); } }
const fightHint = s => { ctx.save(); ctx.globalAlpha = 0.8 + 0.2 * Math.sin(state.t * 4); outlined(s, 640, 78, 28, GOLD, INK, 9); ctx.restore(); };

scenes.fight = {
  buttons() { const f = F(), l = hudButtons(); if (f.over) return []; return [...l, ...ROUND[f.round].buttons(f)]; },
  update(dt) {
    const f = F(); state.t += dt; f.t += dt; f.shake = Math.max(0, f.shake - dt); f.saidT = Math.max(0, f.saidT - dt); for (const b of f.bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 900 * dt; } f.bits = f.bits.filter(b => b.t > 0); music(f.round === 1 ? 'scare' : 'brawl');
    if (f.over) { strokes = []; clicks = []; f.overT += dt; if (f.overT > (f.round === 3 && f.over === 'win' ? 5 : 2.6)) afterRound(); return; } const b = this.buttons(); if (runButtons(b)) { strokes = []; if (F() !== f || scene !== 'fight') return; } ROUND[f.round].update(f, dt); strokes = []; updateFx(dt);
  },
  draw() {
    const f = F(), q = f.shake > 0 ? Math.sin(f.shake * 18) * 12 * f.shake / 0.35 : 0; ctx.save(); ctx.translate(q, q * 0.4); ROUND[f.round].draw(f); drawBits(); ctx.restore(); drawSquares(); glitch(f.round === 1 ? 0.6 : 0.8, 0.06, f.round === 1 && !(f.read >= 0) ? 'last' : 'none'); drawFx(); this.buttons().forEach(drawButton); if (f.over) this.ending(f);
  },
  ending(f) {
    const p = clamp(f.overT / 1.6, 0, 1); if (f.over === 'lose') { const n = Math.ceil(p * 45); for (let i = 0; i < n; i++) checks(ctx, (i * 7 % 45 % 9) * 143, Math.floor((i * 7 % 45) / 9) * 144, 143, 144, 18); if (f.overT > 1.2) outlined('It is all his now.', 640, 360, 56, '#fff', INK, 14); return; }
    if (f.round < 3) { outlined(f.round === 1 ? 'He forgot why he sat down.' : 'He cannot hold on.', 640, 330, 46, '#fff3d0', INK, 14); return; } ctx.fillStyle = `rgba(253,250,240,${clamp(f.overT / 3.5, 0, 1)})`; ctx.fillRect(0, 0, W, H); if (f.overT > 1 && f.overT < 4.6) text(FIGHT.last[0], 640, 360, 34, '#6b5a4a');
  },
};

// ==== Round one: the last customer =============================================================================
const LARDER = ['lettuce', 'tomato', 'cucumber', 'crouton', 'carrot', 'avocado', 'ranch', 'vinaigrette'], shelfAt = i => ({ x: 640 + (i % 4) * 152, y: 372 + Math.floor(i / 4) * 104, w: 142, h: 96 });
const ROUND = {
  1: {
    start(f) { f.n = 0; f.max = strong() > 0.6 ? 4 : 3; f.bowl = []; f.slow = 0; f.read = -1; f.order = LAST_ORDERS.slice(0, f.max); f.said = ''; },
    buttons(f) {
      if (f.read >= 0) return [{ x: 0, y: 0, w: W, h: H, ghost: true, act() { } }, { x: 292, y: 556, w: 170, h: 62, label: 'Before', size: 20, f: '#4b63b8', act() { f.read = (f.read + 9) % 10; sfx.tap(); } }, { x: 540, y: 556, w: 200, h: 62, label: 'Back to him', size: 20, f: '#6b4a38', act() { f.read = -1; sfx.tap(); } }, { x: 818, y: 556, w: 170, h: 62, label: 'Next', size: 20, f: '#4b63b8', act() { f.read = (f.read + 1) % 10; sfx.tap(); } }];
      const l = LARDER.map((k, i) => ({ ...shelfAt(i), ghost: true, k, act() { if (f.bowl.length >= 8) return sfx.no(); f.bowl.push(k); sfx.plop(); } })); l.push({ x: 640, y: 586, w: 256, h: 66, label: 'Give it to him', size: 22, off: !f.bowl.length, act() { ROUND[1].give(f); } }, { x: 906, y: 586, w: 120, h: 66, label: 'Empty', size: 18, f: '#a5622f', off: !f.bowl.length, act() { f.bowl = []; sfx.no(); } }, { x: 1036, y: 586, w: 204, h: 66, label: 'The ten files', size: 18, f: '#4b63b8', act() { f.read = f.last || 0; sfx.tap(); } }); return l;
    },
    give(f) {
      const o = f.order[f.n], got = {}; for (const k of f.bowl) got[k] = (got[k] || 0) + 1; const ok = Object.keys({ ...got, ...o.r }).every(k => (got[k] || 0) === (o.r[k] || 0)); f.bowl = []; f.slow = 0; if (!ok) { heSays(pick(FIGHT.wrong)); return hurtYou(); }
      f.n++; hurtHim(360, 330, 0.04 + 0.3 * f.n / f.max); f.wait = 6.5; heSays(o.gone, 6.5); if (f.n >= f.max) f.wait = 5;
    },
    update(f, dt) { if (f.read >= 0) { f.last = f.read; return; } if (f.wait > 0) { f.wait -= dt; if (f.wait <= 0 && f.n >= f.max) return winRound(); return; } f.slow += dt; const max = tune.last_slow - tune.last_slow_fed * strong(); if (f.slow > max) { f.slow = 0; heSays(pick(FIGHT.slow)); hurtYou(); } else if (Math.floor(f.slow / 0.9) !== Math.floor((f.slow - dt) / 0.9) && f.slow > max - 7) { noise(0.04, 420, 0.4); tone(110, 0.06, 'sine', 0.3, 70); } }, // his fingers on the counter
    draw(f) {
      drawRoom(); const who = [['kid', 540, 410, 0.24], ['farmer', 1062, 410, 0.24], ['teen', 1000, 410, 0.24], ['gran', 690, 475, 0.34], ['suit', 780, 475, 0.34]].slice(0, Math.max(0, 5 - (deal().woke || 0))); for (const [id, x, y, s] of who) person(id, 'ok', x, y, s, {}); ART.draw(ctx, 'shop_tables', 0, 240, { ax: 0, ay: 0 }); ctx.fillStyle = 'rgba(8,4,24,.72)'; ctx.fillRect(0, 0, W, H); who.forEach(([id, x, y, s]) => { const [a, b, u] = FACES[id]; ART.smile(ctx, x + (a - 150) * s, y - (380 - b) * s, u * s); });
      const g = ctx.createRadialGradient(340, 380, 60, 340, 400, 430); g.addColorStop(0, 'rgba(255,226,150,.42)'); g.addColorStop(1, 'rgba(255,226,150,0)'); ctx.fillStyle = g; ctx.fillRect(0, 44, 800, 620); person('notdev', f.wait > 0 ? 'mad' : 'ok', 340, 620, 1.24, { lean: 0.02 }); ART.draw(ctx, 'counter', 0, 434, { ax: 0, ay: 0 }); ctx.fillStyle = 'rgba(8,4,24,.5)'; ctx.fillRect(0, 560, W, 110); if (!(f.wait > 0)) drawBowl(420, 654, f.bowl, 0.62);
      const o = f.order[Math.min(f.n, f.max - 1)]; if (f.wait > 0) voice(566, 130, 640); else { bubble(o.t, 566, 100, 640, 29, { tail: 'left', f: '#e6dff0' }); voice(566, 252, 520, null); }
      if (!(f.wait > 0)) LARDER.forEach((k, i) => { const b = shelfAt(i), hot = !ptr.touch && inside(b, ptr.x, ptr.y), n = f.bowl.filter(q => q === k).length; panel(b.x, b.y - (hot ? 2 : 0), b.w, b.h, '#f3e2bd', { r: 12, sh: '#cbb283' }); ART.draw(ctx, ING[k].bottle ? 'bottle_' + k : 'piece_' + k, b.x + b.w / 2, b.y + 38, { s: ING[k].bottle ? 0.3 : 0.85, ay: 0.5, rot: ING[k].bottle ? 1.1 : 0 }); text(ING[k].name, b.x + b.w / 2, b.y + 80, 20, INK); if (n) { panel(b.x + b.w - 34, b.y - 6, 38, 32, GREEN, { r: 8, ink: 3 }); text(n, b.x + b.w - 15, b.y + 10, 19, '#fff', 'center', DISPLAY); } });
      if (f.read >= 0) { ctx.fillStyle = 'rgba(8,4,24,.8)'; ctx.fillRect(0, 0, W, H); const [name, L] = FILES[f.read]; windowBox(250, 70, 780, 466, name); let y = 158; for (const l of L) y += para(l, 290, y, 700, 27, '#26304f', 'left', 1.22) * 33 + 16; text(`File ${f.read + 1} of 10. He is waiting.`, 640, 508, 20, '#6b769c'); }
    },
  },
  // ==== Round two: he takes the shop. Hands come for the trays; you chop, and throw =================================
  2: {
    start(f) { f.x = 640; f.hits = 0; f.max = Math.round(tune.giant_hits + tune.giant_hits_fed * strong()); f.trays = ['tomato', 'lettuce', 'cucumber', 'carrot', 'avocado'].map((k, i) => ({ k, i, whole: 1, cut: 0, n: 0, wait: 0 })); f.hands = []; f.grab = 3; f.mouth = tune.giant_mouth; f.fly = []; f.tip = 0; },
    buttons: () => [], at: i => [196 + i * 222, 590],
    face: f => ({ x: f.x, y: 262, rx: 172, ry: 190 }), handAt(f, h) { const [tx, ty] = this.at(h.i), p = h.p * h.p * (3 - 2 * h.p); return [h.x0 + (tx - h.x0) * p, -60 + (ty + 56) * p]; },
    // the whole path of the swipe counts, not only where the pointer was seen, and so does his whole forearm
    onHand(f, h, x0, y0, x, y) { const [hx, hy] = this.handAt(f, h), d = Math.hypot(hx - h.x0, hy + 60) || 1, ux = (hx - h.x0) / d, uy = (hy + 60) / d; return gap(x0, y0, x, y, hx + ux * 60, hy + uy * 60, hx - ux * 320, hy - uy * 320) < tune.swat_reach; },
    update(f, dt) {
      const left = f.hits / f.max; f.x = 640 + Math.sin(f.t * 0.62) * 190 + Math.sin(f.t * 1.7) * 30; f.mouth -= dt; if (f.mouth < -tune.giant_open) f.mouth = tune.giant_mouth * (0.7 + rng() * 0.6); const open = f.mouth < 0;
      if ((f.grab -= dt) <= 0) { f.grab = tune.giant_grab + (tune.giant_grab_end - tune.giant_grab) * left; const busy = f.hands.map(h => h.i), free = f.trays.filter(t => !busy.includes(t.i) && !t.wait); if (free.length) { const i = pick(free).i; f.hands.push({ i, p: 0, x0: i < 2 ? -160 : i > 2 ? 1440 : rng() < 0.5 ? 300 : 980, back: 0 }); tone(150, 0.4, 'sine', 0.2, 90); } }
      f.trail = (f.trail || []).filter(q => (q[2] -= dt) > 0); for (const h of f.hands) { if (h.back) { h.p -= dt * 2.2; h.hurt = Math.max(0, (h.hurt || 0) - dt); continue; } if ((h.p += dt / tune.giant_reach) >= 1) { const t = f.trays[h.i]; h.back = 1; h.took = t.k; t.whole = 0; t.n = 0; t.wait = 2.6; if (f.held && f.held.i === h.i) f.held = null; if (rng() < 0.6) heSays(pick(FIGHT.grab), 2.4); hurtYou(); if (f.over) return; } } f.hands = f.hands.filter(h => h.p > 0 || !h.back);
      for (const t of f.trays) if (t.wait && (t.wait -= dt) <= 0) { t.wait = 0; t.whole = 1; t.cut = 0; t.n = 0; sfx.plop(); }
      for (const [x, y, start] of strokes) {
        const d = start ? 0 : Math.hypot(x - f.px, y - f.py); if (start) { f.held = null; f.px = x; f.py = y; f.trail = []; const t = f.trays.find(q => { const [a, b] = this.at(q.i); return Math.abs(x - a) < 104 && Math.abs(y - b) < 66; }); if (t && t.n > 0 && !f.hands.some(h => !h.back && this.onHand(f, h, x, y, x, y))) f.held = { i: t.i, k: t.k, x, y, x0: x, y0: y }; }
        f.trail.push([x, y, 0.22]); for (const h of f.hands) if (!h.back && this.onHand(f, h, f.px, f.py, x, y)) { const [hx, hy] = this.handAt(f, h); h.back = 1; h.hurt = 0.4; h.way = x === f.px ? (hx < 640 ? -1 : 1) : Math.sign(x - f.px); f.tip = Math.max(f.tip, 1); f.grab = Math.max(f.grab, 0.7); f.shake = 0.12; smack(hx, hy); }
        if (f.held) { f.held.x = x; f.held.y = y; } else for (const t of f.trays) { const [a, b] = this.at(t.i); if (t.whole && Math.abs(x - a) < 104 && Math.abs(y - b) < 66 && !f.hands.some(h => !h.back && h.i === t.i && h.p > 0.75)) { const c = Math.floor(t.cut / 90); t.cut += d; if (Math.floor(t.cut / 90) > c) sfx.chop(); if (t.cut > 270) { t.whole = 0; t.n = tune.giant_pieces; sfx.clean(); f.tip = Math.max(f.tip, 1); } } }
        f.px = x; f.py = y;
      }
      if (f.held && !ptr.down) { const h = f.held, dx = h.x - h.x0, dy = h.y - h.y0; f.held = null; if (dy < -36) { const t = f.trays[h.i], F2 = this.face(f), a = Math.atan2(dy, dx), b = Math.atan2(F2.y - h.y, F2.x - h.x); let q = b - a; while (q > Math.PI) q -= Math.PI * 2; while (q < -Math.PI) q += Math.PI * 2; const g = a + clamp(q, -0.3, 0.3); if (--t.n <= 0) t.wait = 1.4; f.fly.push({ k: h.k, x: h.x, y: h.y, vx: Math.cos(g) * 1250, vy: Math.sin(g) * 1250, t: 0 }); noise(0.15, 1200, 0.3); f.tip = 2; } }
      for (const o of f.fly) { o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; const c = this.face(f); if (o.t > 0.12 && ((o.x - c.x) / c.rx) ** 2 + ((o.y - c.y) / c.ry) ** 2 < 0.8) { o.dead = 1; if (open) { f.hits = Math.max(0, f.hits - 1); f.gone = 0.34 + 0.28 * f.hits / f.max; heSays(pick(FIGHT.ate), 2.6); tone(200, 0.3, 'sine', 0.4, 90); float(c.x, c.y - 120, 'He ate it.', '#ff9df2', 30); f.mouth = tune.giant_mouth; } else { f.hits++; hurtHim(o.x, o.y, 0.34 + 0.28 * f.hits / f.max); f.pain = 0.5; if (rng() < 0.3) heSays(pick(FIGHT.hit), 2.4); if (f.hits >= f.max) return winRound(); } } } f.fly = f.fly.filter(o => !o.dead && o.y > -80 && o.x > -80 && o.x < W + 80); f.pain = Math.max(0, (f.pain || 0) - dt);
    },
    draw(f) {
      drawRoom(); const g = ctx.createRadialGradient(f.x, 300, 120, 640, 300, 700); g.addColorStop(0, 'rgba(120,0,110,.45)'); g.addColorStop(1, 'rgba(6,2,16,.82)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); const open = f.mouth < 0 && !f.over, warn = f.mouth < 0.6 && f.mouth > 0; bigFace(f.pain > 0 || f.over ? 'mad' : open ? 'happy' : 'ok', lost(), f.x, 262 + 186 * 2.3 + (open ? 14 : warn ? 14 * (1 - f.mouth / 0.6) : 0) + (f.over ? f.overT * 220 : Math.sin(f.t * 1.3) * 8), 2.3, Math.sin(f.t * 0.9) * 0.03);
      ctx.fillStyle = '#b97a45'; ctx.fillRect(0, 520, W, 150); ctx.fillStyle = '#dca367'; ctx.fillRect(0, 520, W, 16); ctx.fillStyle = INK; ctx.fillRect(0, 516, W, 5); ctx.fillRect(0, 536, W, 3);
      for (const t of f.trays) { const [x, y] = this.at(t.i); panel(x - 100, y - 58, 200, 118, '#c9d2d8', { sh: '#96a3ad', r: 12 }); panel(x - 86, y - 46, 172, 92, '#8b98a3', { r: 8, ink: 3 }); if (t.wait) { if (t.whole === 0 && t.n <= 0) checks(ctx, x - 40, y - 24, 80, 48, 16); continue; } if (t.whole) { const c = Math.floor(t.cut / 90); ART.draw(ctx, 'raw_' + t.k, x, y, { s: 0.36, ay: 0.5 }); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.setLineDash(i < c ? [] : [6, 6]); ctx.beginPath(); ctx.moveTo(x - 36 + i * 36, y - 34); ctx.lineTo(x - 36 + i * 36, y + 34); ctx.stroke(); } ctx.setLineDash([]); } else for (let i = 0; i < t.n - (f.held && f.held.i === t.i ? 1 : 0); i++) ART.draw(ctx, 'piece_' + t.k, x + (i - 1) * 46, y + (i % 2 ? 9 : -6), { s: 0.95, ay: 0.5, rot: i * 1.3 }); }
      for (const h of f.hands) { const [x, y] = this.handAt(f, h), a = Math.atan2(y + 60, x - h.x0) + Math.PI / 2; const hit = h.hurt ? h.hurt / 0.4 : 0; ctx.save(); ctx.translate(x + (h.way || 0) * 130 * Math.sin(hit * Math.PI), y); ctx.rotate(a + (h.way || 0) * 0.5 * Math.sin(hit * Math.PI)); ctx.lineCap = 'butt'; for (const [w, c] of [[78, INK], [68, '#5b8f4e']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, 190); ctx.lineTo(0, 1200); ctx.stroke(); } ART.draw(ctx, 'dev_open', 0, 0, { s: 1.5, ay: 0.4, flip: h.i > 2 }); if (h.took) ART.draw(ctx, 'raw_' + h.took, 0, -40, { s: 0.3, ay: 0.5 }); ctx.restore(); }
      if (f.trail && f.trail.length > 1 && !f.held) { ctx.save(); ctx.lineCap = 'round'; for (let i = 1; i < f.trail.length; i++) { const [a, b, q] = f.trail[i], [c, d] = f.trail[i - 1]; ctx.globalAlpha = q * 3; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3 + q * 50; ctx.beginPath(); ctx.moveTo(c, d); ctx.lineTo(a, b); ctx.stroke(); } ctx.restore(); }
      for (const o of f.fly) ART.draw(ctx, 'piece_' + o.k, o.x, o.y, { s: 1.5 - o.t, ay: 0.5, rot: o.t * 14 }); if (f.held) ART.draw(ctx, 'piece_' + f.held.k, f.held.x, f.held.y, { s: 1.4, ay: 0.5 });
      const hand = f.hands.some(h => !h.back && h.p > 0.25); fightHint(open ? 'His mouth is open. Do not feed him!' : hand && f.t < 40 ? 'Swipe his hands away!' : f.tip < 1 ? 'Rub a tray to chop it' : f.tip < 2 ? 'Now flick a piece at his face' : 'Throw everything!'); voice(40, 110, 330, null);
    },
  },
  // ==== Round three: ten files, one trash can, and windows that will not take yes for an answer ======================
  3: {
    start(f) { f.files = FILES.map((q, i) => ({ i, x: 96 + (i % 2) * 128, y: 116 + Math.floor(i / 2) * 108, hx: 96 + (i % 2) * 128, hy: 116 + Math.floor(i / 2) * 108, gone: false })); f.wins = []; f.pop = 3; f.copies = 1; f.many = 0; f.thief = tune.trash_thief; f.hand = null; f.last = null; f.crowd = 0; },
    buttons: () => [], trash: { x: 1166, y: 560, r: 92 }, inTrash(x, y) { return Math.hypot(x - this.trash.x, y - this.trash.y) < this.trash.r; }, live: f => f.files.filter(q => !q.gone),
    open(f) { const live = this.live(f), ask = rng() < 0.55; const near = pick(live), w = ask ? 336 : 230, h = ask ? 186 : 206, x = clamp((rng() < 0.6 ? near.x + 40 : 460 + rng() * 420) - w / 4, 20, 930 - w), y = clamp((rng() < 0.6 ? near.y : 120 + rng() * 300) - 40, 60, 440); const n = ++f.copies, q = pick(FIGHT.ask), no = pick(FIGHT.no); f.wins.push({ kind: ask ? 'ask' : 'copy', x, y, w, h, n, q, no }); if (f.wins.length > 14) f.wins.shift(); sfx.bell(); },
    btn: (w, i) => ({ x: w.x + 18 + i * ((w.w - 48) / 2 + 12), y: w.y + w.h - 58, w: (w.w - 48) / 2, h: 44 }),
    swat(f, x0, y0, x, y) { const o = f.hand, d = Math.hypot(this.trash.x - o.x, this.trash.y - o.y) || 1, ux = (this.trash.x - o.x) / d, uy = (this.trash.y - o.y) / d; if (gap(x0, y0, x, y, o.x + ux * 30, o.y + uy * 30, o.x - ux * 130, o.y - uy * 130) > tune.swat_reach) return false; f.hand = null; f.thief = tune.trash_thief; smack(o.x, o.y); return true; },
    grab(f, x, y) {
      for (let i = f.wins.length - 1; i >= 0; i--) { const w = f.wins[i]; if (!inside(w, x, y)) continue; f.wins.splice(i, 1); if (w.kind === 'ask' && [0, 1].some(j => inside(this.btn(w, j), x, y))) { this.wrong(f); return; } f.wins.push(w); f.held = { w, dx: x - w.x, dy: y - w.y }; sfx.tap(); return; }
      if (f.last) { if (Math.hypot(x - f.last.x, y - f.last.y) < 74) { f.held = { last: true, t: 0 }; f.last.n++; tone(300, 0.3, 'sawtooth', 0.16, 120); } return; }
      const q = this.live(f).slice().reverse().find(o => Math.abs(x - o.x) < 52 && Math.abs(y - o.y) < 52); if (!q) return; if (q.i === 9) { heSays('Not that one.', 2.5); sfx.no(); return; } f.held = { q }; sfx.tap();
    },
    wrong(f) { const back = f.files.filter(q => q.gone && q.i < 9).pop(); heSays('Thank you. I knew you would stay.', 3); if (back) { this.restore(f, back); } hurtYou(); },
    restore(f, q) { Object.assign(q, { gone: false, x: q.hx, y: q.hy }); f.gone = this.much(f); },
    much: f => 0.62 + 0.3 * f.files.filter(q => q.gone).length / 10,
    update(f, dt) {
      for (const [x, y, start] of strokes) { if (f.hand && this.swat(f, start ? x : f.px, start ? y : f.py, x, y)) { f.px = x; f.py = y; f.held = null; continue; } f.px = x; f.py = y; if (start) { f.held = null; this.grab(f, x, y); if (f.over) return; } } const h = f.held;
      if (h) { if (h.w) { h.w.x = ptr.x - h.dx; h.w.y = ptr.y - h.dy; } else if (h.q) { h.q.x = ptr.x; h.q.y = ptr.y; } }
      if (h && !ptr.down) { f.held = null; if (h.w && this.inTrash(ptr.x, ptr.y)) { f.wins = f.wins.filter(w => w !== h.w); noise(0.3, 700, 0.4); sfx.plop(); } else if (h.w) { h.w.x = clamp(h.w.x, 0, 1100); h.w.y = clamp(h.w.y, 48, 560); } if (h.q) { if (this.inTrash(h.q.x, h.q.y)) { h.q.gone = true; noise(0.35, 700, 0.5); hurtHim(640, 300, this.much(f)); heSays(FIGHT.file[f.files.filter(q => q.gone).length - 1] || '', 3.6); if (this.live(f).length === 1) { f.wins = []; f.hand = null; const o = this.live(f)[0]; f.last = { x: o.x, y: o.y, n: 0, t: 0, slip: 0 }; } } else { h.q.x = clamp(h.q.x, 50, 1000); h.q.y = clamp(h.q.y, 90, 600); } } }
      if (f.last) return this.end(f, dt); if ((f.pop -= dt) <= 0) { f.pop = tune.trash_pop - tune.trash_pop_fed * strong(); this.open(f); }
      if (f.wins.length >= tune.trash_many) { if ((f.crowd += dt) > 3) { f.crowd = 0; hurtYou(); if (f.over) return; } } else f.crowd = 0; // too many of him at once
      if (!f.hand) { if (f.files.some(q => q.gone) && (f.thief -= dt) <= 0) f.hand = { x: 1340, y: 250, t: 0 }; } else { const o = f.hand, d = Math.hypot(this.trash.x - o.x, this.trash.y - o.y), v = 175 * dt; if (d < 14) { const b = f.files.filter(q => q.gone).pop(); if (b) this.restore(f, b); f.hand = null; f.thief = tune.trash_thief; heSays('I only want to keep this one.', 3); hurtYou(); } else { o.x += (this.trash.x - o.x) / d * v; o.y += (this.trash.y - o.y) / d * v; } }
    },
    end(f, dt) { // the last file does not want to go: it runs, and it pulls
      const o = f.last, T = this.trash; o.t += dt; if (o.t > 9) { o.t = 0; heSays('Please.', 2); hurtYou(); if (f.over) return; } const h = f.held;
      if (h && h.last) { h.t += dt; const pull = Math.min(0.5, 0.16 + 0.1 * o.n) * 60 * dt; o.x += (ptr.x - o.x) * pull * 0.6 + (rng() - 0.5) * 16; o.y += (ptr.y - o.y) * pull * 0.6 + (rng() - 0.5) * 16; if (!ptr.down) f.held = null; else if (h.t > tune.trash_grip + 0.45 * o.n) { f.held = null; o.vx = -900; o.vy = -260 + rng() * 500; sfx.no(); } if (this.inTrash(o.x, o.y)) { f.files[9].gone = true; hurtHim(640, 300, 0.98); return winRound(); } return; }
      const dx = o.x - ptr.x, dy = o.y - ptr.y, d = Math.hypot(dx, dy) || 1; if (d < 170 && !ptr.touch && o.n < 3) { o.vx = (o.vx || 0) + dx / d * 1500 * dt; o.vy = (o.vy || 0) + dy / d * 1500 * dt; } o.vx = ((o.vx || 0) + Math.sin(f.t * 2.1) * 90 * dt) * (1 - 2.4 * dt); o.vy = ((o.vy || 0) + Math.cos(f.t * 1.7) * 90 * dt) * (1 - 2.4 * dt); o.x += o.vx * dt; o.y += o.vy * dt; if (o.x < 70 || o.x > 960) { o.x = clamp(o.x, 70, 960); o.vx *= -0.8; } if (o.y < 110 || o.y > 590) { o.y = clamp(o.y, 110, 590); o.vy *= -0.8; }
    },
    window(w, title, face) { panel(w.x, w.y, w.w, w.h, '#12182c', { r: 6 }); ctx.fillStyle = '#4b63b8'; ctx.fillRect(w.x + 4, w.y + 4, w.w - 8, 32); text(title, w.x + 14, w.y + 21, 16, '#fff', 'left', MONO); ctx.save(); ctx.beginPath(); ctx.rect(w.x + 4, w.y + 36, w.w - 8, w.h - 40); ctx.clip(); const s = w.w / 300 * 1.2; person(`notdev`, face, w.x + w.w / 2, w.y + w.h + 100 * s, s, { id: w.n || 0 }); ctx.restore(); },
    draw(f) {
      ctx.fillStyle = '#1d2440'; ctx.fillRect(0, 0, W, H); spoilDesk(); dust(); glitch(0.8, 0); const T = this.trash, over = f.held && (f.held.last ? this.inTrash(f.last.x, f.last.y) : this.inTrash(ptr.x, ptr.y)); this.window({ x: 436, y: 92, w: 420, h: 384 }, f.last ? 'dev.exe' : 'dev.exe - NOT RESPONDING', f.over || f.last ? 'mad' : 'ok');
      ctx.save(); ctx.translate(T.x, T.y); ctx.strokeStyle = over ? GOLD : '#dfe6ff'; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.fillStyle = '#2f3a63'; ctx.beginPath(); ctx.moveTo(-52, -46); ctx.lineTo(-40, 70); ctx.lineTo(40, 70); ctx.lineTo(52, -46); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-66, over ? -74 : -52); ctx.lineTo(66, over ? -58 : -52); ctx.stroke(); ctx.restore(); text(`${f.files.filter(q => q.gone).length} of 10`, T.x, T.y + 86, 20, '#dfe6ff');
      for (const q of f.files) { if (q.gone) { ART.draw(ctx, 'file_icon', q.hx, q.hy, { s: 0.72, ay: 0.5, alpha: 0.12 }); continue; } if (f.last || (f.held && f.held.q === q)) continue; ART.draw(ctx, 'file_icon', q.x, q.y - 8, { s: 0.72, ay: 0.5 }); text(FILES[q.i][0].replace('.txt', '').slice(0, 14), q.x, q.y + 36, 17, '#dfe6ff'); }
      for (const w of f.wins) { if (w.kind === 'copy') { this.window(w, `dev (${w.n}).exe`, w.n % 3 ? 'ok' : 'happy'); continue; } panel(w.x, w.y, w.w, w.h, '#eef1fa', { r: 6 }); ctx.fillStyle = '#c0392b'; ctx.fillRect(w.x + 4, w.y + 4, w.w - 8, 32); text(fill(w.q[0]), w.x + 14, w.y + 21, 16, '#fff', 'left', MONO); para(w.q[1], w.x + w.w / 2, w.y + 76, w.w - 30, 23, INK, 'center'); w.no.forEach((s, i) => { const b = this.btn(w, i); panel(b.x, b.y, b.w, b.h, '#4b63b8', { r: 8, ink: 3 }); text(s, b.x + b.w / 2, b.y + b.h / 2, 18, '#fff', 'center', DISPLAY); }); }
      if (f.held && f.held.q) ART.draw(ctx, 'file_icon', f.held.q.x, f.held.q.y, { s: 0.86, ay: 0.5, rot: -0.12 }); if (f.last && !f.over) { const o = f.last; ART.draw(ctx, 'file_icon', o.x, o.y, { s: 1.15, ay: 0.5, rot: Math.sin(state.t * 23) * 0.08 }); text('unsent_message.txt', o.x, o.y + 62, 19, '#ff9df2'); }
      if (f.hand) { ART.draw(ctx, 'dev_point', f.hand.x, f.hand.y, { s: 0.7, rot: -2.4, ay: 0.1 }); } fightHint(f.last ? 'Catch the last one. Do not let go.' : f.hand ? 'He is reaching into the trash. Swat his hand!' : f.wins.length >= tune.trash_many - 1 ? 'Too many windows! Drag them into the trash' : 'Drag the files into the trash'); voice(882, 110, 330, null);
    },
  },
};
scenes.scareend = {
  buttons() { return [{ x: 520, y: 600, w: 240, h: 72, label: 'Day 1', size: 26, act() { reset(); const s = loadSave(); state.meta = s ? Object.assign(newMeta(), s.meta) : { ...newMeta(), player: deal().player, shop: deal().shop }; morning(); } }]; },
  update(dt) { state.t += dt; music('shop'); runButtons(this.buttons()); },
  draw() { drawRoom(); ctx.fillStyle = 'rgba(255,214,120,.18)'; ctx.fillRect(0, 0, W, H); ART.draw(ctx, 'counter', 0, 470, { ax: 0, ay: 0 }); ART.draw(ctx, 'cat_happy', 900, 632, { s: 0.8 }); ART.draw(ctx, 'file_icon', 1090, 600, { s: 0.9, ay: 0.5, rot: 0.1 }); text('thank_you.txt', 1090, 652, 20, '#fff3d0'); outlined('You let him go', 640, 120, 64, GOLD, INK, 14); panel(330, 200, 620, 200, '#fffaf0', { r: 14 }); para('Dev is gone from the shop. Chapter 1 starts again from day 1, and from now on you do your own prep.', 640, 242, 560, 27, INK, 'center'); text('He asked for one thing. You gave him the other.', 640, 362, 24, '#8a5a34'); this.buttons().forEach(drawButton); },
};

// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do blinking, talking people make the shop and the story feel alive?
// Date: 2026-12-23
// Everything that moves on its own: how people breathe, blink, glance and talk, steam, and what goes on in
// each room. It is only for show: nothing here changes an order, a timer or the save, or uses the game's dice.
'use strict';

// ==== People =========================================================================================
const bump = q => q <= 0 || q >= 1 ? 0 : Math.sin(q * Math.PI) ** 2, seedOf = {}, HELD = { dev: 1, influ: -1, inspector: -1 }; // HELD: which side has a free hand (1 right)
function lips(s, n) { // the mouth for the letters being said: 0 shut, 1 small, 2 big, 3 "oh"
  if (n >= s.length) return 0; const ch = s[Math.floor(n / 3) * 3].toLowerCase(); return ' .,!?;:"\'mbp\n'.includes(ch) ? 0 : 'aei'.includes(ch) ? 2 : 'ouwq'.includes(ch) ? 3 : 1;
}
const spoken = new WeakMap(); // who is saying what, and since when
function speaks(who, s, rate = 24) { // for a person whose words show all at once
  let v = spoken.get(who); if (!v || v.s !== s) { v = { s, at: state.t }; spoken.set(who, v); } const t = state.t - v.at, long = Math.min(s.length, 70) / rate; if (s === '...' || t < 0 || t > long) return {};
  return { mouth: lips(s, t * rate), talk: true, hand: s.length % 3 ? clamp(Math.min(t / 0.25, (long - t) / 0.25), 0, 1) : 0, kind: /\?|you|this|that/i.test(s) ? 'point' : 'open' };
}
function person(id, mood, x, y, s, o = {}) {
  const alpha = o.alpha === undefined ? 1 : o.alpha; if (o.flipped) { ART.draw(ctx, `${id}_${mood}`, x, o.top, { s, sy: -1, ay: 1, alpha }); return; } const own = seedOf[id] = seedOf[id] || Math.abs(ART.hash(id)) % 997 / 10, seed = own + (o.id || 0) * 1.7, t = state.t + seed, L = tune.life; if (o.tap) y -= o.tap * 5;
  const hop = o.walk ? Math.abs(Math.sin(t * 9)) * 9 : o.joy ? Math.abs(Math.sin(state.t * 8)) * 22 * s : 0, shake = mood === 'mad' && !o.walk && o.live ? Math.sin(t * 38) * 1.4 : 0;
  // every few seconds they lean, stretch or look at something; which one depends on the person and the moment
  const beatN = Math.floor(t / 4.3), q = t / 4.3 - beatN, r = hash01(beatN * 13.7 + own), idle = o.walk ? 0 : bump(q * 1.6 - 0.2), lean = (Math.sin(t * 0.9) * 0.012 + Math.sin(t * 0.37 + own) * 0.012 + (r < 0.4 ? (r < 0.2 ? -1 : 1) * 0.045 * idle : 0) + (o.lean || 0)) * L, up = (Math.sin(t * 2.2) * 0.011 + (r > 0.85 ? 0.022 * idle : 0) + (o.talk ? Math.sin(state.t * 9) * 0.008 + (o.mouth === 2 ? 0.012 : 0) : 0) - (o.nod ? bump((t % 2.9) / 0.5) * 0.028 : 0)) * L;
  const name = `${id}_${mood}`, d = ART.defs[name], sway = Math.sin(t * 0.6) * 3 * s * L; ctx.save(); ctx.translate(x + shake + sway, y - hop); ctx.transform(1, 0, -lean, 1, 0, 0); ctx.scale(s * (o.flip ? -1 : 1) * (1 - up * 0.7), s * (1 + up)); if (alpha < 1) ctx.globalAlpha *= alpha; const put = im => { if (im) ctx.drawImage(im, -d.w / 2, -d.h, d.w, d.h); }; put(ART.get(name)); if (s > 0.35) ART.ready(name);
  const eye = t % (2.7 + own % 2.3), look = o.look || (!o.talk && mood === 'ok' && r > 0.4 && r < 0.72 && q > 0.25 && q < 0.7); if (eye < 0.13 || (hash01(Math.floor(t / 5) + own) > 0.7 && eye > 0.26 && eye < 0.37)) put(ART.face(name + '_blink')); else if (look) put(ART.face(name + '_look')); if (o.mouth) put(ART.face(`${name}_talk${o.mouth}`)); ctx.restore();
  if (o.foot > y - hop) { const im = ART.get(name), w = d.w * s; ctx.save(); if (alpha < 1) ctx.globalAlpha = alpha; ctx.drawImage(im, 0, im.height * 0.975, im.width, im.height * 0.01, x + shake + sway - w / 2, y - hop - 3, w, o.foot - y + hop + 3); ctx.restore(); } // foot: a bust standing further back is carried on down to the counter
  if (id === 'dev' && s > 0.35 && !o.flip) steam(x + sway - 104 * s, y - hop - 92 * s, 2, '#fff', 0.5 * alpha, 0.5 * s + 0.2);
  if (o.hand > 0 && ART.defs[id + '_open']) { const side = (HELD[id] || o.side || 1), e = o.hand * o.hand * (3 - 2 * o.hand); ART.draw(ctx, `${id}_${o.kind || 'open'}`, x + sway + side * 112 * s, y + (o.sink || 0) + (1 - e) * 190 * s, { s: s * 0.72, rot: side * 0.2 + Math.sin(state.t * (o.wave ? 13 : 5) + own) * (o.wave ? 0.2 : 0.07), alpha, flip: side < 0 }); }
}

// ==== Steam and smoke: soft ribbons that thin out as they rise =======================================
function steam(x, y, n = 3, col = '#fff', a = 0.45, k = 1) {
  ctx.save(); ctx.fillStyle = col; for (let i = 0; i < n; i++) {
    const h = hash01(i * 7.3 + Math.round(x / 40)), q = (state.t * (0.34 + h * 0.14) + i / n + h) % 1, len = (66 + h * 26) * k, foot = y - q * 62 * k, L = [], R = [], wide = (3.5 + 4 * q) * k, x0 = x + (i - (n - 1) / 2) * 27 * k;
    for (let j = 0; j <= 14; j++) { const p = j / 14, up = foot - p * len, w = wide * Math.sin(Math.PI * (0.08 + p * 0.9)), c = x0 + Math.sin(p * 5.4 - state.t * 2.6 + i * 2) * (3 + 9 * p * (0.5 + q)) * k; L.push([c - w, up]); R.unshift([c + w, up]); }
    const all = L.concat(R), f = a * Math.sin(q * Math.PI); ctx.beginPath(); all.forEach(([u, v], j) => j ? ctx.lineTo(u, v) : ctx.moveTo(u, v)); ctx.globalAlpha = f * 0.85; ctx.fill(); ctx.globalAlpha = f * 0.3; ctx.strokeStyle = col; ctx.lineWidth = 8 * k; ctx.lineJoin = 'round'; ctx.stroke();
  } ctx.restore();
}

// ==== Rooms: what goes on behind everyone. Same places as in the room pictures, 1280 x 720 ============
const dot = (x, y, r, c, a = 1) => { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }, inked = (c, w = 3) => { ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.stroke(); };
function within(boxes, fn) { ctx.save(); ctx.beginPath(); for (const [x, y, w, h] of boxes) ctx.rect(x, y, w, h); ctx.clip(); fn(); ctx.restore(); }
function butterfly(i, c) { const t = state.t * 0.32 + i * 9, x = 640 + Math.sin(t * 1.3 + i) * 560, y = 240 + Math.sin(t * 2.7) * 90 + Math.sin(t * 9) * 12, f = Math.abs(Math.sin(state.t * 13 + i)); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.cos(t * 1.3 + i) * 0.4); ctx.lineJoin = 'round'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 9 * f, -5, 10 * f + 1, 11, s * 0.5, 0, 7); inked(c); ctx.beginPath(); ctx.ellipse(s * 7 * f, 8, 7 * f + 1, 8, -s * 0.4, 0, 7); inked(c); } ctx.fillStyle = INK; ctx.fillRect(-2, -10, 4, 22); ctx.restore(); }
function motes(n, c, x0, x1, y0, y1, a = 0.6) { ctx.save(); for (let i = 0; i < n; i++) { const h = hash01(i + 3), t = state.t * (0.03 + h * 0.04) + h * 9; dot(x0 + (x1 - x0) * ((hash01(i * 3.1) + Math.sin(t * 5) * 0.05 + t * 0.3) % 1), y1 - (y1 - y0) * (t % 1), 1.6 + h * 2.4, c, a * Math.sin((t % 1) * Math.PI)); } ctx.restore(); }
function bird(i) { const t = (state.t * 0.05 + i * 0.37) % 1.4, x = -60 + t * 1400, y = 90 + i * 34 + Math.sin(state.t + i) * 10, f = Math.sin(state.t * 10 + i) * 6; ctx.save(); ctx.strokeStyle = 'rgba(47,28,20,.65)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 11, y - f); ctx.quadraticCurveTo(x - 4, y - 5, x, y); ctx.quadraticCurveTo(x + 4, y - 5, x + 11, y - f); ctx.stroke(); ctx.restore(); }
function cloud(x, y, k) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); for (const [a, b, r] of [[-34, 4, 17], [-10, -6, 24], [20, -2, 20], [40, 6, 13]]) dot(a, b, r, '#fff', 0.55); ctx.restore(); }
function car(x, y, c, back) { ctx.save(); ctx.translate(x, y + Math.sin(state.t * 22) * 0.8); ctx.scale(back ? -1 : 1, 1); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-74, 0); ctx.lineTo(-72, -27); ctx.lineTo(-42, -31); ctx.lineTo(-24, -56); ctx.lineTo(24, -56); ctx.lineTo(44, -31); ctx.lineTo(70, -25); ctx.lineTo(74, 0); ctx.closePath(); inked(c, 4); ctx.beginPath(); ctx.moveTo(-32, -31); ctx.lineTo(-19, -49); ctx.lineTo(19, -49); ctx.lineTo(34, -31); ctx.closePath(); inked('#ffe9a0'); for (const w of [-42, 42]) { ctx.beginPath(); ctx.arc(w, 0, 14, 0, 7); inked('#3a3038', 4); const a = state.t * 14; dot(w + Math.cos(a) * 5, Math.sin(a) * 5, 3, '#cfd6da'); } ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.moveTo(74, -20); ctx.lineTo(190, -34); ctx.lineTo(190, 12); ctx.lineTo(74, -10); ctx.fill(); ctx.restore(); }
const PANES = [59, 315, 571, 827, 1083].map(x => [x, 208, 142, 181]), DOTW = [[62, 102, 267, 206], [382, 102, 517, 206], [951, 102, 278, 206]], BULB = [[21, 53], [61, 62], [101, 70], [141, 75], [181, 78], [221, 78], [260, 73], [301, 61], [341, 54], [381, 53], [421, 54], [461, 61], [501, 70], [541, 75], [581, 78], [621, 78], [661, 73], [701, 62], [741, 53], [781, 53]], HOOD = [[137, 296], [540, 310], [740, 282], [940, 302], [1140, 287]];
const LIFE = {
  room_cobb() { bird(0); bird(1); motes(16, '#fff6c8', 0, 1280, 60, 520); butterfly(1, '#ffb347'); butterfly(4, '#f7f0a0'); },
  room_marisol() { // a train goes by every so often
    const t = state.t % 11; within(PANES, () => { if (t < 3.4) { const x0 = 1500 - t / 3.4 * 3300; for (let i = 0; i < 4; i++) { const x = x0 + i * 400; ctx.fillStyle = '#c65a2e'; ctx.fillRect(x, 262, 388, 130); ctx.fillStyle = '#f6e7c4'; ctx.fillRect(x, 336, 388, 14); ctx.fillStyle = '#ffe9a0'; for (let j = 0; j < 5; j++) ctx.fillRect(x + 22 + j * 74, 280, 50, 42); ctx.fillStyle = INK; ctx.fillRect(x, 258, 388, 5); } } else { cloud(((state.t * 14) % 1500) - 100, 246, 0.8); cloud(((state.t * 14 + 760) % 1500) - 100, 268, 0.6); } });
    ctx.fillStyle = INK; for (const [x, y, w, h] of PANES) ctx.fillRect(x + w / 2 - 2, y, 5, h); ctx.save(); ctx.translate(899, 75); ctx.rotate(Math.floor(state.t) * 0.1047); ctx.strokeStyle = '#d8392e'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 5); ctx.lineTo(0, -17); ctx.stroke(); ctx.restore();
  },
  room_dot() { // snow outside, and a sign that needs a new tube
    within(DOTW, () => { for (let i = 0; i < 70; i++) { const h = hash01(i * 1.9), y = 95 + (state.t * (26 + h * 34) + hash01(i) * 220) % 220, x = (hash01(i * 5.3) * 1280 + Math.sin(state.t * 0.9 + i) * 14 + 1280) % 1280; if (x > 520 && x < 760 && y > 150 && y < 250) continue; dot(x, y, 1.8 + h * 2.6, '#fff', 0.85); } }); const f = Math.sin(state.t * 31) > 0.2 && state.t % 7 < 0.5; ctx.save(); const g = ctx.createRadialGradient(640, 205, 20, 640, 205, 190); g.addColorStop(0, `rgba(255,110,160,${f ? 0.05 : 0.3 + Math.sin(state.t * 2) * 0.06})`); g.addColorStop(1, 'rgba(255,110,160,0)'); ctx.fillStyle = g; ctx.fillRect(440, 90, 400, 230); if (f) { ctx.fillStyle = 'rgba(28,40,76,.55)'; ctx.fillRect(530, 155, 222, 98); } ctx.restore();
  },
  room_layla() { ctx.save(); BULB.forEach(([x, y], i) => { const a = 0.18 + 0.32 * Math.max(0, Math.sin(state.t * 1.7 + i * 2.1)); dot(x * 1.6, y * 1.6, 21, '#ffe38a', a); dot(x * 1.6, y * 1.6, 7, '#fffbe0', a + 0.35); }); ctx.restore(); ctx.save(); for (let i = 0; i < 9; i++) { const h = hash01(i * 2.7), q = (state.t * (0.05 + h * 0.03) + h) % 1; ctx.save(); ctx.translate(hash01(i) * 1280 + Math.sin(state.t * 0.8 + i) * 50, 100 + q * 560); ctx.rotate(state.t * 1.4 + i); ctx.globalAlpha = Math.sin(q * Math.PI); ctx.beginPath(); ctx.ellipse(0, 0, 8, 5 * Math.abs(Math.sin(state.t + i)) + 1.5, 0, 0, 7); inked('#ee8aa6', 2); ctx.restore(); } ctx.restore(); },
  room_luo() { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#2f6fc0'; ctx.lineWidth = 5; for (const [x, y] of [[680, 246], [780, 276]]) for (let i = 0; i < 4; i++) { const q = (state.t * 1.5 + i * 0.27) % 1; ctx.globalAlpha = 1 - q; ctx.beginPath(); ctx.moveTo(x - 27 + i * 18, y + q * 30); ctx.lineTo(x - 30 + i * 18, y + 10 + q * 30); ctx.stroke(); } ctx.strokeStyle = '#ffc64a'; for (let i = 0; i < 8; i++) { const a = i * 0.785 + state.t * 0.5, r = 38 + Math.sin(state.t * 3) * 3; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.moveTo(520 + Math.cos(a) * r, 225 + Math.sin(a) * r); ctx.lineTo(520 + Math.cos(a) * (r + 9), 225 + Math.sin(a) * (r + 9)); ctx.stroke(); } ctx.restore(); motes(12, '#fff6d0', 90, 350, 140, 420, 0.7); motes(12, '#fff6d0', 940, 1200, 140, 420, 0.7); if (state.t % 1.6 < 0.9) { ctx.save(); dot(1190, 78, 9, '#ff3b30'); ctx.restore(); outlined('LIVE', 1232, 79, 22, '#fff', INK, 6); } },
  room_sora() { motes(34, '#fff3c4', 400, 860, 30, 540, 0.8); },
  bg_street() { // your chimney smokes, windows on the hill go on and off, and there is traffic
    ctx.save(); for (let i = 0; i < 9; i++) if (Math.sin(state.t * 0.5 + i * 2.3) > 0.1) { ctx.globalAlpha = 0.75; ctx.fillStyle = '#ffd98a'; ctx.fillRect(470 + hash01(i) * 330, 340 + hash01(i + 20) * 80, 8, 12); } ctx.restore(); steam(350, 232, 3, '#efe2ea', 0.5, 1.5); const a = (state.t * 190) % 2300, b = (state.t * 150 + 900) % 2700; car(a - 200, 612, '#7ec8a4'); car(1480 - b, 654, '#e0705a', true);
  },
  bg_legion() { // they blink, never together, and the bowls stay hot
    for (const [i, [x, y]] of HOOD.entries()) if ((state.t + i * 1.7) % (3.4 + i * 0.6) < 0.16) { ctx.fillStyle = '#0b0812'; ctx.fillRect(x - 24, y - 10, 48, 20); } for (const [i, x] of [139, 339, 538, 740, 941, 1138].entries()) steam(x, 520 - Math.sin((x / 1280) * Math.PI) * 12, 2, '#fff', 0.3, 0.8);
  },
};
function backdrop(bg, y = 0) { ctx.save(); ctx.translate(0, y); ART.draw(ctx, bg, 0, 0, { ax: 0, ay: 0 }); if (LIFE[bg]) LIFE[bg](); ctx.restore(); }
const PASSERS = ['hiker', 'mail', 'florist', 'uncle', 'brolly', 'violin'];
function outside(sky) { // through the shop window: clouds behind MegaLeaf, and somebody walking past in front of it
  within([[384, 130, 780, 242]], () => { if (sky) { cloud(330 + (state.t * 9) % 900, 168, 0.8); cloud(330 + (state.t * 6 + 480) % 900, 192, 0.55); return; } const t = state.t + state.meta.day * 9.4, n = Math.floor(t / 13), q = t % 13 / 8, back = n % 2; if (q < 1) person(PASSERS[n % PASSERS.length], 'ok', back ? 1230 - q * 920 : 320 + q * 920, 384, 0.3, { walk: true, flip: !!back }); });
}
// What a customer is doing at your counter: saying their words, or waving when they have waited a while
function living(c, words) { const o = words ? speaks(c, words) : {}; if (!o.talk && restless(c) && !c.walk) { o.hand = bump(((state.t + c.id * 1.3) % 3.8) / 1.7); o.wave = true; } o.side = -1; return o; }
// Dev talks through a line of his. The seconds left on it say whether it is a new one
function devSays() { const d = state.dev; if (!(d.sayT > 0)) return {}; const v = spoken.get(d); if (v && d.sayT > (v.left || 0) + 0.02) v.s = null; const o = speaks(d, d.say); spoken.get(d).left = d.sayT; return o; }

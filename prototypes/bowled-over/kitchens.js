// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is cooking with your hands, on a streak, for people who only tell you how they feel, fun in six ways?
// Date: 2026-12-23
// A day in one of Chapter 2's six kitchens. The first half is what they share: people at a window who say
// how they feel, streaks, the big move, the morning cards, and dragging. The second half is one block a kitchen.
'use strict';

// ==== What every kitchen shares =====================================================================
const TOP = 244, FOOTER = 654, SLOT = i => 8 + i * 316, OWN = { marisol: true, layla: true }; // these two place their own people
SONGS.fever = { bpm: 150, bass: [0, 12, 7, 12], root: [130.8, 116.5, 98, 110], tune: [12, 7, 12, 14, 15, -1, 12, -1, 10, 7, 10, 12, 14, -1, 10, -1] };
const card = id => !!state.k && state.k.card === id, perk = id => (state.meta.perks || {})[id] || 0, near = (x, y, a, b, r) => Math.hypot(x - a, y - b) < r, lerp = (a, b, p) => a + (b - a) * p;
const clean = t => clamp(t, 0, 1);
const loud = s => s.endsWith('!') ? s : s + '!', needMove = () => Math.max(2, tune.k_move - perk('spark')), feel = k => FEEL[kid()][k], nameOf = k => KD().items[k].name;
const seatsOpen = d => twist('rush') || card('crowd') ? 4 : d < 2 ? 2 : d < 6 ? 3 : 4;
function kstart(id) { // the doors open, with the card you picked
  const m = state.meta, d = lvl(), kitchen = kid(), P = PLAY[kitchen]; m.known = m.known || {}; m.perks = m.perks || {};
  state.k = { id: kitchen, card: id || null, twist: twistNow(), streak: 0, best: 0, charge: 0, ready: perk('early') > 0, saves: 0, g: null, trail: [], fly: [], conf: [], banner: null, shake: 0, seats: [], free: [], said: [], flair: 0 };
  Object.assign(state, { line: [], leaving: [], fx: [], cook: null, view: 'kitchen', slide: 0, bowl: [], tapT: 0, dev: newDev(), chop: null, popup: null, grill: null });
  state.day = { t: 0, len: Math.min(tune.k_day_max, tune.k_day_length + tune.k_day_step * (d - 1)), n: 0, recent: [], used: [], perfect: 0, ok: 0, bad: 0, walk: 0, sales: 0, tips: 0, points: 0, need: Math.max(4, tune.k_test_points - tune.k_test_ease * (m.tries || 0)) };
  const k = state.k; if (card('fever')) k.streak = k.charge = 3; if (card('moon')) k.moon = pick(feelings()); for (let i = 0; i < perk('notes') * 2; i++) { const who = pick(KD().folk); learn(who, 'love', true); }
  P.start(k, d); if (!OWN[kitchen]) for (let i = 0; i < seatsOpen(d); i++) k.free[i] = 0.4 + i * 1.5;
  sayText(twist('test') ? `Two points for a perfect bowl, one for a close one. We need ${state.day.need}. No pressure. All of the pressure.` : d <= KD().tips.length && !pathDay() ? KD().tips[d - 1] : pick(KD().tips), 8); sfx.bell(); go('kday');
}
function folkOf(who) { return FOLK2[who] || FOLK[who] || { happy: ['Yes.'], meh: ['Nearly.'], mad: ['No.'] }; }
function whoNext() { const D = state.day, l = KD().folk.filter(q => !D.recent.includes(q)), own = l.filter(q => FOLK2[q]), who = pick(own.length && rng() < 0.6 ? own : l); D.recent.push(who); if (D.recent.length > 4) D.recent.shift(); return who; }
const customer = seat => { const D = state.day, first = twist('test') && D.n === 0; return { who: first ? kid() : whoNext(), id: D.n++, seat, patience: 1, mood: 'ok', shown: 0, out: 0, again: 0, up: 0 }; };

// ---- What someone wants: feelings, not food --------------------------------------------------------
function taste(who) { let h = 7; for (const ch of who + kid()) h = Math.imul(h, 31) + ch.charCodeAt(0) >>> 0; const l = Object.keys(KD().items).filter(q => KD().items[q].day <= 12), a = h % l.length; return { love: l[a], hate: l[(a + 1 + (h >>> 8) % (l.length - 1)) % l.length] }; }
function learn(who, what, quiet) { const m = state.meta, q = m.known[who] = m.known[who] || {}; if (q[what]) return false; q[what] = true; if (!quiet) sayText(what === 'love' ? `${ART.PEOPLE[who].label} loves ${nameOf(taste(who).love).toLowerCase()}. It works for any mood. I wrote it down.` : `${ART.PEOPLE[who].label} cannot stand ${nameOf(taste(who).hate).toLowerCase()}. Noted.`, 6); return true; }
const feelings = hate => [...new Set(all().filter(q => q !== hate).map(feel))];
function lineFor(f) { const k = state.k, l = [...LINES[f][0], ...(lvl() >= 8 ? LINES[f][1] : [])].filter(q => !k.said.includes(q)), s = pick(l.length ? l : LINES[f][0]); k.said.push(s); if (k.said.length > 14) k.said.shift(); return s; }
function wish(c) { // fills in needs, words and how many things go in the bowl
  const d = lvl(), k = state.k, t = taste(c.who), kn = state.meta.known[c.who] || {}, R = (KD().riddles || []).filter(q => Object.keys(q[1]).every(z => has(z) && z !== t.hate) && !state.day.used.includes(q[0])); c.love = t.love; c.hate = has(t.hate) ? t.hate : null; if (card('gossip')) learn(c.who, 'love', true);
  let n = 2 + (d >= 4 && rng() < 0.5 ? 1 : 0) + (d >= 11 && rng() < 0.5 ? 1 : 0); const F = card('moon') ? [k.moon] : feelings(c.hate), two = F.length > 1 && rng() < (d < 3 ? 0 : d < 12 ? 0.45 : 0.75);
  if (d > 1 && R.length && rng() < tune.k_riddles) { const q = pick(R); state.day.used.push(q[0]); c.words = q[0]; c.needs = Object.keys(q[1]).map(item => ({ item })); n = c.needs.length; }
  else if (kn.love && has(c.love) && rng() < tune.k_usual) { c.words = pick(USUAL); c.needs = [{ item: c.love }]; } else { const fs = some(F, two ? 2 : 1); c.needs = fs.map(f => ({ f })); c.words = fs.map(lineFor).join(' '); }
  c.n = Math.min(5, Math.max(n, c.needs.length + (['dot', 'sora'].includes(kid()) && c.needs.some(q => q.f) ? 1 : 0)) + (card('big') ? 1 : 0)); return c;
}
const fits = (need, q, c) => need.item ? need.item === q : feel(q) === need.f || q === c.love; // a favorite answers any mood
function judge(c, items) {
  const left = [...items], miss = []; for (const nd of [...c.needs].sort((a, b) => (b.item ? 1 : 0) - (a.item ? 1 : 0))) { let i = left.findIndex(q => (nd.item ? nd.item === q : feel(q) === nd.f && q !== c.love)); if (i < 0) i = left.findIndex(q => fits(nd, q, c)); if (i < 0) miss.push(nd); else left.splice(i, 1); }
  const size = items.length - c.n, kn = state.meta.known[c.who] || {}, who = ART.PEOPLE[c.who].label, love = items.includes(c.love); let right = 1 - miss.length * (c.needs.length > 1 ? 0.4 : 0.6) - Math.abs(size) * 0.15, why = miss.length ? miss[0].item ? `${who} wanted ${nameOf(miss[0].item).toLowerCase()}.` : `${who} is ${MISS[miss[0].f]}. That needed ${FEELINGS[miss[0].f].name}.` : size ? `${who} wanted ${c.n} things in there. That was ${items.length}.` : '';
  if (c.hate && items.includes(c.hate)) { if (kn.hate) { right -= 0.45; why = `${who} cannot stand ${nameOf(c.hate).toLowerCase()}. It is in my notes!`; } else learn(c.who, 'hate'); } return { right: clean(right), why, love };
}

// ---- Getting paid, streaks and the big move ---------------------------------------------------------
const worth = list => list.reduce((a, q) => a + KD().items[q].price, 0), lastCall = () => state.day.t > state.day.len - tune.k_last && state.day.t < state.day.len + 30;
function banner(s, c = GOLD, t = 1.3) { state.k.banner = { s, c, t, life: t }; }
function confetti(x, y, n) { for (let i = 0; i < n; i++) state.k.conf.push({ x, y, vx: (hash01(i + state.t) - 0.5) * 700, vy: -200 - hash01(i * 3 + state.t) * 500, c: [GOLD, GREEN, '#ee8ac6', '#86cdea', '#ee9468'][i % 5], t: 1.6, r: i }); }
function burst(q, x, y, n = 5) { for (let i = 0; i < n; i++) state.fx.push({ kind: 'bit', name: 'piece_' + q, x, y, s: 0.26, vx: (hash01(i * 7 + x + state.t) - 0.5) * 460, vy: -160 - hash01(i * 11 + y) * 260, t: 0.7, life: 0.7 }); }
const cheer = v => { noise(0.5, 1400, 0.18 * v); noise(0.7, 2300, 0.14 * v, 0.05); };
function endStreak() { const k = state.k; if (perk('second') > k.saves && k.streak > 0) { k.saves++; banner('Second chance!', '#b9e58c'); return; } if (k.streak >= 3) { sayText(pick(DEV3.broke), 4); tone(400, 0.5, 'sawtooth', 0.12, 90); } k.streak = k.charge = 0; }
function settle(c, right, stuff, tip, why, x, y) {
  const D = state.day, m = state.meta, k = state.k, F = folkOf(c.who), res = right >= 0.999 ? 'perfect' : right >= tune.ok_line ? 'ok' : 'bad', gala = twist('grand') ? 2 : 1; m.served++;
  let pay = (tune.k_base + stuff) * (1 + tune.k_menu * kup('menu')) * (card('allin') ? (res === 'perfect' ? 2 : 0) : 1) * (card('big') ? 1.6 : 1) * (card('moon') ? 0.9 : 1) * (card('crowd') ? 1.5 : 1);
  if (res === 'perfect') {
    k.streak++; k.charge++; k.best = Math.max(k.best, k.streak); const t = tune.k_tip * tip * (1 + tune.k_streak * Math.min(10, k.streak)) * (1 + 0.2 * perk('jar')) * (card('blink') || card('candle') ? 2 : 1) * (card('nap') ? 0.5 : 1) * (lastCall() ? 2 : 1) * gala * (c.loved ? 2 : 1); D.perfect++; m.perfect++; D.points += 2; D.sales += pay; D.tips += t; m.money += pay + t;
    float(x, y, `${c.loved ? 'Favorite!' : 'Perfect!'} +${money(Math.round(pay + t))}`, '#fff3b0', 32); sfx.cash(); tone(392 * 2 ** (Math.min(k.streak, 14) / 12), 0.25, 'triangle', 0.25); cheer(Math.min(1, k.streak / 6)); confetti(x, y + 60, 8 + Math.min(30, k.streak * 3)); k.shake = 0.15;
    if (CHEER[k.streak]) { banner(CHEER[k.streak]); if (k.streak === 3) sayText(pick(DEV3.streak), 4.5); } if (k.charge >= needMove() && !k.ready) { k.ready = true; k.charge = 0; sfx.win(); sayText(pick(DEV3.ready), 5); } if (card('dare') && k.streak >= 8 && !k.dared) { k.dared = true; m.money += 80; D.tips += 80; banner('Dare won! +$80', '#b9e58c', 2); }
    if (c.loved) { if (!learn(c.who, 'love')) sayText(pick([].concat(DEV3.love)), 4.5); }
  } else { if (res === 'ok') { pay *= tune.ok_pay; D.ok++; D.points++; D.sales += pay; m.money += pay; float(x, y, 'Close. +' + money(Math.round(pay)), '#ffd9a0'); sfx.ok(); } else { D.bad++; float(x, y, 'Wrong!', '#ffb3a5', 34); sfx.bad(); k.shake = 0.3; } endStreak(); if (why) sayText(why, 5.5); }
  c.mood = res === 'perfect' ? 'happy' : res === 'ok' ? 'ok' : 'mad'; c.quip = pick(res === 'perfect' ? F.happy : res === 'ok' ? F.meh : F.mad); c.out = 1.5; return res;
}
function walkOff(c, x) { c.mood = 'mad'; c.quip = "I'm out."; c.out = 1.3; state.day.walk++; say('walk'); sfx.bad(); endStreak(); float(x, 200, 'Walked out!', '#ffb3a5', 28); }
function bigMove() { const k = state.k, [n] = MOVES[kid()]; if (!k.ready) return sfx.no(); k.ready = false; k.charge = 0; banner(loud(n), GOLD, 1.8); k.shake = 0.5; sfx.boom(); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.3, 'square', 0.12, f, i * 0.05)); cheer(1); confetti(320, 400, 40); confetti(960, 400, 40); PLAY[kid()].big(k); }

// ---- Handing a bowl over ----------------------------------------------------------------------------
function serveTo(c) {
  const P = PLAY[kid()], k = state.k, p = P.plate(k); if (!c || c.out) return; if (!p) { if (faded(c)) { c.again = 2.5; c.patience = Math.max(0.05, c.patience - tune.k_again); return sfx.tap(); } sayText(P.empty, 4); return sfx.no(); }
  const j = judge(c, p.items), x = SLOT(c.seat) + 156; c.loved = j.love; k.fly.push({ bowl: true, x0: P.bowl ? P.bowl.x : x, y0: P.bowl ? P.bowl.y : 500, x1: x - 80, y1: 190, t: 0, d: 0.22, h: 40 }); settle(c, clean(j.right - (p.pen || 0)), worth(p.items), p.tip === undefined ? 1 : p.tip, j.right >= 0.999 ? p.why : j.why, clamp(x, 170, W - 170), 292); P.clear(k);
}
const faded = c => c.again <= 0 && ((card('blink') || twist('quiet')) && c.shown > tune.k_fade || twist('fog') && (state.t + c.id * 1.9) % 7 > 3.6);
function windowTick(dt) {
  const k = state.k, D = state.day, open = D.t < D.len, slow = twist('rush') || card('crowd') || lastCall() ? 0.3 : 1; for (let i = 0; i < k.free.length; i++) { const c = k.seats[i]; if (!c) { if (open && (k.free[i] -= dt) <= 0) { const n = k.seats[i] = wish(customer(i)); n.max = patienceFor(); sfx.bell(); } continue; }
    c.up = Math.min(1, c.up + dt * 5); if (c.out) { if ((c.out -= dt) <= 0) { k.seats[i] = null; k.free[i] = tune.k_refill * slow; } continue; } c.shown += dt; c.again -= dt; c.patience -= dt / c.max; c.mood = c.patience < tune.angry_at ? 'mad' : 'ok'; if (c.patience <= 0) walkOff(c, SLOT(i) + 156); }
}
const patienceFor = () => Math.max(12, tune[kid() + '_patience'] - tune[kid() + '_patience_step'] * (lvl() - 1)) * (1 + tune.k_bench * kup('bench') + tune.layla_band * kup('band') + 0.12 * perk('chair')) * (state.meta.day === 1 ? 1.4 : 1) * (card('nap') ? 1.8 : 1) * (card('crowd') ? 0.65 : 1);
const peopleNow = () => OWN[kid()] ? PLAY[kid()].people(state.k) : state.k.seats.filter(Boolean);
function footTaps(dt) { const w = Math.max(0, ...peopleNow().filter(c => !c.out).map(restless)); if (!w) { state.tapT = 0; return; } if ((state.tapT -= dt) > 0) return; state.tapT = w === 2 ? 0.29 : 0.59; noise(0.04, 420, w === 2 ? 0.3 : 0.12); tone(120, 0.05, 'sine', w === 2 ? 0.22 : 0.1, 80); }

// ---- Shared pictures --------------------------------------------------------------------------------
const icon = (q, x, y, s = 0.5, o = {}) => ART.draw(ctx, 'piece_' + q, x, y, { s, ay: 0.5, ...o }), beatNow = () => { const s = 60 / SONGS[state.k.song || 'shop'].bpm / 4, p = ((beat + 3) % 4) * s + (s - beatT); return { off: Math.min(p, 4 * s - p), pulse: clean(1 - p / (3 * s)) }; };
function heapOn(x, y, q, i, n, far, s) { for (let z = 0; z < n; z++) { const h = i * 17 + z * 3, r = far * Math.sqrt((z + 0.35 + hash01(h) * 0.5) / n), a = z * 2.4 + i * 1.9 + hash01(h + 1) * 0.6; ART.draw(ctx, 'piece_' + q, x + Math.cos(a) * r, y + Math.sin(a) * r, { s, ax: 0.5, ay: 0.5, rot: (hash01(h + 2) - 0.5) * 2.4 }); } }
function steam(x, y, n = 3, col = '#fff', a = 0.45) { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = col; for (let i = 0; i < n; i++) { const q = (state.t * 0.6 + i * 0.31 + x * 0.01) % 1, sx = x + (i - (n - 1) / 2) * 30, sy = y - q * 46; ctx.globalAlpha = (1 - q) * a; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(sx, sy + 14); ctx.quadraticCurveTo(sx + 9 * Math.sin(state.t * 4 + i), sy + 7, sx, sy); ctx.stroke(); } ctx.restore(); }
function fitText(s, x, y, w, size, c, align = 'center', font = BODY) { ctx.font = `${size}px ${font}`; while (size > 11 && ctx.measureText(s).width > w) ctx.font = `${--size}px ${font}`; text(s, x, y, size, c, align, font); }
function food(b, q, { on, note, dim, flames } = {}) { // one ingredient: its picture, its name and the feeling it answers
  const f = FEELINGS[feel(q)], wide = b.w > b.h * 1.8, hot = !ptr.touch && inside(b, ptr.x, ptr.y), y = b.y - (hot || on ? 3 : 0), loved = peopleNow().some(c => !c.out && c.love === q && (state.meta.known[c.who] || {}).love); ctx.save(); if (dim) ctx.globalAlpha = 0.6; panel(b.x, y, b.w, b.h, on ? '#ffe08a' : CREAM, { r: 12, ink: on ? 5 : 3, sh: 'rgba(0,0,0,.12)' });
  if (wide) { icon(q, b.x + 50, y + b.h / 2, Math.min(0.72, (b.h - 14) / 90)); fitText(nameOf(q), b.x + 98, y + b.h * 0.32, b.w - 108, 20, INK, 'left'); chip(f, b.x + 98, y + b.h * 0.54, 74, 24); } else { const s = Math.min((b.w - 16) / 120, (b.h - 54) / 78); icon(q, b.x + b.w / 2 + (flames ? 16 : note ? -16 : 0), y + (b.h - 48) / 2 + 2, s); fitText(nameOf(q), b.x + b.w / 2, y + b.h - 40, b.w - 12, 18, INK); chip(f, b.x + 9, y + b.h - 28, b.w - 18, 21); }
  if (note) outlined(note, b.x + b.w - 8, y + 16, 17, '#fff', INK, 6, 'right'); for (let i = 0; i < (flames || 0); i++) ART.draw(ctx, 'flame', b.x + 15 + i * 15, y + 26, { s: 0.22 }); if (loved) heart(b.x + b.w - 14, y + (note ? 40 : 14), 11); ctx.restore();
}
function chip(f, x, y, w, h) { ctx.fillStyle = f.col; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); text(f.name, x + w / 2, y + h / 2 + 1, Math.min(16, h * 0.68), INK, 'center', DISPLAY); }
function heart(x, y, r) { ctx.beginPath(); ctx.moveTo(x, y + r); ctx.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.3, x, y - r * 0.35); ctx.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.2, x, y + r); ctx.fillStyle = '#e2483d'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); }
function cross(x, y, r) { ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke(); }
function said(c, x, y, w, h, tail, rings = true) { // what someone says, and what Dev knows about them
  const kn = state.meta.known[c.who] || {}, over = c.out > 0, hid = !over && faded(c), low = over ? 0 : 32, s = over ? c.quip : hid ? '...' : c.words; panel(x, y, w, h, over ? (c.mood === 'happy' ? '#dff3c4' : c.mood === 'mad' ? '#ffd0c4' : CREAM) : c.hot ? '#ffe9a8' : CREAM, { r: 14, ink: 3, tail }); let z = 21; while (z > 13 && wrap(s, w - 20, z).length * z * 1.1 > h - low - 12) z--; const n = wrap(s, w - 20, z).length; para(s, x + w / 2, y + 6 + (h - low - 8) / 2 - (n - 1) * z * 0.55, w - 20, z, INK, 'center', 1.1);
  if (over) return; const yy = y + h - 19; if (state.meta.day <= 2 && !hid && !pathDay()) { c.needs.filter(q => q.f).forEach((q, i) => chip(FEELINGS[q.f], x + 8 + i * 58, yy - 11, 54, 21)); if (rings) text(`${c.n} things`, x + w - 10, yy, 17, '#8a5a34', 'right'); return; }
  if (rings) for (let i = 0; i < c.n; i++) { ctx.beginPath(); ctx.arc(x + 17 + i * 17, yy, 6.5, 0, 7); const got = c.bowl ? i < c.bowl.length : false; ctx.fillStyle = got ? GREEN : '#fff'; ctx.fill(); ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 2.5; ctx.stroke(); } if (kn.love && has(c.love)) { icon(c.love, x + w - 24, yy, 0.27); heart(x + w - 11, yy - 9, 6); } if (kn.hate && c.hate) { icon(c.hate, x + w - 62, yy, 0.27); cross(x + w - 62, yy, 9); }
}
function windowDraw() { // the serving window: everyone at once, over the top of the kitchen
  const k = state.k, B = beatNow().pulse, hop = k.streak >= 3 ? B * Math.min(9, k.streak) : 0; ctx.save(); ctx.beginPath(); ctx.rect(0, 44, W, TOP - 44); ctx.clip(); ART.draw(ctx, 'room_' + kid(), 0, -150, { ax: 0, ay: 0 }); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(0, 44, W, 200); beams();
  k.seats.forEach((c, i) => { if (!c) return; const x = SLOT(i), y = 250 + (1 - c.up) * 180 - hop + (c.out && c.mood !== 'happy' ? (1.5 - c.out) * 60 : 0); person(c.who, c.mood, x + 70, y, 0.52, { id: c.id, live: true, tap: tapping(c) }); }); ctx.restore();
  k.seats.forEach((c, i) => { if (!c || c.up < 0.9) return; const x = SLOT(i); c.hot = !ptr.touch && !c.out && inside({ x, y: 44, w: 312, h: 200 }, ptr.x, ptr.y); said(c, x + 136, 54, 172, 160); if (tapping(c) > 0.4) outlined('tap', x + 32, 226, 17, '#ffb3a5', INK, 5); }); ledge(TOP - 8);
}
function ledge(y) { panel(-12, y, W + 24, 16, '#a5622f', { r: 4, sh: '#6f3c1a' }); bulbs(y + 8); }
function bulbs(y, cx = 640) { const k = state.k, n = needMove(), lit = k.ready ? n : Math.min(n, k.charge); for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * (cx === 640 ? 62 : 44), on = i < lit; if (on) { ctx.save(); ctx.globalAlpha = 0.35 + 0.25 * Math.sin(state.t * 9 + i); ctx.fillStyle = '#ffe680'; ctx.beginPath(); ctx.arc(x, y, 21, 0, 7); ctx.fill(); ctx.restore(); } ctx.beginPath(); ctx.arc(x, y, 9.5, 0, 7); ctx.fillStyle = on ? '#ffd23f' : '#5a4636'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke(); } }
function beams() { const k = state.k; if (k.streak < 3) return; ctx.save(); ctx.globalAlpha = Math.min(0.42, 0.1 + k.streak * 0.03); for (let i = 0; i < 5; i++) { const x = 120 + i * 260, a = Math.sin(state.t * 1.7 + i * 1.3) * 170; ctx.fillStyle = ['#ffe680', '#ee8ac6', '#86cdea', '#b9e58c', '#ffb27a'][i]; ctx.beginPath(); ctx.moveTo(x - 12, 40); ctx.lineTo(x + 12, 40); ctx.lineTo(x + a + 90, 260); ctx.lineTo(x + a - 90, 260); ctx.fill(); } ctx.restore(); }
function khud() {
  const m = state.meta, D = state.day, k = state.k, p = pathDay(); ctx.fillStyle = '#2a2040'; ctx.fillRect(0, 0, W, 44); ctx.fillStyle = INK; ctx.fillRect(0, 42, W, 4); text(p ? `Your seat, day ${p}` : `Day ${m.day}`, 20, 22, 23, '#ffe9bd', 'left', DISPLAY); const q = clean(D.t / D.len), x = p ? 268 : 136, last = lastCall();
  ctx.fillStyle = '#4a3f66'; ctx.fillRect(x, 15, 140, 14); ctx.fillStyle = last ? RED : GOLD; ctx.fillRect(x, 15, 140 * q, 14); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x, 15, 140, 14); ART.draw(ctx, 'coin', x + 172, 22, { s: 0.55, ay: 0.5 }); text(money(Math.floor(m.money)), x + 194, 22, 23, '#fff', 'left', DISPLAY); if (k.streak > 1) outlined(`${k.streak} in a row`, 640, 23, 24 + beatNow().pulse * 3, k.streak >= 5 ? '#ffb15c' : GOLD, INK, 6);
  if (twist('test')) text(`The test: ${D.points} of ${D.need} points`, 1090, 22, 21, D.points >= D.need ? '#b9e58c' : '#ffe08a', 'right', DISPLAY); else fitText([k.twist && k.twist[1], k.card && CARDS[k.card].name].filter(Boolean).join(' + ') || KD().place, 1090, 22, 330, 20, k.twist || k.card ? '#ffd0a0' : '#cbbfe6', 'right', DISPLAY);
}
function devStrip(x = 8, w = 610) { const y = FOOTER, d = state.dev, talk = d.sayT > 0, s = talk ? d.say : PLAY[kid()].hint(state.k); panel(x, y, w, 60, '#e9d2a4', { sh: '#c9ab74', r: 10 }); ctx.save(); ctx.beginPath(); ctx.rect(x + 4, y + 4, 62, 52); ctx.clip(); person('dev', talk ? 'happy' : 'ok', x + 36, y + 84, 0.25, { id: 5 }); ctx.restore(); let size = 22; while (size > 14 && wrap(s, w - 90, size).length * size * 1.1 > 52) size--; const n = wrap(s, w - 90, size).length; para(s, x + 74, y + 31 - (n - 1) * size * 0.54, w - 90, size, INK, 'left', 1.08); }
function drawMoving() { // swipes, flying food, confetti, words
  const k = state.k; if (k.trail.length > 1) { ctx.save(); ctx.lineCap = 'round'; for (let i = 1; i < k.trail.length; i++) { const a = k.trail[i - 1], b = k.trail[i]; ctx.globalAlpha = b[2] / 0.18 * 0.75; ctx.strokeStyle = k.streak >= 5 ? '#ffd23f' : '#fff'; ctx.lineWidth = 3 + b[2] / 0.18 * 9; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } ctx.restore(); }
  for (const f of k.fly) { const p = clean(f.t / f.d), x = lerp(f.x0, f.x1, p), y = lerp(f.y0, f.y1, p) - Math.sin(p * Math.PI) * f.h; if (f.bowl) ART.draw(ctx, 'bowl_small', x, y, { s: 1 - p * 0.5, ay: 0.5 }); else icon(f.q, x, y, f.s || 0.6, { rot: p * 5 }); }
  for (const c of k.conf) { ctx.save(); ctx.globalAlpha = clean(c.t); ctx.translate(c.x, c.y); ctx.rotate(state.t * 7 + c.r); ctx.fillStyle = c.c; ctx.fillRect(-6, -4 * Math.abs(Math.cos(state.t * 9 + c.r)) - 1, 12, 8 * Math.abs(Math.cos(state.t * 9 + c.r)) + 2); ctx.restore(); }
  drawFx(); if (k.banner) { const b = k.banner, p = 1 - b.t / b.life, s = Math.min(1, p * 7) * (1 + 0.08 * Math.sin(state.t * 20) * (1 - p)); ctx.save(); ctx.globalAlpha = clean(b.t * 4); ctx.translate(640, 330); ctx.rotate(-0.04); ctx.scale(s, s); outlined(b.s, 0, 0, 78, b.c, INK, 18); ctx.restore(); }
}
function showHand(path, label) { // the first day shows you the gesture
  if (!path || path.length < 1) return; ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.setLineDash([4, 14]); ctx.lineCap = 'round'; ctx.globalAlpha = 0.85; ctx.beginPath(); path.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.restore(); const p = (state.t % 1.6) / 1.3, n = path.length - 1, at = Math.min(n, Math.max(0, p * n)), i = Math.min(n - 1, Math.floor(at)), a = path[Math.max(0, i)], b = path[Math.min(n, i + 1)], f = at - i, x = n ? lerp(a[0], b[0], f) : a[0], y = n ? lerp(a[1], b[1], f) : a[1] - Math.abs(Math.sin(state.t * 5)) * 10;
  ctx.beginPath(); ctx.arc(x, y, 19, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); outlined(label, clamp(x, 130, W - 150), y - 38, 25, '#fff', INK, 8);
}
function some(pool, n) { const a = [...pool], o = []; while (o.length < n && a.length) o.push(a.splice(Math.floor(rng() * a.length), 1)[0]); return o; }

// ==== The day scene, and the cards before it =========================================================
const tray = (i, cols = 3, x = 872, y = 258, w = 132, h = 95) => ({ x: x + (i % cols) * (w + 4), y: y + Math.floor(i / cols) * (h + 4), w, h });
scenes.kday = {
  buttons() {
    const k = state.k, P = PLAY[kid()], l = [...hudButtons()]; if (!OWN[kid()]) k.seats.forEach((c, i) => { if (c && !c.out && c.up > 0.8) l.push({ x: SLOT(i), y: 46, w: 312, h: 192, ghost: true, act: () => serveTo(c) }); }); P.buttons(l, k);
    if (P.toss) l.push({ x: 1128, y: FOOTER, w: 144, h: 58, label: P.toss, size: 16, f: '#a5622f', off: !P.full(k), act() { P.clear(k); sfx.no(); } }); const w = P.toss ? 490 : 642; l.push({ x: 630, y: FOOTER, w, h: 58, label: k.ready ? loud(MOVES[kid()][0]) : MOVES[kid()][0], sub: k.ready ? MOVES[kid()][1] : `${needMove() - k.charge} more perfect in a row`, size: 25, f: k.ready ? (Math.sin(state.t * 10) > 0 ? '#e0661f' : '#d43f6a') : '#5d5470', off: !k.ready, act: bigMove }); return l;
  },
  update(dt) {
    state.t += dt; const D = state.day, k = state.k, P = PLAY[kid()], d = state.dev, open = D.t < D.len; k.song = lastCall() || k.streak >= 5 ? 'fever' : k.streak >= 3 ? 'rush' : 'shop'; music(k.song); if (k.streak >= 5 && beat % 8 === 4 && beatT > 60 / SONGS[k.song].bpm / 4 - STEP * 1.5) noise(0.09, 1800, 0.2);
    const st = strokes; strokes = []; const hit = runButtons(this.buttons()); if (scene !== 'kday') return; this.hands(k, P, hit ? st.filter(s => !s[2]) : st, hit, dt);
    D.t += dt; if (open && lastCall() && !k.last) { k.last = true; banner('LAST CALL!', '#ff9b85', 1.8); sayText(DEV3.last[0], 5); sfx.bell(); sfx.bell(); } P.update(k, dt); if (!OWN[kid()]) windowTick(dt); footTaps(dt); updateFx(dt); d.sayT = Math.max(0, d.sayT - dt);
    k.shake = Math.max(0, k.shake - dt); if (k.banner && (k.banner.t -= dt) <= 0) k.banner = null; k.trail = k.trail.filter(q => (q[2] -= dt) > 0); for (const f of k.fly) if ((f.t += dt) >= f.d && f.land) f.land(); k.fly = k.fly.filter(f => f.t < f.d); for (const c of k.conf) { c.t -= dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 1000 * dt; } k.conf = k.conf.filter(c => c.t > 0); if (k.streak >= 8 && Math.floor(state.t * 5) !== Math.floor((state.t - dt) * 5)) confetti(hash01(state.t * 60 | 0) * W, 60, 2);
    if (D.t >= D.len && !peopleNow().length) kend();
  },
  hands(k, P, st, hit, dt) { // turns the pointer into a grab, a drag and a let go
    if (hit) k.g = null; for (const [x, y, start] of st) { if (start) { if (k.g) this.drop(k, P); k.g = { x0: x, y0: y, x, y, t: 0, far: 0, seen: new Set() }; if (P.bowl && P.plate(k) && near(x, y, P.bowl.x, P.bowl.y, P.bowl.r)) k.g.carry = true; else P.down(k, x, y, k.g); } else if (k.g) { const g = k.g, dx = x - g.x, dy = y - g.y; g.far += Math.hypot(dx, dy); if (!g.carry) { const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 24)); if (P.move) for (let i = 1; i <= n; i++) P.move(k, g.x + dx * i / n, g.y + dy * i / n, dx / n, dy / n, g); } g.x = x; g.y = y; k.trail.push([x, y, 0.18]); } }
    if (k.g) { k.g.t += dt; if (!ptr.down) this.drop(k, P); }
  },
  drop(k, P) { const g = k.g; k.g = null; if (g.carry) { const i = Math.floor((g.x - 8) / 316); if (g.y < TOP + 30 && k.seats[i]) serveTo(k.seats[i]); return; } if (P.up) P.up(k, g.x, g.y, g); },
  draw() {
    const k = state.k, P = PLAY[kid()]; ctx.save(); if (k.shake > 0) ctx.translate(Math.sin(state.t * 70) * k.shake * 16, Math.cos(state.t * 83) * k.shake * 12); P.draw(k); if (card('candle')) { const g = ctx.createRadialGradient(ptr.x, ptr.y, 60, ptr.x, ptr.y, 230); g.addColorStop(0, 'rgba(18,10,24,0)'); g.addColorStop(1, 'rgba(18,10,24,.94)'); ctx.fillStyle = g; ctx.fillRect(0, OWN[kid()] ? 44 : TOP + 8, W, FOOTER - (OWN[kid()] ? 44 : TOP + 8)); }
    if (k.streak >= 5) { ctx.save(); ctx.globalAlpha = 0.25 + beatNow().pulse * 0.4; ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 16; ctx.strokeRect(4, 50, W - 8, H - 54); ctx.restore(); }
    if (k.g && k.g.carry) ART.draw(ctx, 'bowl_small', ptr.x, ptr.y, { s: 0.85, ay: 0.5 }); devStrip(); drawMoving(); if (state.meta.day === 1 && state.day.perfect < 2 && !(k.g && k.g.far > 20)) { const h = P.guide(k); if (h) showHand(h[0], h[1]); } ctx.restore(); khud(); this.buttons().forEach(drawButton);
  },
};
function kpick() { // three cards; every third morning they are ones you keep
  const m = state.meta; if (m.day === 1 && !pathDay()) return kstart(); m.perks = m.perks || {}; const keep = m.day % 3 === 0, l = Object.keys(CARDS).filter(id => !!CARDS[id].keep === keep && !(id === 'early' && m.perks.early) && !((id === 'spark' || id === 'second') && (m.perks[id] || 0) >= 2)); state.cards = { l: some(l, 3), t: 0, keep }; go('kcards');
}
scenes.kcards = {
  buttons() { return state.cards.l.map((id, i) => ({ x: 130 + i * 350, y: 190, w: 320, h: 400, id, ghost: true, act() { const C = CARDS[id]; sfx.buy(); if (C.keep) { state.meta.perks[id] = (state.meta.perks[id] || 0) + 1; } kstart(C.keep ? null : id); } })); },
  update(dt) { state.t += dt; state.cards.t += dt; music('shop'); runButtons(state.cards.t > 0.35 ? this.buttons() : []); },
  draw() {
    const c = state.cards; ART.draw(ctx, 'room_' + kid(), 0, 0, { ax: 0, ay: 0 }); ctx.fillStyle = 'rgba(26,20,48,.72)'; ctx.fillRect(0, 0, W, H); outlined(c.keep ? 'Pick one to keep' : 'Pick one for today', 640, 82, 46, GOLD, INK, 12); text(c.keep ? `It lasts for the rest of ${KD().place === "Dot's Diner" ? KD().place : KD().place.replace('The', 'the')}.` : 'It changes the whole day.', 640, 138, 26, '#ffe9bd');
    this.buttons().forEach((b, i) => { const C = CARDS[b.id], hot = !ptr.touch && inside(b, ptr.x, ptr.y), p = clean((c.t - i * 0.1) * 5), n = state.meta.perks[b.id] || 0; ctx.save(); ctx.translate(b.x + 160, b.y + 200 + (1 - p) * 500 - (hot ? 12 : 0)); ctx.rotate((i - 1) * 0.03 * (hot ? 0 : 1)); panel(-160, -200, 320, 400, c.keep ? '#e4f3cf' : '#fff1c9', { r: 22, ink: 6, sh: 'rgba(0,0,0,.16)' }); ctx.strokeStyle = c.keep ? GREEN : '#e0661f'; ctx.lineWidth = 4; ctx.strokeRect(-140, -180, 280, 360); const ls = wrap(C.name, 250, 31, DISPLAY); ls.forEach((l, j) => text(l, 0, -118 + (j - (ls.length - 1) / 2) * 36, 31, INK, 'center', DISPLAY)); para(C.what, 0, -30, 240, 27, INK, 'center'); panel(-120, 100, 240, 54, c.keep ? GREEN : '#e0661f', { r: 12, ink: 4 }); text(n ? `You have ${n}` : C.pay, 0, 128, 24, '#fff', 'center', DISPLAY); ctx.restore(); });
    const tw = twistNow(); if (tw && tw[0] !== 'test') text(`Also today: ${tw[1]}. ${tw[2]}`, 640, 650, 24, '#ffd0a0');
  },
};

// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do a cat, your own decor and friends at the tables make the shop feel like yours?
// Date: 2026-12-23
// The cozy side of Chapter 1: tossing and dressing by hand, named bowls and the book, decor, the cat,
// regulars at the tables, and Dev's hidden folder. Words are in data3.js, tuning in config.js.
'use strict';

// ==== Tossing and dressing. state.mix is how the bowl on the worktop has been handled ======================
const REACH = 158, DRESS = { ranch: ['#fffdf6', '#d8d2c4'], vinaigrette: ['#e9b93c', '#a86a1e'] }, inBowl = (x, y, r = REACH) => Math.hypot(x - BOWL.x, y - BOWL.y) < r;
const mixOf = () => state.mix || (state.mix = { toss: 0, n: 0, hop: 0, x: 0, y: 0, hold: null, paths: [], pour: {}, last: -9 });
const tossable = () => state.bowl.length >= 2 && !state.pourer && !state.chop && !state.popup;
function pickBottle(k) { // a tap or a press on a dressing puts the bottle in your hand
  if (state.pourer && state.pourer.k === k) { state.pourer = null; return sfx.tap(); } state.pourer = { k, pts: [], len: 0, t: 0 }; sfx.tap();
  if (state.meta.day > 1) once('pour', () => sayText('You have the bottle. Drag a zigzag over the bowl. Dressing on everything!', 6));
}
function endPour() { // the more of the bowl it reached, the better
  const p = state.pourer, M = mixOf(), cells = new Set(p.pts.map(([x, y]) => `${Math.floor((x - BOWL.x) / 62)},${Math.floor((y - BOWL.y) / 62)}`)).size, q = clamp(cells / tune.pour_cells, 0, 1); state.pourer = null; state.bowl.push(p.k); M.paths.push({ k: p.k, pts: p.pts }); M.pour[p.k] = Math.max(M.pour[p.k] || 0, q); M.toss *= 0.5; sfx.pour(); if (q >= 1) { float(BOWL.x, 300, 'Every bite!', '#fff3b0', 28); sfx.clean(); }
}
function shake() {
  const M = mixOf(), gap = state.t - M.last; M.last = state.t; M.n++; M.hop = 1; noise(0.12, 1900, 0.3); crumbs(gap < tune.toss_wild ? 7 : 2); if (gap < tune.toss_wild) return; // too fast only makes a mess
  const was = M.toss; M.toss = Math.min(1, M.toss + 1 / tune.toss_shakes); tone(392 * 2 ** (Math.round(M.toss * 5) * 2 / 12), 0.12, 'triangle', 0.14); if (was < 1 && M.toss > 0.99) { M.toss = 1; float(BOWL.x, 262, 'Tossed!', '#b9e58c', 34); sfx.cash(); state.meta.told.toss = 1; }
}
function crumbs(n) { for (let i = 0; i < n; i++) { const k = state.bowl[Math.floor(rng() * state.bowl.length)]; if (!ING[k].bottle) state.fx.push({ kind: 'art', name: 'piece_' + k, x: BOWL.x + (rng() - 0.5) * 220, y: BOWL.y - 40, vx: (rng() - 0.5) * 420, vy: -200 - rng() * 220, s: 0.26, t: 0.55, life: 0.55 }); } }
function updateHands(dt) {
  const p = state.pourer; if (!inKitchen() || state.chop || state.popup || formDone) { state.pourer = null; if (state.mix) state.mix.hold = null; return; } if (!state.bowl.length && state.mix && !p) state.mix = null;
  if (p) {
    p.t += dt; for (const [x, y] of strokes) { if (!inBowl(x, y)) continue; const l = p.pts[p.pts.length - 1], d = l ? Math.hypot(x - l[0], y - l[1]) : 0; if (l && d < 5) continue; if (!l) noise(0.2, 1500, 0.2); p.pts.push([x, y]); p.len += d; if (Math.floor(p.len / 90) !== Math.floor((p.len - d) / 90)) noise(0.12, 1300 + p.len, 0.14); }
    if (p.pts.length && (!ptr.down || p.len > tune.pour_max)) endPour(); return;
  }
  const M = state.mix; for (const [x, y, start] of strokes) {
    if (start) { if (inBowl(x, y) && tossable()) mixOf().hold = { x, y, ex: x, ey: y, fx: x, fy: y, far: 0 }; continue; } const h = state.mix && state.mix.hold; if (!h) continue; state.mix.tx = clamp(x - h.x, -74, 74); state.mix.ty = clamp(y - h.y, -46, 46);
    const d = Math.hypot(x - h.ex, y - h.ey); if (d > h.far) { h.far = d; h.fx = x; h.fy = y; } else if (h.far > tune.toss_swing && Math.hypot(x - h.fx, y - h.fy) > 16) { h.ex = h.fx; h.ey = h.fy; h.fx = x; h.fy = y; h.far = Math.hypot(x - h.ex, y - h.ey); shake(); }
  }
  if (M) { if (!ptr.down) { M.hold = null; M.tx = M.ty = 0; } M.x += ((M.tx || 0) - M.x) * Math.min(1, dt * 18); M.y += ((M.ty || 0) - M.y) * Math.min(1, dt * 18); M.hop = Math.max(0, M.hop - dt / 0.2); }
  if (state.meta.day > 1 && state.bowl.length >= 2 && !state.meta.told.toss) { state.meta.told.toss = 1; sayText(TOSS_TIP, 8); }
}
function craft(w) { // what the handling adds to the tip: 0 for a bowl nobody touched
  const M = state.mix || { toss: 0, pour: {} }, d = Object.keys(w).filter(k => ING[k].bottle), pour = d.length ? d.reduce((a, k) => a + (M.pour[k] || 0), 0) / d.length : 0; return { toss: M.toss, pour, more: tune.toss_tip * M.toss + tune.pour_tip * pour, best: M.toss > 0.99 && (!d.length || pour > 0.8) };
}
function handHint(hint) { // the first day says what your hands can do
  if (state.pourer) return 'Zigzag over the bowl!'; if (!hint) return ''; if (hint.length === 1 && ING[hint[0]].bottle) return 'Pick up the ' + ING[hint[0]].name.toLowerCase(); if (hint.length) return ''; return mixOf().toss < 0.99 ? 'Grab the bowl and shake it!' : 'Serve it!';
}
// Small copies of things drawn many times a frame, made once for each window size
const minis = {}; let minisOf = '';
function mini(id, w, h, fn) { const v = ART.loaded + '/' + ratio; if (minisOf !== v) { for (const k in minis) delete minis[k]; minisOf = v; } if (minis[id]) return minis[id]; const cv = minis[id] = document.createElement('canvas'); cv.width = Math.ceil(w * ratio); cv.height = Math.ceil(h * ratio); const c = cv.getContext('2d'); c.scale(cv.width / w, cv.height / h); c.imageSmoothingQuality = 'high'; fn(c); return cv; }
function bit(c, k, x, y, s, rot, wet) { // one piece of food, with a splash of dressing on it once it has been tossed
  const im = mini('p' + k + wet, 120, 90, q => { ART.draw(q, 'piece_' + k, 60, 45, { ay: 0.5 }); if (wet) for (const [col, dy, rx, ry] of [[DRESS[wet][1], 2, 19, 6.5], [DRESS[wet][0], -1, 17, 5]]) { q.fillStyle = col; q.beginPath(); q.ellipse(60, 45 + dy, rx, ry, 0.4, 0, 7); q.fill(); } }); c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(im, -60 * s, -45 * s, 120 * s, 90 * s); c.restore();
}
// The bowl from above. Every shake throws the pieces to new places and lets leaves and toppings change layers
function drawMix(list) {
  const M = state.mix || { toss: 0, n: 0, hop: 0, x: 0, y: 0, paths: [], pour: {} }; ART.draw(ctx, 'board_round', BOWL.x, BOWL.y, { ax: 0.6, ay: 0.5, s: 0.95 }); const x = BOWL.x + M.x, y = BOWL.y + M.y - Math.sin(M.hop * Math.PI) * 8;
  if (M.hop > 0) tossed(ctx, M, list, x, y); else { const id = `${list}/${M.n}/${M.toss.toFixed(2)}/${M.paths.length}`; if (M.id !== id) { delete minis[M.id]; M.id = id; } ctx.drawImage(mini(id, 380, 380, c => tossed(c, M, list, 190, 190)), x - 190, y - 190, 380, 380); } // still food is drawn once and kept
  if (state.pourer) trail(ctx, state.pourer.pts, state.pourer.k, M.x, M.y, 1);
}
function tossed(c, M, list, x, y) {
  if (!M.n && !M.paths.length) return bowlOnly(c, x, y, list); ART.draw(c, 'bowl_top', x, y, { ay: 0.5, s: 0.95 }); const P = [], e = 1 - M.hop, up = Math.sin(M.hop * Math.PI), wet = M.paths.length && M.toss > 0.3 ? M.paths[M.paths.length - 1].k : '';
  list.forEach((k, i) => { if (ING[k].bottle) return; const leaf = ING[k].kind === 'leaf', n = leaf ? 15 : 7; for (let q = 0; q < n; q++) { const h = i * 17 + q * 3, spot = v => { if (!v) { const r = (leaf ? 100 : 98) * Math.sqrt((q + 0.35 + hash01(h) * 0.5) / n), a = q * 2.4 + i * 1.9 + hash01(h + 1) * 0.6; return [Math.cos(a) * r, Math.sin(a) * r, (hash01(h + 2) - 0.5) * 2.4]; } const r = 108 * Math.sqrt(hash01(h + v * 31)), a = hash01(h + v * 57 + 4) * 6.283; return [Math.cos(a) * r, Math.sin(a) * r, (hash01(h + v * 13) - 0.5) * 3]; }; P.push({ k, leaf, h, z: (leaf ? 0 : 1) * (1 - M.toss) + hash01(h + M.n * 7) * M.toss, a: spot(M.n ? M.n - 1 : 0), b: spot(M.n) }); } });
  P.sort((a, b) => a.z - b.z); for (const o of P) bit(c, o.k, x + o.a[0] + (o.b[0] - o.a[0]) * e, y + o.a[1] + (o.b[1] - o.a[1]) * e - up * 26 * (0.4 + hash01(o.h)), (o.leaf ? 1.04 - 0.2 * M.toss : 0.72) * (1 + up * 0.12), o.a[2] + (o.b[2] - o.a[2]) * e, hash01(o.h + 9) < 0.8 ? wet : '');
  for (const p of M.paths) trail(c, p.pts, p.k, x - BOWL.x, y - BOWL.y, 1 - M.toss * 1.4); if (!M.paths.length) list.filter(k => ING[k].bottle).forEach((k, i) => ART.draw(c, 'drizzle_' + k, x, y - 10 + i * 12, { s: 1.16, ay: 0.5 }));
}
function trail(c, pts, k, dx, dy, a) { if (a <= 0 || !pts.length) return; c.save(); c.globalAlpha = a; c.translate(dx, dy); c.lineCap = c.lineJoin = 'round'; for (const [w, col, o] of [[17, INK, 0], [11, DRESS[k][0], 0], [2.4, DRESS[k][1], 3]].slice(a < 1 ? 1 : 0)) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x + o * 0.4, y + o) : c.moveTo(x + o * 0.4, y + o)); if (pts.length === 1) c.lineTo(pts[0][0] + 1, pts[0][1]); c.stroke(); } c.restore(); }
function drawBottleInHand() {
  const p = state.pourer; if (!p) return; const on = ptr.x < 600 && ptr.y > 210 && (ptr.down || !ptr.touch), x = on ? ptr.x + 20 : BOWL.x + 128, y = on ? ptr.y - 4 : BOWL.y - 110 + Math.sin(state.t * 4) * 5; ART.draw(ctx, 'bottle_' + p.k, x, y, { s: 0.62, ax: 0.5, ay: 0, rot: 2.5 + Math.sin(state.t * 9) * 0.05 * (p.pts.length ? 1 : 0) });
  if (!p.pts.length) { ctx.save(); ctx.globalAlpha = 0.5 + 0.3 * Math.sin(state.t * 6); ctx.setLineDash([14, 12]); ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i < 7; i++) ctx[i ? 'lineTo' : 'moveTo'](BOWL.x - 96 + i * 32, BOWL.y + (i % 2 ? 58 : -58)); ctx.stroke(); ctx.restore(); }
}

// ==== Named bowls =========================================================================================
const sameSet = (r, bowl) => { const s = new Set(bowl); return s.size === r.length && r.every(k => s.has(k)); }, recipeOf = bowl => RECIPES.find(q => sameSet(q.r, bowl)), canMake = q => q.r.every(k => known(k)), book = () => state.meta.recipes || (state.meta.recipes = {}), ones = r => Object.fromEntries(r.map(k => [k, 1])), found = () => RECIPES.filter(q => book()[q.id]);
function meetRecipe(bowl) { // served or tasted: a named bowl goes in the book. True when it is new
  const q = recipeOf(bowl); if (!q || !canMake(q)) return null; const isNew = !book()[q.id]; book()[q.id] = (book()[q.id] || 0) + 1; if (isNew) { state.meta.money += tune.recipe_found; state.news = { q, t: 3.4 }; sfx.win(); sayText(q.dev, 7); } return q;
}
function devTastes() { // Dev eats what is in the bowl and says whether it is anything
  const q = recipeOf(state.bowl), had = q && book()[q.id], B = new Set(state.bowl); sfx.plop(); noise(0.2, 1200, 0.2); if (q && canMake(q) && !had) meetRecipe(state.bowl); else if (q && had) sayText(pick(TASTE.know).replace('{i}', q.name)); else {
    const off = Math.min(...RECIPES.filter(r => canMake(r) && !book()[r.id]).map(r => r.r.filter(k => !B.has(k)).length + [...B].filter(k => !r.r.includes(k)).length), 9); sayText(pick(TASTE[off === 1 ? 'hot' : off === 2 ? 'warm' : 'no'])); } state.bowl = []; state.mix = null;
}
function namedOrder() { // sometimes a bowl from the book by name, sometimes one that is waiting to be found
  const can = q => canMake(q) && !(trick('heist') && q.r.includes('avocado')), l = found().filter(can), h = RECIPES.filter(q => can(q) && !book()[q.id]); if (l.length && rng() < Math.min(tune.recipe_max, tune.recipe_share * l.length)) { const q = pick(l); return { r: ones(q.r), t: q.name + ', please.', name: q.id }; } if (h.length && rng() < tune.recipe_hidden) return { r: ones(pick(h).r) }; return null;
}
function drawNews() { const n = state.news; if (!n) return; const a = clamp(Math.min(n.t, 3.4 - n.t) * 4, 0, 1), q = n.q, y = 250 + (1 - a) * 40; ctx.save(); ctx.globalAlpha = a; panel(330, y, 620, 190, '#fff1c9', { r: 22, sh: '#e6cf98' }); text('A bowl with a name! +' + money(tune.recipe_found), 640, y + 36, 24, '#a5622f', 'center', DISPLAY); text(q.name, 640, y + 82, 38, INK, 'center', DISPLAY); q.r.forEach((k, i) => ART.draw(ctx, 'piece_' + k, 640 + (i - (q.r.length - 1) / 2) * 84, y + 128, { s: 0.62, ay: 0.5 })); text('It is in your recipe book now', 640, y + 168, 21, '#8a5a34'); ctx.restore(); }

// ==== Decor ===============================================================================================
const decor = slot => (state.meta.decor || {})[slot] || '', isUp = d => decor(d.slot) === d.id, owned = d => !!(state.meta.own || {})[d.id];
function dress(d) { // buy it, put it up, or take it down
  const m = state.meta; m.own = m.own || {}; m.decor = m.decor || {}; if (!owned(d)) { if (m.money < d.cost) return sfx.no(); m.money -= d.cost; m.own[d.id] = 1; state.night.line = d.gripe; state.night.t = 0; state.night.mad = true; m.decor[d.slot] = d.id; sfx.buy(); } else { m.decor[d.slot] = isUp(d) ? '' : d.id; sfx.tap(); } save();
}
const leanOn = (name, x, y, s, side) => { ctx.save(); ctx.translate(x, y); ctx.transform(0.7, 0.1 * side, 0, 1, 0, 0); ART.draw(ctx, name, 0, 0, { s, ay: 0.5 }); ctx.restore(); };
function drawWalls() { const w = decor('wall'); ctx.drawImage(mini('room' + w, W, H, c => { ART.draw(c, 'bg_shop', 0, 0, { ax: 0, ay: 0 }); if (w) ART.draw(c, w, 0, 0, { ax: 0, ay: 0 }); }), 0, 0, W, H); }
function drawDecor() {
  const l = decor('lamp') || 'lamp_plain', p = decor('plant') || 'plant_plain', k = decor('poster'); if (k) { leanOn(k, 58, 236, 1.02, 1); if (!folder().home) leanOn(k, 1236, 344, 0.86, -1); } if (folder().home) leanOn('photo_first', 1236, 340, 0.76, -1);
  ART.draw(ctx, p, 76, 520, { s: 1, ay: 1 }); ART.draw(ctx, p, 1212, 498, { s: 0.92, ay: 1 }); for (const [x, y] of [[362, 0], [1168, -6]]) ART.draw(ctx, l, x, y, { ay: 0 });
  if (l === 'lamp_disco') { ctx.save(); for (let i = 0; i < 22; i++) { const a = state.t * 0.35 + i * 1.7, x = 640 + Math.cos(a) * (180 + i * 27), y = 300 + Math.sin(a * 1.3 + i) * 190; ctx.globalAlpha = 0.34; ctx.fillStyle = ['#ffd0ec', '#fff3b0', '#c9ecff'][i % 3]; ctx.beginPath(); ctx.ellipse(x, y, 13, 8, 0.3, 0, 7); ctx.fill(); } ctx.restore(); }
}
function guestToday(D) { const l = DECOR.filter(d => isUp(d) && d.guest && !(D.guests || []).includes(d.guest.who)); if (!l.length || state.meta.day < 2 || rng() > tune.guest_share) return null; const d = pick(l); (D.guests = D.guests || []).push(d.guest.who); return d; }
function noticed(who) { const D = state.day, l = DECOR.filter(d => isUp(d) && d.say[who] && !(D.noticed || []).includes(d.id)); if (!l.length || rng() > tune.notice_share) return ''; const d = pick(l); (D.noticed = D.noticed || []).push(d.id); return d.say[who]; }

// ==== The cat =============================================================================================
const COUNTER_Y = 628, hasCat = () => !state.cook && state.meta.day >= tune.cat_day && !!state.cat;
function newCozy() { state.mix = null; state.pourer = null; state.news = null; state.sit = []; state.chat = null; state.rest = 0; state.cat = { at: 'out', t: 9, x: 1010, k: '', pets: 0, joy: 0 }; }
function catOut(t = tune.cat_every) { Object.assign(state.cat, { at: 'out', t, pets: 0, k: '' }); }
function updateCat(dt) {
  if (!hasCat()) return; const c = state.cat; c.joy = Math.max(0, c.joy - dt); c.t -= dt; if (c.at === 'out') {
    if (c.t > 0 || state.dev.away && c.t > -20) return; once('cat', () => sayAll(CAT.first, 5.5)); c.pets = 0; const l = state.line[0], need = l && l.ready ? Object.keys(wanted(l.order.r)).filter(k => !ING[k].bottle && state.trays[k] !== undefined) : [];
    if (state.meta.day > tune.cat_day && rng() < tune.cat_tray) { c.at = 'tray'; c.k = need.length && rng() < 0.75 ? pick(need) : pick(traysNow()); c.t = tune.cat_nap; if (inKitchen()) { sfx.plop(); tone(700, 0.25, 'sine', 0.12, 500); } if (rng() < 0.6) say2(CAT.nap, ING[c.k].name.toLowerCase()); } else { c.at = 'in'; c.x = 1010; c.t = 99; }
  } else if (c.at === 'in') { c.x -= 150 * dt; if (c.x < 906) { c.at = 'sit'; c.t = 9; } } else if (c.at === 'sit') { if (c.t <= 0) { c.at = 'leave'; c.t = 99; } } else if (c.at === 'leave') { c.x += 170 * dt; if (c.x > 1040) catOut(); } else if (c.at === 'tray') { if (c.t <= 0) catOut(); }
  else if (c.at === 'chase') { c.x -= 860 * dt; if (c.x < 260 && state.mascot.on > 0) { state.mascot.on = 0; state.mascot.t = tune.mascot_every; favour(0.5); sfx.honk(); tone(900, 0.3, 'sawtooth', 0.1, 400); float(inKitchen() ? BOWL.x : 190, 230, 'The cat got him!', '#fff3b0'); say2(CAT.chase); } if (c.x < -180) catOut(); }
}
const say2 = (l, i = '') => sayText(pick(l).replace('{i}', i), 5);
function catHunts() { const c = state.cat; if (!hasCat() || c.at === 'chase' || easy() || rng() > tune.cat_chase) return; c.at = 'chase'; c.x = 1500; c.t = 9; c.pets = 0; } // Sir Crispin has just walked in
function pet() {
  const c = state.cat, tray = c.at === 'tray', x = tray ? trayAt(c.k)[0] : scene === 'night' ? 424 : c.x, y = tray ? trayAt(c.k)[1] - 20 : scene === 'night' ? 64 : COUNTER_Y - 90; state.meta.cat = (state.meta.cat || 0) + 1; c.pets++; c.joy = 1.4; for (let i = 0; i < 3; i++) state.fx.push({ kind: 'art', name: 'heart', x: x + (i - 1) * 24, y, vx: (i - 1) * 40, vy: -260 - i * 50, s: 0.7, t: 0.8, life: 0.8 });
  for (let i = 0; i < 9; i++) noise(0.05, 190, 0.35, i * 0.075); if (scene === 'night') return; const l = state.line[0]; if (!tray && l && l.ready && c.pets <= 2) l.patience = Math.min(1, l.patience + tune.cat_calm); if (tray && c.pets >= tune.cat_pets) { tone(620, 0.2, 'sine', 0.14, 900); catOut(); } else if (rng() < 0.3) say2(CAT.pet);
}
function drawCatCounter() { if (!hasCat()) return; const c = state.cat; if (c.at === 'in' || c.at === 'leave' || c.at === 'chase') ART.draw(ctx, 'cat_walk' + (1 + Math.floor(state.t * (c.at === 'chase' ? 16 : 7)) % 2), c.x, COUNTER_Y + 8 - (c.at === 'chase' ? Math.abs(Math.sin(state.t * 18)) * 16 : 0), { s: c.at === 'chase' ? 0.95 : 0.8, flip: c.at !== 'leave' }); else if (c.at === 'sit') ART.draw(ctx, c.joy > 0 ? 'cat_happy' : 'cat_sit', c.x, COUNTER_Y + 4, { s: 0.68, sy: 1 + Math.sin(state.t * 2.4) * 0.012, rot: Math.sin(state.t * 1.1) * 0.02 }); }
function drawCatTray() { const c = state.cat; if (!hasCat() || c.at !== 'tray') return; const [x, y] = trayAt(c.k), nap = c.joy <= 0 && Math.sin(state.t * 0.9) < 0.86; ART.draw(ctx, nap ? 'cat_curl' : 'cat_wake', x, y + 2, { s: 0.78, ay: 0.5, sx: 1 + Math.sin(state.t * 2) * 0.012 }); if (nap) { const q = state.t * 0.5 % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI); outlined('z', x + 34 + q * 14, y - 40 - q * 22, 20 + q * 10, '#fff', INK, 5); ctx.restore(); } }

// ==== Regulars at the tables ==============================================================================
const TABLES = [[716, 570, 0.92], [590, 472, 0.6], [842, 474, 0.6], [1086, 472, 0.6]], CHAIRS = TABLES.flatMap(([x, y, s], t) => [-1, 1].map(d => ({ t, d, x: x + d * 50 * s, y: y - 90 * s, s: 0.42 * s, tx: x + d * 46 * s, ty: y - 88 * s, ts: s })));
const pairKey = (a, b) => [a, b].sort().join('+'), palsOf = k => (state.meta.pals || {})[k] || 0, sitter = i => state.sit.find(q => q.chair === i), across = i => sitter(i ^ 1), friends = (a, b) => palsOf(pairKey(a, b)) >= 4;
function seekFriend(list) { // someone sits alone: the one they are getting to know is likelier to walk in
  if (state.cook || state.meta.day < 2 || !state.sit.length || rng() > tune.pals_pull) return null; const l = state.sit.filter(q => !across(q.chair) && q.t > 12).flatMap(q => list.filter(w => TALKS[pairKey(q.who, w)] && palsOf(pairKey(q.who, w)) < 4 && !(w === 'suit' && state.meta.day < 13))); return l.length ? pick(l) : null;
}
function sitDown(c) { // someone who loved their bowl stays to eat it, near a face they know if they can
  if (state.cook || !FOLK[c.who] || state.sit.some(q => q.who === c.who) || (c.who === 'suit' && state.meta.day < 13)) return; const free = CHAIRS.map((_, i) => i).filter(i => !sitter(i)); if (!free.length) return; const score = i => { const o = across(i); return (o ? TALKS[pairKey(o.who, c.who)] ? 9 : 2 : 0) + (CHAIRS[i].t === 0 ? 1.5 : 0) + rng(); }, i = free.map(q => [score(q), q]).sort((a, b) => b[0] - a[0])[0][1];
  state.sit.push({ who: c.who, chair: i, id: 20 + i, t: tune.sit_time * (0.85 + rng() * 0.3), in: -1.1, bowl: [...c.bowl], said: '', saidT: 0 });
}
function updateTables(dt) {
  if (state.cook) return; const talking = i => state.chat && CHAIRS[i].t === state.chat.table; for (const s of state.sit) { s.in += dt; s.saidT = Math.max(0, s.saidT - dt); if (!talking(s.chair)) s.t -= dt * (inKitchen() ? 0.6 : 1); } state.sit = state.sit.filter(s => s.t > 0);
  if (inKitchen()) return; const c = state.chat; if (c) { c.t -= dt; if (c.t <= 0) { if (++c.i >= c.lines.length) endChat(); else c.t = tune.chat_time; } return; } if ((state.rest -= dt) > 0) return;
  for (let t = 0; t < TABLES.length; t++) { const a = sitter(t * 2), b = sitter(t * 2 + 1); if (!a || !b || a.in < 0.6 || b.in < 0.6 || a.met === b.who) continue; const key = pairKey(a.who, b.who), n = palsOf(key), T = TALKS[key]; a.met = b.who; b.met = a.who; const small = pick(SMALLTALK); state.chat = { table: t, key, arc: !!T && n < 4, i: 0, t: tune.chat_time, lines: T && n < 4 ? T[n] : [[a.who, small[0]], [b.who, small[1]]] }; if (state.chat.arc) state.meta.pals = { ...(state.meta.pals || {}), [key]: n + 1 }; return; }
}
function endChat() {
  const c = state.chat, [x, y] = TABLES[c.table]; state.chat = null; state.rest = 1.2; if (!c.arc) return; const n = palsOf(c.key), top = y - 210 * TABLES[c.table][2]; for (let i = 0; i < n; i++) state.fx.push({ kind: 'art', name: 'heart', x: x + (i - (n - 1) / 2) * 26, y: top, vx: 0, vy: -230, s: 0.6, t: 0.9, life: 0.9 }); sfx.clean();
  if (n === 4) { const [a, b] = c.key.split('+').map(w => ART.PEOPLE[w].label); state.meta.money += tune.pals_gift; state.day.tips += tune.pals_gift; favour(tune.pals_favour); float(x, top, `Friends! +${money(tune.pals_gift)}`, '#ffb3c4'); sfx.win(); sayText(`${a} and ${b} are friends now. I only wrote them one line each.`, 6); }
}
function greet(s) { s.said = HI[s.who]; s.saidT = 3.2; sfx.tap(); }
// The front table's people go over the chairs behind them, then the tabletop is laid over them again
function drawFront() { if (!state.sit.some(s => s.chair < 2)) return; drawSitters(true); ctx.save(); ctx.beginPath(); ctx.ellipse(716, 479, 96, 30, 0, 0, 7); ctx.rect(690, 440, 62, 40); ctx.rect(600, 486, 232, 100); ctx.clip(); ART.draw(ctx, 'shop_tables', 0, 240, { ax: 0, ay: 0 }); ctx.restore(); }
function drawSitters(front = false) { for (const s of state.sit) { if (s.chair < 2 !== front) continue; const c = CHAIRS[s.chair], a = clamp(Math.min(s.in, s.t) * 2.5, 0, 1); if (a <= 0) continue; const o = chatLine(s); person(s.who, 'happy', c.x, c.y + 6, c.s, { id: s.id, alpha: a, flip: false, lean: c.d * -0.03, ...(o ? speaks(s, o) : { nod: !!state.chat && CHAIRS[s.chair].t === state.chat.table }), hand: 0 }); } }
function drawTableTops() { for (const s of state.sit) { const c = CHAIRS[s.chair]; if (s.in < 0.2 || s.t < 0.4) continue; const z = 0.2 * c.ts + 0.03, l = s.bowl.slice(0, 5); ctx.drawImage(mini(`b${z}${l}`, 300 * z, 260 * z, q => { q.scale(z, z); bowlOn(q, 150, 190, l); }), c.tx - 150 * z, c.ty - 4 * c.ts - 190 * z, 300 * z, 260 * z); } }
const chatLine = s => { const c = state.chat; return c && CHAIRS[s.chair].t === c.table && c.lines[c.i][0] === s.who ? c.lines[c.i][1] : s.saidT > 0 ? s.said : ''; };
function drawChats() { for (const s of state.sit) { const l = chatLine(s); if (!l || s.in < 0) continue; const c = CHAIRS[s.chair], w = Math.min(238, wrap(l, 206, 20).length > 1 ? 238 : (ctx.font = `20px ${BODY}`, ctx.measureText(l).width + 34)), h = wrap(l, w - 34, 20).length * 23.6 + 24, x = clamp(c.x + c.d * 24 - w / 2, 530, (state.dev.sayT > 0 && !state.dev.away ? 944 : 1200) - w); bubble(l, x, c.y - 372 * c.s - h, w, 20, { tail: 'down', f: '#fffaf0' }); } }

// ==== The book: named bowls and who likes whom ============================================================
Object.assign(scenes, {
  book: {
    card: i => ({ x: 24 + (i % 4) * 310, y: 82 + Math.floor(i / 4) * 143, w: 302, h: 135 }),
    buttons() { const l = [['recipes', 'Named bowls'], ['friends', 'Regulars']].map(([id, label], i) => ({ x: 700 + i * 200, y: 16, w: 188, h: 50, label, size: 18, f: (state.page || 'recipes') === id ? GREEN : '#6b4a38', act() { state.page = id; sfx.tap(); } })); l.push({ x: 1106, y: 16, w: 146, h: 50, label: 'Close', size: 19, f: '#a5622f', act() { sfx.tap(); go(state.from || 'title'); } }); return l; },
    update(dt) { state.t += dt; music('shop'); runButtons(this.buttons()); },
    draw() {
      ctx.fillStyle = '#6f9a57'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#5f874a'; for (let i = 0; i < 16; i++) ctx.fillRect(i * 80, 0, 40, H); outlined('The recipe book', 24, 42, 38, '#fff3d0', INK, 10, 'left'); this.buttons().forEach(drawButton);
      if ((state.page || 'recipes') === 'recipes') RECIPES.forEach((q, i) => { const b = this.card(i), n = book()[q.id], can = canMake(q); panel(b.x, b.y, b.w, b.h, n ? '#fffaf0' : can ? '#efe0bd' : '#d3c7a6', { r: 10 }); if (n) { let z = 21; ctx.font = `${z}px ${DISPLAY}`; while (z > 13 && ctx.measureText(q.name).width > b.w - 28) ctx.font = `${--z}px ${DISPLAY}`; text(q.name, b.x + b.w / 2, b.y + 28, z, INK, 'center', DISPLAY); q.r.forEach((k, j) => ART.draw(ctx, 'piece_' + k, b.x + b.w / 2 + (j - (q.r.length - 1) / 2) * 56, b.y + 72, { s: 0.45, ay: 0.5 })); text(`made ${n} time${n > 1 ? 's' : ''}`, b.x + b.w / 2, b.y + 114, 19, '#8a5a34'); } else { text('???', b.x + 18, b.y + 24, 20, '#a5622f', 'left', DISPLAY); const s = can ? q.hint : 'This one needs something you have not learned yet.'; para(s, b.x + 18, b.y + 54, b.w - 34, 20, can ? INK : '#7a6a50'); } });
      else Object.keys(TALKS).forEach((key, i) => { const x = 24 + (i % 4) * 310, y = 90 + Math.floor(i / 2 / 2) * 296, n = palsOf(key), [a, c] = key.split('+'); panel(x, y, 302, 284, n === 4 ? '#fff1c9' : '#efe0bd', { r: 12 }); ctx.save(); ctx.beginPath(); ctx.rect(x + 12, y + 12, 278, 172); ctx.clip(); ctx.fillStyle = n === 4 ? '#f7b9a6' : '#a9c08d'; ctx.fillRect(x + 12, y + 12, 278, 172); const near2 = 72 - n * 5; person(a, n > 2 ? 'happy' : 'ok', x + 151 - near2, y + 192, 0.44, { id: 1, lean: n * 0.012 }); person(c, n > 2 ? 'happy' : 'ok', x + 151 + near2, y + 192, 0.44, { id: 2, lean: n * -0.012 }); ctx.restore(); text(`${ART.PEOPLE[a].label} and ${ART.PEOPLE[c].label}`, x + 151, y + 208, 19, INK, 'center', DISPLAY); for (let j = 0; j < 4; j++) ART.draw(ctx, 'heart', x + 91 + j * 40, y + 238, { s: 0.7, ay: 0.5, alpha: j < n ? 1 : 0.18 }); text(PALS[n], x + 151, y + 266, 20, '#8a5a34'); });
      if ((state.page || 'recipes') === 'recipes') { text('Not sure? Fill a bowl and let Dev taste it.', 960, 584, 23, '#fff3d0'); text(`${found().length} of ${RECIPES.length} found. A named bowl sells for ${Math.round(tune.recipe_bonus * 100)}% more.`, 960, 616, 23, '#fff3d0'); } else text('Serve someone a perfect bowl and they stay to eat. Listen in from the shop.', 640, 700, 23, '#fff3d0');
    },
  },
  // ==== Dev's folder ==========================================================================================
  file: {
    buttons() { return [{ x: 520, y: 600, w: 240, h: 66, label: 'Close', size: 23, f: '#4b63b8', act() { sfx.tap(); go(state.fileFrom || 'title'); } }]; },
    update(dt) { state.t += dt; runButtons(this.buttons()); },
    draw() { const [name, L] = FILES[state.file]; ctx.fillStyle = '#2b3350'; ctx.fillRect(0, 0, W, H); dust(); windowBox(250, 90, 780, 480, name); let y = 178; for (const l of L) y += para(l, 290, y, 700, 27, '#26304f', 'left', 1.22) * 33 + 16; text(`File ${state.file + 1} of ${FILES.length}. They are all in Dev's folder on the title screen.`, 640, 540, 20, '#6b769c'); this.buttons().forEach(drawButton); },
  },
  folder: {
    buttons() { const n = fileCount(), l = FILES.map((f, i) => ({ x: 214 + (i % 5) * 174, y: 170 + Math.floor(i / 5) * 178, w: 156, h: 160, ghost: true, i, off: i >= n, act() { state.file = i; state.fileFrom = 'folder'; sfx.tap(); go('file'); } })); l.push({ x: 60, y: 636, w: 190, h: 60, label: 'Title', size: 21, f: '#6b4a38', act() { go('title'); } }); if (n >= FILES.length) l.push({ x: 480, y: 612, w: 320, h: 82, label: folder().home ? 'Read it again' : 'Press send', sub: folder().home ? '' : 'unsent_message.txt', size: 26, f: GREEN, act() { sfx.buy(); state.meta = { ...newMeta(), ...((loadSave() || {}).meta || {}) }; startStory('home', () => { const f = folder(); f.home = true; keepFolder(); sfx.win(); go('home'); }); } }); return l; },
    update(dt) { state.t += dt; runButtons(this.buttons()); },
    draw() { const n = fileCount(); ctx.fillStyle = '#2b3350'; ctx.fillRect(0, 0, W, H); dust(); windowBox(180, 80, 920, 500, 'C:/dev/private/do_not_open'); for (const b of this.buttons()) { if (b.i === undefined) { drawButton(b); continue; } const hot = !b.off && !ptr.touch && inside(b, ptr.x, ptr.y); ART.draw(ctx, 'file_icon', b.x + 78, b.y + 58 - (hot ? 4 : 0), { s: 1.1, ay: 0.5, alpha: b.off ? 0.18 : 1 }); text(b.off ? '?' : FILES[b.i][0], b.x + 78, b.y + 128, b.off ? 26 : Math.min(20, 270 / FILES[b.i][0].length * 1.3), b.off ? '#a7b0cc' : '#26304f', 'center', BODY); } text(n < FILES.length ? `${n} of ${FILES.length}. The rest are hidden around the shop, the menus and Chapter 2.` : folder().home ? 'All of them. He read all of them too.' : 'That is all of them. One is not finished.', 640, 548, 22, '#6b769c'); },
  },
  home: {
    buttons() { return [{ x: 500, y: 616, w: 280, h: 70, label: 'Title', size: 24, act() { reset(); go('title'); } }]; },
    update(dt) { state.t += dt; music('shop'); runButtons(this.buttons()); },
    draw() { backdrop('bg_counter'); ctx.fillStyle = 'rgba(47,28,20,.5)'; ctx.fillRect(0, 0, W, H); person('dad', 'happy', 210, 724, 1.05, { id: 1 }); person('dev', 'happy', 1070, 724, 1.05, { id: 2 }); ctx.save(); ctx.translate(640, 330); ctx.rotate(-0.03); ART.draw(ctx, 'photo_first', 0, 0, { s: 2.3, ay: 0.5 }); ctx.restore(); outlined('The secret ending', 640, 88, 54, GOLD, INK, 14); text('Dev hung this up in your shop, under the shelf.', 640, 500, 28, '#fff3d0'); text(`Named bowls: ${found().length} of ${RECIPES.length}. Files: all of them.`, 640, 544, 24, '#ffe0a8'); this.buttons().forEach(drawButton); },
  },
});
function counterSign() { panel(478, 8, 324, 46, '#fff3d0', { r: 6 }); text('BOWLED OVER', 640, 32, 27, '#c8402f', 'center', DISPLAY); }
function dust() { ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#9fb0ff'; for (let i = 0; i < 40; i++) ctx.fillRect(hash01(i) * W, (hash01(i + 50) * H + state.t * (6 + i % 7)) % H, 5, 5); ctx.restore(); }
function windowBox(x, y, w, h, name) { panel(x, y, w, h, '#eef1fa', { sh: '#c4cce4', r: 8 }); ctx.fillStyle = '#4b63b8'; ctx.fillRect(x + 5, y + 5, w - 10, 42); text(name, x + 22, y + 27, 20, '#fff', 'left', MONO); [RED, GOLD, '#79b84f'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + w - 28 - i * 26, y + 26, 8, 0, 7); ctx.fill(); }); }
const FSAVE = 'bowled-over-folder'; let kept = null; // the folder outlives both chapters
function folder() { if (kept) return kept; try { kept = JSON.parse(localStorage.getItem(FSAVE)); } catch (e) { /* no save */ } if (!kept || !kept.at) kept = { at: {}, home: false }; return kept; }
function keepFolder() { try { localStorage.setItem(FSAVE, JSON.stringify(kept)); } catch (e) { /* a private window */ } }
const fileCount = () => Object.keys(folder().at).length;
// Where each file hides: the screen, whether it is there yet, and the place on it
const HIDES = {
  title: ['title', () => true, 1238, 640], pause: ['pause', () => true, 44, 676], book: ['book', () => (state.page || 'recipes') === 'recipes' && found().length > 2, 1226, 672], night: ['night', () => state.meta.day >= 7, 22, 700],
  shop: ['play', () => !inKitchen() && state.meta.day >= 3, 318, 690], kitchen: ['play', () => inKitchen() && state.meta.day >= 5, 576, 584], cat: ['play', () => !inKitchen() && hasCat() && state.cat.at === 'sit' && (state.meta.cat || 0) >= 5, 862, 616],
  quit: ['play', () => !inKitchen() && state.dev.away, 1236, 560], quit2: ['night', () => state.meta.day > 18, 1262, 88], table: ['table', () => true, 330, 676], knight: ['knight', () => true, 22, 700],
};
function filesHere() { if (state.popup || state.slide > 0 && scene === 'play' || formDone) return []; const at = folder().at; return Object.keys(HIDES).filter(id => HIDES[id][0] === scene && !at[id.replace('2', '')] && HIDES[id][1]()).map(id => ({ id: id.replace('2', ''), x: HIDES[id][2], y: HIDES[id][3] })); }
function findFile(id) { const n = fileCount(); if (n >= FILES.length) return; folder().at[id] = n + 1; keepFolder(); [880, 1175, 1568].forEach((f, i) => tone(f, 0.18, 'square', 0.07, f, i * 0.09)); state.file = n; state.fileFrom = scene; go('file'); }
const fileButtons = () => filesHere().map(f => ({ x: f.x - 24, y: f.y - 28, w: 48, h: 56, ghost: true, act() { findFile(f.id); } }));
function drawFiles() { for (const f of filesHere()) ART.draw(ctx, 'file_icon', f.x, f.y + Math.sin(state.t * 2) * 2, { s: 0.46, ay: 0.5, rot: Math.sin(state.t * 1.3) * 0.06, alpha: 0.92 }); }
function folderButton(l) { const n = fileCount(); if (n) l.push({ x: 1040, y: 18, w: 222, h: 52, label: folder().home ? "Dev's folder" : `Dev's folder: ${n} of ${FILES.length}`, size: 15, f: '#4b63b8', act() { sfx.tap(); go('folder'); } }); }

// ==== The night, with three tabs: what the shop can do, how it looks, and the book ==========================
const NIGHT_TABS = [['up', 'Upgrades'], ['decor', 'Decorate'], ['book', 'The book']];
function nightTabs(l) { NIGHT_TABS.forEach(([id, label], i) => l.push({ x: 520 + i * 244, y: 24, w: 232, h: 52, label, size: 21, f: (state.tab || 'up') === id ? GREEN : '#5b6fa8', act() { sfx.tap(); if (id === 'book') { state.from = 'night'; go('book'); } else state.tab = id; } })); if (hasCat()) l.push({ x: 362, y: 40, w: 124, h: 76, ghost: true, act: pet }); }
const decorCards = () => DECOR.map((d, i) => ({ x: 520 + (i % 3) * 244, y: 122 + Math.floor(i / 3) * 116, w: 232, h: 108, ghost: true, d, off: !owned(d) && state.meta.money < d.cost, act() { dress(d); } }));
function drawDecorCard(b) {
  const d = b.d, on = isUp(d), own = owned(d), hot = !b.off && !ptr.touch && inside(b, ptr.x, ptr.y), y = b.y - (hot ? 2 : 0), D = ART.defs[d.id]; panel(b.x, y, b.w, b.h, on ? '#cfe3b4' : b.off ? '#cdbfa6' : '#fff1c9', { r: 14, sh: 'rgba(0,0,0,.14)' }); ctx.save(); ctx.beginPath(); ctx.rect(b.x + 10, y + 12, 72, 84); ctx.clip(); ctx.fillStyle = d.slot === 'wall' ? '#8d4f29' : '#dc9657'; ctx.fillRect(b.x + 10, y + 12, 72, 84); if (d.slot === 'wall') ART.draw(ctx, d.id, b.x + 10 - 0, y + 12 - 60, { ax: 0, ay: 0, s: 0.62 }); else if (d.slot === 'lamp') ART.draw(ctx, d.id, b.x + 46, y + 2, { ay: 0, s: 0.62 }); else ART.draw(ctx, d.id, b.x + 46, y + 56, { ay: 0.5, s: Math.min(68 / D.w, 78 / D.h) }); ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(b.x + 10, y + 12, 72, 84);
  const n = para(d.name, b.x + 92, y + 26, 134, 18, INK, 'left', 1.05, DISPLAY); if (d.guest && !own) text('Someone wants it', b.x + 92, y + 25 + n * 19.5, 16, '#8a5a34', 'left'); text(on ? 'Up' : own ? 'Put it up' : '$' + d.cost, b.x + 92, y + 92, 20, b.off ? '#7a5a45' : GREEN, 'left', DISPLAY);
}
function drawPreview() { ctx.save(); ctx.beginPath(); ctx.rect(40, 92, 430, 242); ctx.clip(); ctx.translate(40, 92); ctx.scale(430 / W, 430 / W); drawRoom(); ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(40, 92, 430, 242); panel(40, 346, 430, 60, '#fffaf0', { r: 8 }); text('In the till', 62, 377, 24, INK, 'left', DISPLAY); text(money(Math.floor(state.meta.money)), 448, 377, 28, GREEN, 'right', DISPLAY); }

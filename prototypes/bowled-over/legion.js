// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is cooking with your hands, on a streak, for people who only tell you how they feel, fun in six ways?
// Date: 2026-12-23
// Chapter 2 around the cooking: the save, the table, the story, nights, the accusation and the path after it.
// A day in a kitchen is in kitchens.js. Words are in data2.js, tuning in config.js.
'use strict';

// ==== The save: one for the whole chapter, beside Chapter 1's =====================================
const LSAVE = 'bowled-over-legion';
let leg = null; // the chapter: names, each kitchen's progress, the clues, and whose seat you took
const TRYING = !!params.get('legion'); // a day opened from the address never touches the real save
function legSave() { if (TRYING) return; try { localStorage.setItem(LSAVE, JSON.stringify({ v: 1, seed, leg })); } catch (e) { /* a private window: play on without a save */ } }
function legLoad() { try { const s = JSON.parse(localStorage.getItem(LSAVE)); return s && s.leg && s.leg.k ? s : null; } catch (e) { return null; } }
const newLeg = (player, shop) => ({ player, shop, k: {}, clues: {}, seat: null, opened: false });
const votes = () => SEATS.filter(id => leg.k[id] && leg.k[id].won).length;
const kid = () => state.kid, KD = () => KITCHENS[state.kid], pathDay = () => leg.seat === state.kid ? state.meta.day - KDAYS : 0;
function legionInvite() { if (!legLoad()) { leg = newLeg(state.meta.player, state.meta.shop); legSave(); } } // winning Chapter 1 carries your names over
function startLegion() {
  const s = legLoad(); if (s) { seed = s.seed; leg = s.leg; } state.meta = { ...newMeta(), ...(leg ? { player: leg.player, shop: leg.shop } : {}) }; state.cook = null; state.fx = [];
  if (!leg) { const old = loadSave(), begin = (p, q) => { leg = newLeg(p, q); state.meta.player = p; state.meta.shop = q; legSave(); startLegion(); }; if (old) return begin(old.meta.player, old.meta.shop); state.askNames = begin; return go('knames'); }
  if (!leg.opened) return startStory('open', () => { leg.opened = true; legSave(); go('table'); }); if (leg.seat) return enter(leg.seat); go('table');
}
function legionTitle(l) {
  const s = legLoad(), y = l.length > 1 ? 520 : 540; l.push({ x: 650, y, w: 262, h: 70, label: 'Chapter 2', sub: s && s.leg.opened ? s.leg.seat ? `your seat, day ${s.leg.k[s.leg.seat].day - KDAYS}` : `${SEATS.filter(q => s.leg.k[q] && s.leg.k[q].won).length} of 6 votes` : 'the Legion of Bowls', size: 25, f: '#5a4a7a', act() { reset(); leg = null; sfx.buy(); startLegion(); } });
  if (s) l.push({ x: 650, y: 602, w: 262, h: 52, label: 'Start it over', size: 19, f: '#6b4a38', act() { go('kwipe'); } });
}
function enter(id) { // sit down to work for one member
  state.kid = id; const m = leg.k[id] = leg.k[id] || { day: 1, money: 0, up: {}, served: 0, perfect: 0, earned: 0, tries: 0, won: false, told: {}, pots: null };
  m.known = m.known || {}; m.perks = m.perks || {}; m.player = leg.player; m.shop = leg.shop; state.meta = m; state.dev = newDev(); legSave(); kmorning();
}
const newDev = () => ({ job: null, kept: {}, wait: null, say: '', sayT: 0, quiet: 0, away: false, last: '', queue: [] });

// ==== The story: read from data2.js's text =========================================================
const FACE = { '+': 'happy', '=': 'ok', '-': 'mad' };
function readStory(src) {
  const out = {}; let l = null;
  for (const raw of src.split('\n')) {
    const s = raw.trim(); if (!s) continue; let m; if (s[0] === '#') l = out[s.slice(1)] = []; else if (s[0] === '*') l.push(['narr', '', s.slice(2)]); else if ((m = /^\?(\w+) (.*)$/.exec(s))) l.push(['clue', m[1], m[2]]); else if ((m = /^(\w+)([+=-]) (.*)$/.exec(s))) l.push([m[1], FACE[m[2]], m[3]]);
  } return out;
}
for (const id of SEATS) {
  const K = KITCHENS[id], S = readStory(K.story);
  for (const key in S) { const day = Number(key), lines = S[key]; if (day) for (const k in K.items) if (K.items[k].day === day && K.items[k].note) lines.push(['item', k, K.items[k].note, null]); STORY[id + key] = { bg: key === 'accused' ? 'bg_legion' : 'room_' + id, dark: key === 'accused', lines, twist: K.twists[day], kid: id }; }
}
{ const T = readStory(TABLE); for (const k in T) STORY[k] = { bg: 'bg_legion', dark: true, lines: T[k] }; }
function drawStoryCard(l) {
  if (l[0] === 'item') { const it = KD().items[l[1]]; panel(610, 126, 540, 380, '#fff1c9', { r: 24 }); text(it.soup ? 'A NEW POT' : it.cook || it.broth || it.heat ? 'NEW ON THE STOVE' : it.grow ? 'NEW SEEDS' : 'NEW IN THE KITCHEN', 880, 168, 25, '#a5622f', 'center', DISPLAY); ART.draw(ctx, 'piece_' + l[1], 880, 306 + Math.sin(state.t * 2.4) * 6, { s: 2.3, ay: 0.5 }); text(it.name, 880, 462, 42, INK, 'center', DISPLAY); return; }
  const p = KITCHENS[l[1]]; ctx.fillStyle = 'rgba(18,13,28,.55)'; ctx.fillRect(0, 0, W, 552); ctx.save(); ctx.translate(640, 300); ctx.rotate(-0.02); panel(-250, -196, 500, 392, '#f3e6c6', { r: 6 }); text('EVIDENCE', 0, -160, 25, RED, 'center', DISPLAY); ctx.save(); ctx.beginPath(); ctx.rect(-150, -134, 300, 246); ctx.clip(); ctx.fillStyle = p.col; ctx.fillRect(-150, -134, 300, 246); person(l[1], 'ok', 0, 150, 0.8, {}); ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-150, -134, 300, 246); text(p.name, 0, 148, 34, INK, 'center', DISPLAY); ctx.restore();
}
function drawTwist(t) { panel(180, 16, 920, 78, '#5a4a7a', { sh: '#3d3157' }); text('Today: ' + t[1], 640, 40, 24, '#fff', 'center', DISPLAY); text(t[2], 640, 72, 22, '#ece4ff'); }

// ==== Days, and what comes after them (the day itself is in kitchens.js) ==========================
const lvl = () => Math.min(KDAYS, state.meta.day), has = k => KD().items[k].day <= lvl(), all = f => Object.keys(KD().items).filter(k => has(k) && (!f || f(KD().items[k])));
const twist = id => !!state.k && !!state.k.twist && state.k.twist[0] === id, kup = id => state.meta.up[id] || 0;
function twistNow() { const d = state.meta.day, T = KD().twists; if (d === KDAYS) return ['test', "The test", `${KD().name.split(' ')[0]} is watching.`]; if (d < KDAYS) return T[d] || null; const l = Object.values(T); return d % 2 ? null : l[(d / 2) % l.length]; }
function kmorning() {
  const m = state.meta, id = kid(), d = m.day, p = pathDay(), key = p ? `${id}path${p}` : id + d; if (d === KRETRY) m.moneyBack = m.money;
  if (!p) for (const q of STORY[key].lines) if (q[0] === 'clue') { (leg.clues[q[1]] = leg.clues[q[1]] || {})[id] = q[2]; legSave(); } if (STORY[key]) startStory(key, kpick); else kpick();
}
function kend() { const m = state.meta, D = state.day; m.earned += D.sales + D.tips; const n = D.perfect + D.ok + D.bad + D.walk, share = n ? D.points / (n * 2) : 0; m.best = Math.max(m.best || 0, state.k.best); state.night = { t: 0, line: pathDay() ? pick(DEV2.night) : pick(KD().host[share >= 0.75 ? 'good' : share >= 0.45 ? 'ok' : 'bad']), pass: D.points >= D.need, share }; PLAY[kid()].night(state.k); sfx.ok(); go('knight'); }
function knext() {
  const m = state.meta, id = kid(), test = m.day === KDAYS && leg.seat !== id;
  if (test && !state.night.pass) { m.tries++; m.day = KRETRY; m.pots = null; legSave(); return startStory(id + 'lose', () => { sfx.lose(); kmorning(); }); }
  if (test) { m.won = true; legSave(); return startStory(id + 'win', () => { sfx.win(); state.kid = null; if (votes() === 6) startStory('council', () => go('accuse')); else go('table'); }); }
  const p = pathDay(); m.day++; legSave(); if (p === PATH_DAYS && !leg.ended) { leg.ended = true; legSave(); sfx.win(); return go('kfinal'); } kmorning();
}

// ==== Scenes ========================================================================================
Object.assign(scenes, {
  knames: { update(dt) { state.t += dt; if (!formDone) form({ title: 'Before we travel', fields: [['Your name', 'Sage Romero', 16], ["Your shop's name", 'Leaf It to Me', 20]], button: 'Pack a knife', done: ([p, s]) => state.askNames(p, s) }); }, draw() { ART.draw(ctx, 'bg_legion', 0, 0, { ax: 0, ay: 0 }); person('dev', 'happy', 200, 724, 1.1); } },
  kwipe: { buttons() { return [{ x: 380, y: 410, w: 250, h: 76, label: 'Keep it', size: 25, act() { go('title'); } }, { x: 650, y: 410, w: 250, h: 76, label: 'Start over', size: 25, f: RED, act() { try { localStorage.removeItem(LSAVE); } catch (e) { /* nothing saved */ } leg = null; reset(); startLegion(); } }]; }, update(dt) { state.t += dt; runButtons(this.buttons()); }, draw() { ART.draw(ctx, 'bg_legion', 0, 0, { ax: 0, ay: 0 }); panel(330, 230, 620, 290, CREAM, { r: 20 }); text('Start Chapter 2 over?', 640, 290, 34, INK, 'center', DISPLAY); text('This erases every vote and clue. Chapter 1 stays.', 640, 350, 25, INK); this.buttons().forEach(drawButton); } },
  // The table: choose who to work for
  table: {
    card: i => ({ x: 30 + (i % 3) * 412, y: 104 + Math.floor(i / 3) * 258, w: 396, h: 244 }),
    buttons() { const l = SEATS.map((id, i) => ({ ...this.card(i), ghost: true, id, act() { const m = leg.k[id]; if (m && m.won) return sfx.no(); sfx.buy(); enter(id); } })); l.push({ x: 30, y: 634, w: 220, h: 68, label: 'The clues', size: 22, f: '#5a4a7a', act() { state.pick = SEATS[0]; go('accuse'); } }, { x: 1030, y: 634, w: 220, h: 68, label: 'Title', size: 22, f: '#6b4a38', act() { reset(); go('title'); } }); if (votes() === 6) l.push({ x: 440, y: 630, w: 400, h: 76, label: 'Name the traitor', size: 27, f: RED, act() { go('accuse'); } }); return l; },
    update(dt) { state.t += dt; music('legion'); runButtons(this.buttons()); },
    draw() {
      ART.draw(ctx, 'bg_legion', 0, 0, { ax: 0, ay: 0 }); ctx.fillStyle = 'rgba(18,13,28,.66)'; ctx.fillRect(0, 0, W, H); outlined(votes() ? 'Who is next?' : 'Who do you follow first?', 640, 50, 44, GOLD, INK, 12);
      SEATS.forEach((id, i) => { const b = this.card(i), K = KITCHENS[id], m = leg.k[id], won = m && m.won, hot = !ptr.touch && !won && inside(b, ptr.x, ptr.y), y = b.y - (hot ? 4 : 0); panel(b.x, y, b.w, b.h, won ? '#cfe3b4' : '#fff1c9', { r: 16, sh: 'rgba(0,0,0,.14)' }); ctx.save(); ctx.beginPath(); ctx.rect(b.x + 14, y + 14, 140, 214); ctx.clip(); ctx.fillStyle = K.col; ctx.fillRect(b.x + 14, y + 14, 140, 214); person(id, won || hot ? 'happy' : 'ok', b.x + 84, y + 236, 0.52, { id: i }); ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(b.x + 14, y + 14, 140, 214); const x = b.x + 168; let z = 23; ctx.font = `${z}px ${DISPLAY}`; while (z > 14 && ctx.measureText(K.name).width > 214) ctx.font = `${--z}px ${DISPLAY}`; text(K.name, x, y + 34, z, INK, 'left', DISPLAY); text(`${K.bowl} · ${K.place}`, x, y + 64, 19, '#8a5a34', 'left'); text(`"${K.does}"`, x, y + 96, 21, '#5a4a7a', 'left'); para(K.how, x, y + 130, 214, 20, INK, 'left', 1.12); panel(x, y + 188, 212, 38, won ? GREEN : m ? GOLD : '#5a4a7a', { r: 9, ink: 3 }); text(won ? 'Vote won' : m ? `Go on: day ${m.day} of ${KDAYS}` : '24 days', x + 106, y + 207, 20, won || !m ? '#fff' : INK); }); if (votes() < 6) text(`${votes()} of 6 votes. Win them all, then name the traitor.`, 640, 668, 26, '#ffe9bd'); this.buttons().forEach(drawButton);
    },
  },
  knight: {
    ups: () => [...KD().ups, ...UPS2].map(([id, art, name, what, cost, gripe]) => ({ id, art, name, what, cost, gripe })),
    buttons() { const m = state.meta, test = m.day === KDAYS && leg.seat !== kid(), l = this.ups().map((u, i) => { const n = kup(u.id), max = n >= u.cost.length; return { x: 520 + (i % 2) * 366, y: 140 + Math.floor(i / 2) * 150, w: 354, h: 136, ghost: true, u, n, max, off: max || m.money < u.cost[n], act() { m.money -= u.cost[n]; m.up[u.id] = n + 1; state.night.line = u.gripe[n]; state.night.dev = true; sfx.buy(); legSave(); } }; }); l.push({ x: 886, y: 594, w: 354, h: 84, label: test ? 'Hear the verdict' : 'Sleep', sub: test ? '' : m.day === KDAYS - 1 ? 'the test is tomorrow' : pathDay() ? `your seat, day ${pathDay() + 1}` : `day ${m.day + 1} of ${KDAYS}`, size: 25, act: knext }); if (!test) l.push({ x: 640, y: 604, w: 230, h: 64, label: leg.seat ? 'Title' : 'To the table', size: 20, f: '#5a4a7a', act() { m.day++; if (leg.seat && pathDay() - 1 === PATH_DAYS && !leg.ended) { m.day--; return knext(); } legSave(); if (leg.seat) { reset(); go('title'); } else go('table'); } }); return l; },
    update(dt) { state.t += dt; music('shop'); runButtons(this.buttons()); updateFx(dt); },
    draw() {
      ART.draw(ctx, 'room_' + kid(), 0, 0, { ax: 0, ay: 0 }); ctx.fillStyle = 'rgba(26,20,48,.74)'; ctx.fillRect(0, 0, W, H); const D = state.day, m = state.meta, N = state.night, p = pathDay(), test = m.day === KDAYS && !p; outlined(test ? 'The test is over' : p ? `Your day ${p} is done` : `Day ${m.day} is done`, 254, 52, 34, '#fff3d0'); panel(40, 92, 430, 316, '#fffaf0', { r: 6 });
      const row = (a, b, y, c = INK) => { text(a, 66, y, 24, c, 'left'); text(b, 444, y, 24, c, 'right'); }; row('Perfect bowls', D.perfect, 122, GREEN); row('Close', D.ok, 151); row('Wrong', D.bad, 180, D.bad ? RED : INK); row('Walked out', D.walk, 209, D.walk ? RED : INK); row('Best streak', state.k.best, 238, state.k.best >= 5 ? '#b8730a' : INK); row('Sales and tips', '+' + money(Math.round(D.sales + D.tips)), 267); ctx.fillStyle = INK; ctx.fillRect(64, 284, 382, 3); text('Your jar', 66, 316, 26, INK, 'left', DISPLAY); text(money(Math.floor(m.money)), 444, 316, 30, GREEN, 'right', DISPLAY); if (test) text(`${D.points} points. You needed ${D.need}.`, 254, 372, 27, N.pass ? GREEN : RED, 'center', DISPLAY); else { for (let i = 0; i < 3; i++) star(170 + i * 84, 370, 30, N.share >= [0.3, 0.6, 0.85][i]); }
      const who = N.dev || p ? 'dev' : kid(); person(who, N.dev ? 'mad' : N.share >= 0.75 ? 'happy' : 'ok', 130, 724, 0.72, { id: 1 }); bubble(N.line, 238, 440, 262, 23, {}); outlined('Upgrades', 880, 58, 37, '#fff3d0'); text(`For ${p ? 'your kitchen' : KD().place} only. The jar stays here too.`, 880, 102, 22, '#e8dcc2');
      for (const b of this.buttons()) { if (!b.u) { drawButton(b); continue; } const hot = !b.off && !ptr.touch && inside(b, ptr.x, ptr.y); panel(b.x, b.y - (hot ? 2 : 0), b.w, b.h, b.max ? '#cfe3b4' : b.off ? '#cdbfa6' : '#fff1c9', { r: 14, sh: 'rgba(0,0,0,.14)' }); const d = ART.defs[b.u.art]; ART.draw(ctx, b.u.art, b.x + 54, b.y + 68, { s: Math.min(86 / d.w, 100 / d.h), ay: 0.5 }); text(b.u.name, b.x + 108, b.y + 32, 19, INK, 'left', DISPLAY); para(b.u.what, b.x + 108, b.y + 64, 168, 20, INK); text(b.max ? 'Done' : '$' + b.u.cost[b.n], b.x + b.w - 18, b.y + 34, 22, b.max || !b.off ? GREEN : '#7a5a45', 'right', DISPLAY); for (let i = 0; i < b.u.cost.length; i++) { ctx.fillStyle = i < b.n ? GREEN : '#b3a083'; ctx.fillRect(b.x + b.w - 18 - (b.u.cost.length - i) * 20 + 4, b.y + 110, 15, 9); } }
    },
  },
  // The clue board. With six votes you can accuse; before that you can only read
  accuse: {
    buttons() {
      const id = state.pick = state.pick || SEATS[0], K = KITCHENS[id], can = votes() === 6; if (state.sure) return [{ x: 370, y: 430, w: 260, h: 78, label: 'Not yet', size: 24, f: '#6b4a38', act() { state.sure = false; } }, { x: 650, y: 430, w: 260, h: 78, label: 'Accuse', size: 26, f: RED, act() { state.sure = false; accuse(id); } }];
      const l = SEATS.map((q, i) => ({ x: 30 + (i % 2) * 206, y: 96 + Math.floor(i / 2) * 200, w: 196, h: 190, ghost: true, act() { state.pick = q; sfx.tap(); } })); l.push({ x: 1050, y: 626, w: 200, h: 72, label: 'The table', size: 21, f: '#5a4a7a', act() { go('table'); } }); if (can) l.push({ x: 460, y: 620, w: 560, h: 82, label: `Accuse ${K.name.split(' ')[0] === 'Luo' ? 'Luo Min' : K.name.split(' ')[0]}`, sub: `and take over ${K.place === "Dot's Diner" ? K.place : K.place.replace('The', 'the')}`, size: 27, f: RED, act() { state.sure = true; sfx.boom(); } }); return l;
    },
    update(dt) { state.t += dt; music('legion'); runButtons(this.buttons()); },
    draw() {
      const id = state.pick || SEATS[0], K = KITCHENS[id], C = leg.clues[id] || {}, can = votes() === 6; ART.draw(ctx, 'bg_legion', 0, 0, { ax: 0, ay: 0 }); ctx.fillStyle = 'rgba(18,13,28,.76)'; ctx.fillRect(0, 0, W, H); outlined(can ? 'Who sold the recipes?' : 'What Dev wrote down', 640, 48, 42, GOLD, INK, 12);
      SEATS.forEach((q, i) => { const x = 30 + (i % 2) * 206, y = 96 + Math.floor(i / 2) * 200, on = q === id; panel(x, y, 196, 190, on ? '#ffe08a' : '#f3e6c6', { r: 12, ink: on ? 6 : 3 }); ctx.save(); ctx.beginPath(); ctx.rect(x + 12, y + 12, 172, 138); ctx.clip(); ctx.fillStyle = KITCHENS[q].col; ctx.fillRect(x + 12, y + 12, 172, 138); person(q, on ? 'mad' : 'ok', x + 98, y + 176, 0.48, { id: i }); ctx.restore(); text(KITCHENS[q].name.split(' ').slice(0, q === 'luo' ? 2 : 1).join(' '), x + 16, y + 170, 19, INK, 'left', DISPLAY); text(`${Object.keys(leg.clues[q] || {}).length} of 6`, x + 184, y + 170, 19, '#8a5a34', 'right'); });
      panel(456, 96, 794, 506, '#fffaf0', { r: 8 }); text(K.name, 484, 132, 30, INK, 'left', DISPLAY); text(`${K.bowl}. "${K.does}"`, 1222, 132, 22, '#8a5a34', 'right'); SEATS.forEach((q, i) => { const y = 184 + i * 70; ctx.fillStyle = i % 2 ? '#f3ead6' : '#fbf3e0'; ctx.fillRect(470, y - 30, 766, 66); text(KITCHENS[q].place.replace('The Little Theater', 'The Theater'), 484, y + 3, 19, '#5a4a7a', 'left'); if (C[q]) { const n = wrap(C[q], 588, 22).length, z = n > 2 ? 19 : 22; para(C[q], 634, y + 4 - (wrap(C[q], 588, z).length - 1) * z * 0.56, 588, z, INK, 'left', 1.12); } else text('Nothing yet.', 634, y + 3, 22, '#b3a083', 'left'); }); if (!can) text(`Win all six votes to accuse someone. You have ${votes()}.`, 456, 662, 25, '#ffe9bd', 'left');
      if (state.sure) { ctx.fillStyle = 'rgba(18,13,28,.8)'; ctx.fillRect(0, 0, W, H); panel(320, 200, 640, 340, CREAM, { r: 20 }); text(`Accuse ${K.name}?`, 640, 262, 36, INK, 'center', DISPLAY); para('They leave the table. You take their chair, their kitchen, and whatever comes next.', 640, 326, 540, 26, INK, 'center'); } this.buttons().forEach(drawButton);
    },
  },
  kfinal: {
    buttons() { return [{ x: 300, y: 610, w: 330, h: 76, label: 'Keep cooking', sub: 'the seat is yours', size: 24, act() { enter(leg.seat); } }, { x: 650, y: 610, w: 330, h: 76, label: 'Accuse someone else', sub: 'follow another path', size: 19, f: RED, act() { otherPath(); } }]; },
    update(dt) { state.t += dt; music('legion'); runButtons(this.buttons()); },
    draw() { const K = KITCHENS[leg.seat], sum = f => SEATS.reduce((a, q) => a + (leg.k[q] ? leg.k[q][f] : 0), 0); ART.draw(ctx, 'room_' + leg.seat, 0, 0, { ax: 0, ay: 0 }); ctx.fillStyle = 'rgba(18,13,28,.6)'; ctx.fillRect(0, 0, W, H); outlined('Chapter 2 complete', 640, 92, 60, GOLD, INK, 14); text(`${K.place} is yours. ${K.does}`, 640, 158, 29, '#ffe9bd'); panel(390, 206, 500, 366, '#fffaf0', { r: 14 }); text('The Legion of Bowls', 640, 246, 27, '#5a4a7a', 'center', DISPLAY); [['Keeper', leg.player], ['Seat taken from', K.name], ['Bowls served', sum('served')], ['Perfect bowls', sum('perfect')], ['Money earned', money(Math.round(sum('earned')))], ['Tests it took', 6 + sum('tries')]].forEach(([a, b], i) => { text(a, 422, 300 + i * 42, 26, '#8a5a34', 'left'); text(b, 858, 300 + i * 42, 26, INK, 'right'); }); this.buttons().forEach(drawButton); person(leg.seat, 'happy', 170, 724, 0.95); person('dev', 'happy', 1110, 724, 0.95); },
  },
});
function star(x, y, r, on) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = on ? GOLD : '#e3d8c2'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke(); }
function accuse(id) { leg.seat = id; leg.ended = false; leg.k[id].day = KDAYS + 1; legSave(); state.kid = id; startStory(id + 'accused', () => enter(id)); }
function otherPath() { leg.seat = null; leg.ended = false; legSave(); state.pick = null; state.meta = { ...newMeta(), player: leg.player, shop: leg.shop }; startStory('council', () => go('accuse')); } // every kitchen keeps its upgrades

// ==== Start: ?legion=dot&day=6&card=candle opens that day; ?legion=table, accuse or path as well =======
boot();
{ const q = params.get('legion'), day = Number(params.get('day')); if (q) {
  leg = newLeg('Sage Romero', 'Leaf It to Me'); leg.opened = true; const whole = q === 'accuse' || q === 'path' || q === 'final'; if (whole) for (const id of SEATS) { leg.k[id] = { day: KDAYS, money: 200, up: {}, served: 60, perfect: 41, earned: 900, tries: 0, won: true, told: {}, pots: null, known: {}, perks: {} }; for (const key in STORY) if (STORY[key].kid === id) for (const l of STORY[key].lines) if (l[0] === 'clue') (leg.clues[l[1]] = leg.clues[l[1]] || {})[id] = l[2]; }
  const id = params.get('id') || 'cobb'; if (q === 'open') { leg.opened = false; startLegionNow(); } else if (q === 'table' || q === 'accuse') { scene = q; } else if (q === 'path' || q === 'final') { leg.seat = id; leg.k[id].day = KDAYS + (day || 1); state.kid = id; state.meta = leg.k[id]; Object.assign(state.meta, { player: leg.player, shop: leg.shop }); if (q === 'final') scene = 'kfinal'; else enterNow(id); }
  else if (KITCHENS[q]) { state.kid = q; state.meta = leg.k[q] = { day: clamp(day || 1, 1, KDAYS), money: 200, up: {}, served: 0, perfect: 0, earned: 0, tries: 0, won: false, told: {}, pots: null, known: {}, perks: {}, player: leg.player, shop: leg.shop }; if (params.get('scene') === 'story') startStory(params.get('id') || q + state.meta.day, kpick); else if (params.get('scene') === 'cards') kpick(); else kstart(params.get('card')); }
} }
function startLegionNow() { state.meta = { ...newMeta(), player: leg.player, shop: leg.shop }; startStory('open', () => { leg.opened = true; go('table'); }); }
function enterNow(id) { state.dev = newDev(); kmorning(); }
run();

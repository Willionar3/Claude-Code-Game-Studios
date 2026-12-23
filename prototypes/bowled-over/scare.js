// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does the game turning on you, once, make Dev's files worth finding?
// Date: 2026-12-23
// What happens after you press send: the reveal, one corrupted day, the fight in three rounds, and what is
// left after it. Win, and Dev is gone from Chapter 1. Lose, and you do his job for a whole chapter, and then
// the game starts from nothing. The fight is in fight.js and the job in job.js. Words are in data4.js, tuning in
// config.js. Loaded after everything else: it wraps what is already there.
'use strict';

// ==== Where you are in it: folder().fate, kept beside the files ============================================
const TRYSCARE = params.get('scare'), fate = () => folder().fate || '', DARKS = ['day', 'r1', 'r2', 'r3'];
const deal = () => folder().deal || (folder().deal = {}); // what the bad day and the fight remember
function setFate(f, more = {}) { const k = folder(); k.fate = f; k.deal = { ...deal(), ...more }; keepFolder(); }
if (TRYSCARE) { kept = { at: Object.fromEntries(Object.keys(HIDES).filter(k => k !== 'quit2').map((k, i) => [k, i + 1])), deal: { player: 'Sage Romero', shop: 'Leaf It to Me', strong: Number(params.get('strong') || 0.4), woke: 3 } }; keepFolder = () => { }; save = () => { }; } // opened from the address: never touches the real save
const isScare = () => mode === 'scare', isJob = () => mode === 'job', strong = () => deal().strong || 0;
function dealMeta(day) { const d = deal(); return { ...newMeta(), player: d.player || 'Sage Romero', shop: d.shop || 'Leaf It to Me', day, told: { cat: 1, pour: 1, toss: 1, grill: 1, tap: 1 }, taught: true }; }
function eraseAll() { for (const k of [SAVE, LSAVE, FSAVE]) if (!TRYSCARE) try { localStorage.removeItem(k); } catch (e) { /* nothing saved */ } kept = null; leg = null; mode = ''; reset(); }

// ==== Looks: squares of missing texture, pixel smiles, a face with pieces gone, a picture that slips ========
const PINK = '#ff00dc', DARKINK = '#0a0a0a';
function checks(c, x, y, w, h, u = 16) { for (let i = 0; i < w / u; i++) for (let j = 0; j < h / u; j++) { c.fillStyle = (i + j) % 2 ? PINK : DARKINK; c.fillRect(x + i * u, y + j * u, Math.min(u, w - i * u), Math.min(u, h - j * u)); } }
const FACES = { gran: [150, 200, 10], kid: [150, 265, 10], rabbit: [150, 200, 9], suit: [150, 182, 7], punk: [150, 205, 9], farmer: [150, 205, 9], teen: [150, 205, 9], beard: [150, 195, 8], gym: [150, 185, 8], influ: [150, 200, 8] };
for (const id in FACES) for (const m of ART.MOODS) ART.defs[`${id}~_${m}`] = { w: 300, h: 380, note: '', fn: (p, c) => { c.drawImage(ART.get(`${id}_${m}`), 0, 0, 300, 380); const [x, y, u] = FACES[id]; ART.smile(c, x, y, u); } }; // someone who has eaten his food
const CODE = ['if(player.leaves)', '  return false;', 'trays.fill();', 'smile=1;smile=1;', 'let me out', 'undefined', 'stay(stay);'], GONE = 12;
function goneFace(c, mood, n) { // n of GONE pieces are missing, from the right
  const miss = n / GONE; c.drawImage(ART.get('notdev_' + mood), 0, 0, 300, 380); if (!n) return; const u = 9, edge = j => 252 - miss * 176 + ((j * 37) % 5 - 2) * u * 0.9; c.globalCompositeOperation = 'source-atop';
  for (let j = 2; j < 34; j++) for (let i = 0; i < 34; i++) { const x = i * u, y = j * u, low = y > 250 && miss < 0.7; if (x < edge(j) || low || y < 60) continue; const q = (i * 7 + j * 13) % 11; c.fillStyle = q < 2 ? PINK : q < 4 ? DARKINK : '#10131f'; c.fillRect(x, y, u + 0.4, u + 0.4); }
  c.fillStyle = '#6dff9a'; c.font = '7px monospace'; c.textAlign = 'left'; for (let j = 0; j < 20; j++) { const y = 68 + j * 9.2, x = edge(Math.round(y / u)) + 9; c.fillText(CODE[j % 7].slice(0, Math.max(0, Math.floor((248 - x) / 4.2))), x, y); } c.globalCompositeOperation = 'source-over';
  for (let i = 0; i < n + 3; i++) { c.fillStyle = i % 3 ? '#e0a878' : i % 2 ? PINK : '#2c2733'; c.fillRect(246 + (i * 31) % 46, 70 + (i * 47) % 150, u * (0.6 + i % 3 * 0.25), u * (0.6 + i % 3 * 0.25)); }
}
for (let n = 0; n <= GONE; n++) for (const m of ART.MOODS) ART.defs[`notdev~${n}_${m}`] = { w: 300, h: 380, note: '', fn: (p, c) => goneFace(c, m, n) };
const bigs = {}; // the giant and the lunge are drawn sharper
function bigFace(mood, n, x, y, s, rot = 0) { const id = `${mood}${n}/${ART.loaded}`; if (!bigs[id]) { const cv = bigs[id] = document.createElement('canvas'); cv.width = 750; cv.height = 950; const c = cv.getContext('2d'); c.scale(2.5, 2.5); goneFace(c, mood, n); } ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(bigs[id], -150 * s, -380 * s, 300 * s, 380 * s); ctx.restore(); }
const lost = () => clamp(Math.round((state.fight ? state.fight.gone : 0.12) * GONE), 0, GONE);
{ const was = person; person = function (id, mood, x, y, s, o = {}) {
  if (isScare()) { if (id === 'dev') id = 'notdev'; if (FACES[id] && !o.awake && !(state.woken && state.woken.includes(id))) id += '~'; }
  if (id === 'notdev') id = `notdev~${lost()}`; return was(id, mood, x, y, s, o);
}; }
// The picture slips sideways for a fifth of a second every few seconds. Nothing here flashes
const scanned = () => mini('scan', W, H, c => { c.fillStyle = 'rgba(0,0,0,.13)'; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1.5); });
const slipCv = document.createElement('canvas');
const ZONES = { all: [[0, 48, 1280, 600]], shop: [[16, 60, 170, 330], [560, 400, 320, 130], [960, 60, 280, 60]], kitchen: [[0, 270, 110, 330], [512, 390, 80, 200]], last: [[16, 60, 150, 330], [1216, 60, 60, 280]], none: [] }; // where squares may appear: never over words
function glitch(k = 1, tint = 0.16, zone = 'all') {
  ctx.fillStyle = `rgba(26,0,48,${tint * k})`; ctx.fillRect(0, 0, W, H); const T = Math.floor(state.t / 5), n = Math.round(5 * k);
  const Z = ZONES[zone]; if (Z.length) for (let i = 0; i < n; i++) { const h = i * 13.7 + Math.floor((state.t + i * 1.1) / 5) * 3.1, [zx, zy, zw, zh] = Z[Math.floor(hash01(h + 7) * Z.length)], w = 32 * (1 + Math.floor(hash01(h) * 3)), x = zx + Math.floor(hash01(h + 1) * zw / 16) * 16, y = zy + Math.floor(hash01(h + 2) * zh / 16) * 16; checks(ctx, x, y, Math.min(w, Math.max(32, zx + zw - x)), 32 * (1 + Math.floor(hash01(h + 3) * 2))); }
  const q = state.t % 3.4; if (q < 0.22 && k > 0.3) { slipCv.width = canvas.width; slipCv.height = canvas.height; slipCv.getContext('2d').drawImage(canvas, 0, 0); for (let i = 0; i < 4; i++) { const h = T * 7 + Math.floor(state.t / 3.4) * 5 + i, y = hash01(h) * 640 + 40, hh = 10 + hash01(h + 9) * 26, d = (hash01(h + 5) - 0.5) * 110; ctx.drawImage(slipCv, 0, y / H * canvas.height, canvas.width, hh / H * canvas.height, d, y, W, hh); } }
  ctx.drawImage(scanned(), 0, 0, W, H);
}
// A jump scare: he is suddenly very close. One cut and a slow lurch: shaking a face this big flickers its eyes, so it does not shake
let boo = null;
function jump(mood = 'happy') { boo = { t: 0, mood, n: lost() }; tone(1400, 0.5, 'sawtooth', 0.35, 300); tone(1330, 0.5, 'square', 0.2, 260); tone(58, 1, 'sine', 0.6, 34); noise(0.6, 1800, 0.55); }
{ const was = drawFrame; drawFrame = function () { was(); if (boo) { const b = boo, p = clamp(b.t / 0.16, 0, 1), a = clamp((0.95 - b.t) / 0.25, 0, 1), s = 1.6 + p * 3.1; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#05020a'; ctx.fillRect(0, 0, W, H); bigFace(b.mood, b.n, 640, 360 + 186 * s, s + b.t * 0.5, Math.sin(b.t * 4) * 0.035); ctx.drawImage(scanned(), 0, 0, W, H); ctx.restore(); } }; }
{ const was = step; step = function () { if (boo && (boo.t += STEP) > 0.95) boo = null; if (boo && boo.t < 0.7) { clicks = []; strokes = []; if (state) state.t += STEP; return; } was(); }; }
SONGS.scare = { bpm: 58, bass: [0, 0, 1, 0], root: [55, 55, 51.9, 58.3], tune: [12, -1, -1, 13, -1, -1, -1, -1, 6, -1, -1, -1, -1, -1, 5, -1] };
SONGS.brawl = { bpm: 126, bass: [0, 1, 0, 6], root: [55, 55, 58.3, 51.9], tune: [12, -1, 13, -1, 12, -1, 6, -1, 12, 13, -1, 18, -1, 6, -1, -1] };
{ const was = music; music = function (n) { was(isScare() && n !== 'brawl' ? 'scare' : n); }; }

// ==== Send, and what comes out ===============================================================================
Object.assign(scenes, {
  send: {
    buttons() { return [{ x: 372, y: 440, w: 250, h: 76, label: 'Send it', size: 25, f: GREEN, act() { const s = loadSave(), l = legLoad(), m = s ? s.meta : l ? l.leg : newMeta(); setFate('day', { player: m.player, shop: m.shop, broke: 0 }); go('reveal'); state.t = 0; } }, { x: 658, y: 440, w: 250, h: 76, label: 'Not yet', size: 25, f: '#6b4a38', act() { sfx.tap(); go('folder'); } }]; },
    update(dt) { state.t += dt; runButtons(this.buttons()); },
    draw() { ctx.fillStyle = '#2b3350'; ctx.fillRect(0, 0, W, H); dust(); windowBox(300, 180, 680, 370, 'unsent_message.txt'); text('Send this message?', 640, 282, 34, '#26304f', 'center', DISPLAY); para('You cannot take it back. Your saved games are in this folder too.', 640, 344, 520, 27, '#26304f', 'center'); this.buttons().forEach(drawButton); },
  },
  reveal: { // the message, then the title screen you know, and then not
    buttons: () => [], enter() { },
    update(dt) {
      const a = state.t, b = state.t += dt, at = (q, fn) => { if (a < q && b >= q) fn(); }; for (let i = 0; i < 9; i++) at(0.3 + i * 0.28, () => tone(700, 0.04, 'square', 0.05)); at(3.2, () => { tone(110, 0.8, 'sine', 0.4, 40); mode = 'scare'; }); at(5.2, () => sfx.bell()); at(8.4, () => { tone(196, 2.6, 'sawtooth', 0.05, 185); tone(65, 3, 'sine', 0.4, 58); }); at(12.6, jump);
      if (b > 5.2 && b < 8.4) { mode = ''; music('shop'); mode = 'scare'; } if (b > 13.6) { clicks = []; startScare(); }
    },
    draw() {
      const t = state.t; if (t < 5) { ctx.fillStyle = '#2b3350'; ctx.fillRect(0, 0, W, H); if (t < 3.2) { dust(); windowBox(300, 220, 680, 230, 'unsent_message.txt'); const p = Math.min(1.09, t / 2.6); text(p < 1 ? 'Sending...' : 'Sent.', 640, 310, 32, '#26304f', 'center', DISPLAY); ctx.fillStyle = '#c4cce4'; ctx.fillRect(360, 350, 560, 34); ctx.fillStyle = '#4b63b8'; ctx.fillRect(360, 350, 560 * p, 34); text(p < 1 ? 'To: ' : 'To: whoever is there', 640, 414, 22, '#6b769c'); } else { ctx.fillStyle = '#05020a'; ctx.fillRect(0, 0, W, H); if (t > 3.9) text('Thank you.', 640, 360, 30, '#8b86a0'); } return; }
      const q = clamp((t - 7.4) / 5, 0, 1), z = 1 + q * q * 0.5, turned = t > 8.4; ctx.save(); ctx.translate(250, 420); ctx.scale(z, z); ctx.translate(-250, -420); backdrop('bg_street'); person('crispin', 'mad', 1040, 724, 0.92, { id: 3 }); if (turned) person('notdev', t > 10.6 ? 'happy' : 'ok', 250, 724, 0.92, {}); else { mode = ''; person('dev', 'ok', 250, 724, 0.92, { id: 1 }); mode = 'scare'; }
      ctx.save(); ctx.translate(640, 150); ctx.rotate(-0.035); if (turned) outlined('STAY', 46, 10, 130, '#ff9df2', INK, 24); else { outlined('BOWLED', -8, -44, 104, '#fff3d0', INK, 24); outlined('OVER', 46, 52, 104, GOLD, INK, 24); } ctx.restore(); ctx.restore(); if (turned) { ctx.fillStyle = `rgba(8,2,20,${q * 0.5})`; ctx.fillRect(0, 0, W, H); if (t > 9.4) { panel(470, 420, 470, 84, CREAM, { r: 18, tail: 'left' }); text(t > 11 ? 'I thought you would never press it.' : 'You let me out.', 705, 462, 28, INK); } glitch(q, 0.2); }
    },
  },
  erase: {
    buttons() { return [{ x: 380, y: 410, w: 250, h: 76, label: 'Keep it', size: 25, act() { go('title'); } }, { x: 650, y: 410, w: 250, h: 76, label: 'Start over', size: 25, f: RED, act() { eraseAll(); go('title'); sfx.buy(); } }]; },
    update(dt) { state.t += dt; runButtons(this.buttons()); },
    draw() { backdrop('bg_street'); ctx.fillStyle = 'rgba(26,20,48,.6)'; ctx.fillRect(0, 0, W, H); panel(330, 230, 620, 290, CREAM, { r: 20 }); text('Start the whole game over?', 640, 290, 30, INK, 'center', DISPLAY); text('Both chapters and every file you found. All of it.', 640, 350, 25, INK); this.buttons().forEach(drawButton); },
  },
});
{ const T = scenes.title, wasB = T.buttons, wasD = T.draw;
  const again = l => { l.push({ x: 1040, y: 18, w: 222, h: 52, label: 'Start it all over', size: 15, f: '#6b4a38', act() { sfx.tap(); go('erase'); } }); return l; };
  T.buttons = function () {
    const f = fate(); if (DARKS.includes(f)) return again([{ x: 509, y: 540, w: 262, h: 70, label: 'Continue', sub: f === 'day' ? 'he is waiting' : `round ${f[1]}`, size: 25, act: resumeFate }]);
    if (f === 'job') return again([{ x: 509, y: 540, w: 262, h: 70, label: 'Continue', sub: job().day > LAST_DAY ? 'his cook-off' : `your shift, day ${job().day}`, size: 25, act: resumeFate }]);
    const l = wasB.call(T); if (f === 'won') { l.splice(l.findIndex(b => b.y === 18), 1); l.push({ x: 1040, y: 18, w: 222, h: 52, label: 'thank_you.txt', size: 16, f: '#4b63b8', act() { sfx.tap(); go('thanks'); } }); } return l;
  };
  T.draw = function () {
    const f = fate(); mode = ''; if (!f || f === 'won') return wasD.call(T); if (f === 'job') { backdrop('bg_street'); person('you', 'ok', 190, 724, 0.62, {}); person('dev', 'happy', 400, 724, 0.98, { id: 1 }); person('crispin', 'mad', 1040, 724, 0.92, { id: 3 }); ART.draw(ctx, 'logo_bowl', 700, 520, { s: 0.7 }); ctx.save(); ctx.translate(640, 150); ctx.rotate(-0.035); outlined('BOWLED', -8, -44, 104, '#fff3d0', INK, 24); outlined('OVER', 46, 52, 104, GOLD, INK, 24); ctx.restore(); ctx.fillStyle = 'rgba(47,28,20,.78)'; ctx.fillRect(0, 670, W, 50); text(`Chapter 1: ${deal().player || 'You'} holds the street against MegaLeaf, with some help.`, 640, 696, 23, '#fff3d0'); T.buttons().forEach(drawButton); return; }
    mode = 'scare'; backdrop('bg_street'); person('notdev', 'ok', 640, 740, 1.6, {}); ctx.fillStyle = 'rgba(8,2,20,.34)'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(640, 130); ctx.rotate(-0.035); outlined('STAY', 0, 0, 140, '#ff9df2', INK, 24); ctx.restore(); glitch(1); T.buttons().forEach(drawButton); mode = '';
  };
}
scenes.thanks = { buttons: () => [{ x: 370, y: 600, w: 240, h: 66, label: 'Close', size: 23, f: '#4b63b8', act() { sfx.tap(); go('title'); } }, { x: 640, y: 600, w: 270, h: 66, label: 'Start it all over', size: 19, f: '#6b4a38', act() { sfx.tap(); go('erase'); } }], update(dt) { state.t += dt; runButtons(this.buttons()); }, draw() { ctx.fillStyle = '#2b3350'; ctx.fillRect(0, 0, W, H); dust(); windowBox(250, 90, 780, 480, 'thank_you.txt'); let y = 178; for (const l of ['I was scared of my own game for four years. Then you walked in and threw a tomato at it.', 'There is nobody in the trays any more. I looked.', 'The cat can stay. Close this bug: works as intended.', 'Dev']) y += para(l, 290, y, 700, 27, '#26304f', 'left', 1.22) * 33 + 16; this.buttons().forEach(drawButton); } };
function resumeFate() { sfx.buy(); const f = fate(); if (f === 'day') return startScare(); if (f === 'job') return jobMorning(); startFight(Number(f[1])); }

// ==== One corrupted day. A tray is all his or all yours ========================================================
function startScare() { reset(); mode = 'scare'; state.meta = dealMeta(11); startStory('scare0', startDay); } // day 11 has nine things in the trays, and no trick from MegaLeaf
const hisTray = k => !ING[k].meat && state.his && state.his[k] && state.trays[k] > 0, inBowlHis = () => state.bowl.length ? state.src.slice(0, state.bowl.length) : [];
const mostlyHis = () => { const l = state.bowl.map((k, i) => ING[k].bottle ? null : inBowlHis()[i]).filter(v => v !== null); return l.filter(Boolean).length > l.length / 2; };
const darkLine = (pool, i = '') => pick(DARK[pool] || DARK.idle).replace(/\{i\}/g, i.toLowerCase());
{ const was = startDay; startDay = function () {
  if (mode === 'won') { was(); for (const k in state.trays) state.trays[k] = 0; state.dev.away = true; state.dev.sayT = 0; state.day.arrive = state.day.arrive.map(t => t + tune.alone_prep); state.day.len += tune.alone_prep; setView('kitchen'); return; }
  was(); if (!isScare()) return; Object.assign(state, { his: {}, src: [], woken: [], fedN: 0, ownN: 0, looks: 0, fight: null }); for (const k in state.trays) if (ING[k].meat) state.trays[k] = 0; else state.his[k] = true;
  const n = tune.scare_customers, len = tune.scare_day; Object.assign(state.day, { len, total: n, visits: {}, arrive: Array.from({ length: n }, (_, i) => i ? len * (0.05 + 0.85 * (i + rng() * 0.4) / n) : 0.6) }); sayText(DARK.open[0], 5); state.cat.t = 5;
}; }
{ const was = addCustomer; addCustomer = function (over) {
  const c = was(over); if (mode === 'won' && !state.cook) c.max *= tune.alone_wait; if (!isScare()) return c; c.max *= tune.scare_patience; if (c.order.t) return c; // riddles stay as they are
  const list = listOf(c.order.r).replace(/^./, q => q.toUpperCase()); if (c.order.name) { c.order.t = undefined; c.order.name = ''; } c.words = `${DARK.hello[c.who] || 'I am here. I am always here.'} ${list}, please.`; return c;
}; }
{ const was = addToBowl; addToBowl = function (k) { const n = state.bowl.length, mine = !(state.his && state.his[k]); was(k); if (isScare() && state.bowl.length > n && !ING[k].bottle) { if (!n) state.src = []; state.src[n] = !mine; mine ? state.ownN++ : state.fedN++; } }; }
{ const was = openRefill; openRefill = function (k) { if (isScare() && !ING[k].meat && hisTray(k)) { state.popup = { k }; return sfx.tap(); } was(k); }; }
{ const was = startChop; startChop = function (k) { if (isScare() && hisTray(k)) { state.trays[k] = 0; for (let i = 0; i < 7; i++) state.fx.push({ kind: 'art', name: 'piece_' + k, x: trayAt(k)[0], y: trayAt(k)[1], vx: (rng() - 0.5) * 500, vy: -260 - rng() * 260, s: 0.5, t: 0.8, life: 0.8 }); noise(0.3, 500, 0.4); sayText(darkLine('thrown'), 4); } if (isScare()) { state.his[k] = false; const j = state.dev.job; if (j && j.k === k) state.dev.job = null; } was(k); }; }
{ const was = devNext; devNext = function () { return isScare() ? traysNow().filter(k => !ING[k].meat && state.trays[k] < cap(k) && (state.his[k] || !state.trays[k]) && !(state.chop && state.chop.k === k)).sort((a, b) => state.trays[a] - state.trays[b])[0] : was(); }; }
{ const was = updateDev; updateDev = function (dt) { if (!isScare()) return was(dt); const n = { ...state.trays }; was(dt); for (const k in n) if (state.trays[k] > n[k]) { state.his[k] = true; if (state.chop && state.chop.k === k) state.chop = null; } }; }
{ const was = say; say = function (pool, i = '', o = {}) { if (isJob()) return jobSays(pool, i); if (!isScare()) return was(pool, i, o); if (state.dev.queue.length || (o.now === false && state.dev.sayT > 0) || !DARK[pool] && rng() < 0.6) return; state.dev.say = darkLine(pool, i); state.dev.sayT = 4.4; state.dev.quiet = 0; }; }
{ const was = meetRecipe; meetRecipe = b => isScare() || isJob() ? null : was(b); }
{ const was = serve; serve = function () {
  if (!isScare() || state.cook) return was(); const c = state.line[0], his = mostlyHis(), n = state.day.perfect + state.day.ok; if (!c || !c.ready || !state.bowl.length) return was(); was(); const good = state.day.perfect + state.day.ok > n; state.sit = state.sit.filter(s => s.who !== c.who || s.stay);
  if (!good) c.quip = pick(DARK.mad); else if (his) { c.quip = pick(DARK.fed); c.mood = 'ok'; stayHere(c); say('perfect'); } else { state.woken.push(c.who); c.mood = 'happy'; c.quip = DARK.woke[c.who] || 'Where am I? I have to go.'; float(c.x, 200, 'Woke up!', '#b9e58c', 34); sfx.win(); sayText(darkLine('woken'), 5); }
}; }
function stayHere(c) { if (!FACES[c.who] || state.sit.some(s => s.who === c.who)) return; const i = CHAIRS.findIndex((_, q) => !sitter(q)); if (i >= 0) state.sit.push({ who: c.who, chair: i, id: 20 + i, t: 9999, in: -1.1, bowl: [...c.bowl], said: '', saidT: 0, stay: true }); }
{ const was = updateTables; updateTables = function (dt) { if (isScare()) { for (const s of state.sit) { s.in += dt; s.saidT = Math.max(0, s.saidT - dt); } return; } was(dt); }; }
{ const was = greet; greet = function (s) { if (!isScare()) return was(s); s.said = DARK.hello[s.who]; s.saidT = 3.2; tone(90, 0.3, 'sine', 0.3, 70); }; }
{ const was = setView; setView = function (v) { const from = state.view; was(v); if (isScare() && from === 'kitchen' && v === 'shop' && !state.cook && ++state.looks === 4) jump(); }; }
{ const was = sendDev; sendDev = function (kind, k) { const ok = was(kind, k); if (ok && isScare() && kind === 'peek') state.fedN += 3; return ok; }; } // you let him help
{ const was = trick; trick = id => isJob() ? id === 'heist' && was(id) : mode === 'won' && id === 'poach' ? false : was(id); }
{ const was = endDay; endDay = function () { if (!isScare()) return was(); const s = clamp(state.fedN / Math.max(1, state.fedN + state.ownN), 0, 1); setFate('r1', { strong: s, woke: state.woken.length, broke: 0 }); startStory('scare1', () => startFight(1)); }; }
{ const was = startStory; startStory = function (id, next) { was(mode === 'won' && STORY['won' + id] ? 'won' + id : id, next); if (typeof STORY[state.story.id].lines === 'function' && /^(scare|job)/.test(state.story.id)) state.story.lines = STORY[state.story.id].lines({ ...deal(), ...(deal().job || {}) }); }; }
{ const was = drawTrays; drawTrays = function (hint) { was(hint); if (!isScare()) return; for (const k of traysNow()) if (hisTray(k)) { const b = cell(k); ctx.save(); ctx.globalAlpha = 0.5; checks(ctx, b.x + 12, b.y + 13, 24, 24, 8); checks(ctx, b.x + 90, b.y + 89, 24, 24, 8); ctx.restore(); panel(b.x + 4, b.y + 122, 118, 34, '#2b1238', { r: 9, ink: 3 }); text(ING[k].name, b.x + 63, b.y + 139, 21, '#ff9df2'); ART.smile(ctx, b.x + 106, b.y + 17, 3.4); } }; }
{ const was = drawDev; drawDev = function () { if (mode !== 'won' || !state.dev.away) return was(); ctx.save(); ctx.translate(1120, 650); ctx.rotate(-0.05); panel(-110, -62, 220, 124, '#ffe98a', { r: 4 }); para('At my day job. You have got this. Thank you. Dev', -92, -36, 188, 24, INK); ctx.restore(); }; }
{ const was = drawDevCard; drawDevCard = function () { if (mode !== 'won' || !state.dev.away) return was(); panel(617, 549, 320, 158, '#e9d2a4', { sh: '#c9ab74' }); para(state.day.n ? 'Nobody refills these but you.' : `You have ${Math.max(0, Math.ceil(state.day.arrive[0] - state.day.t))} seconds before the doors open. Fill what you can.`, 637, 593, 280, 24, INK); }; }
{ const P = scenes.play, wasB = P.buttons, wasD = P.draw;
  P.buttons = function () { let l = wasB.call(P); if (!isScare()) return l; l = l.filter(b => !['Dev, taste', 'Book'].includes(b.label)); for (const b of l) if (b.label === "I'll chop" && hisTray(state.popup.k)) { b.label = 'Throw it out'; b.size = 21; b.sub = 'and chop my own'; } else if (b.label === 'Dev, do this' || b.label === 'Dev is on it') { b.label = 'Let him help'; b.off = state.trays[state.popup.k] >= cap(state.popup.k); b.f = '#7a2a6a'; } return l; };
  P.draw = function () { wasD.call(P); if (isScare()) { const p = clamp(state.day.t / state.day.len, 0, 1); ctx.fillStyle = '#3a2219'; ctx.fillRect(12, 4, 112, 36); text('Day 1461', 16, 22, 21, '#ff9df2', 'left', DISPLAY); glitch(0.5 + p * 0.9, inKitchen() ? 0.1 : 0.22, state.slide > 0 || state.popup ? 'none' : state.view); } };
}
function applyWon() { // with nobody to update, two upgrades do something else
  const on = mode === 'won', a = UPGRADES.find(u => u.id === 'dev'), b = UPGRADES.find(u => u.id === 'auto'); if (!a.old) { a.old = { ...a }; b.old = { ...b }; } Object.assign(a, a.old, on ? { art: 'lamp_plain', name: 'Earlier mornings', what: '8 more seconds to prep', gripe: ['You get up at five now? For lettuce?', 'I moved the sun a little. For you.', 'It is technically still yesterday when you start.'] } : {}); Object.assign(b, b.old, on ? { what: 'Chop 1 more portion an item', gripe: ['A bigger board. I would have wanted a bigger board.'] } : {});
}
{ const was = scenes.night.buttons; scenes.night.buttons = function () { applyWon(); return was.call(scenes.night); }; }
{ const was = openShop; openShop = function () { was(); if (mode === 'won') { const e = up('dev') * 8; state.day.arrive = state.day.arrive.map(t => t + e); state.day.len += e; } }; }
{ const was = morning; morning = function () { if (!mode && fate() === 'won') mode = 'won'; was(); }; }
{ const was = startLegion; startLegion = function () { mode = ''; was(); }; }
{ const was = reset; reset = function () { mode = ''; was(); }; }
{ const was = startCook; startCook = function (r) { was(r); if (mode === 'won' && r === 1) sayText('I took the day off. I would not miss this. Get to the kitchen and stay there!', 6); }; }

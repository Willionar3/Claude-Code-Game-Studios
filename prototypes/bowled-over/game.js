// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is juggling customers and shrinking prep bins fun for 24 days?
// Date: 2026-12-23
// The game. Words and content are in data.js, tuning in config.js, pictures in art.js.
'use strict';

// ---- Built to be checked ----------------------------------------------------------------
const params = new URLSearchParams(location.search);
const tune = new Proxy({}, { get: (_, k) => CONFIG[k].value }); // live: tune.rent is CONFIG.rent.value
const STEP = 1 / 60;            // simulation step in seconds
const W = 1280, H = 720;
const DISPLAY = "'Bowlby One', 'Arial Black', sans-serif", BODY = "'Patrick Hand', 'Comic Sans MS', cursive", MONO = 'ui-monospace, Menlo, Consolas, monospace';
const TITLE = 'Bowled Over', SAVE = 'bowled-over-save';
const clock = window.GAME_CLOCK || { now: () => performance.now() / 1000 };
const INK = ART.INK, CREAM = '#fff6e0', GREEN = '#4f8f3c', TEAL = '#1fa3a3', RED = '#c8402f', GOLD = '#f5bf35';
let seed;
function rng() { // mulberry32; every gameplay random call reads this, never Math.random
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = a => a[Math.floor(rng() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const events = [];

// ---- Screen -----------------------------------------------------------------------------
const canvas = document.getElementById('game'); let ctx = canvas.getContext('2d'); // corrupt.js points it at another sheet for a moment
let ratio = 1;
function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H), r = s * Math.min(2, devicePixelRatio || 1); ratio = Math.max(1, r);
  canvas.width = Math.round(W * r); canvas.height = Math.round(H * r);
  canvas.style.width = Math.round(W * s) + 'px'; canvas.style.height = Math.round(H * s) + 'px';
  canvas.style.marginTop = Math.max(0, Math.floor((innerHeight - H * s) / 2)) + 'px';
  ctx.setTransform(r, 0, 0, r, 0, 0); ctx.imageSmoothingQuality = 'high'; for (const k in panels) delete panels[k];
}
const panels = {};
addEventListener('resize', fit); fit();
function text(s, x, y, size, c, align = 'center', font = BODY) { ctx.fillStyle = c; ctx.font = `${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); }
function outlined(s, x, y, size, c, o = INK, w = 8, align = 'center') { ctx.font = `${size}px ${DISPLAY}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = o; ctx.lineWidth = w; ctx.strokeText(s, x, y); ctx.fillStyle = c; ctx.fillText(s, x, y); }
function wrap(s, w, size, font = BODY) {
  ctx.font = `${size}px ${font}`; const out = []; let l = '';
  for (const word of s.split(' ')) { const t = l ? l + ' ' + word : word; if (ctx.measureText(t).width > w && l) { out.push(l); l = word; } else l = t; }
  out.push(l); return out;
}
function para(s, x, y, w, size, c, align = 'left', lh = 1.18, font = BODY) { const ls = wrap(s, w, size, font); ls.forEach((l, i) => text(l, x, y + i * size * lh, size, c, align, font)); return ls.length; }
// A box in the same wobbly ink as the art, drawn once per size and colour
function panel(x, y, w, h, f = CREAM, { sh, r = 14, tail, key = '', ink = 4 } = {}) {
  w = Math.round(w); h = Math.round(h); const id = [w, h, f, sh, r, tail, key, ink].join(); let cv = panels[id];
  if (!cv) {
    cv = panels[id] = document.createElement('canvas'); cv.width = (w + 80) * ratio; cv.height = (h + 80) * ratio; const c = cv.getContext('2d'); c.scale(ratio, ratio); c.translate(40, 40);
    const p = new ART.Pen(c, ART.hash(id)); let q = ART.rr(0, 0, w, h, r);
    if (tail === 'left') { const i = q.findIndex(a => a[0] < 1); q = q.slice(0, i + 1).concat([[0, h * 0.72], [-26, h * 0.8], [0, h * 0.5]], q.slice(i + 1)); }
    if (tail === 'down') { const i = q.findIndex(a => a[1] > h - 1); q = q.slice(0, i + 1).concat([[w * 0.62, h], [w * 0.56, h + 24], [w * 0.48, h]], q.slice(i + 1)); }
    p.shape(q, { f, sh, d: [0, -6], w: ink });
  }
  ctx.drawImage(cv, x - 40, y - 40, w + 80, h + 80);
}

// ---- Input ------------------------------------------------------------------------------
// Mouse and touch only. The one place that takes keys is the name form, which the page itself handles.
const ptr = { x: 640, y: 360, down: false, touch: false }; let clicks = [], strokes = [];
function at(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
canvas.addEventListener('pointerdown', e => { startAudio(); [ptr.x, ptr.y] = at(e); ptr.down = true; ptr.touch = e.pointerType === 'touch'; clicks.push([ptr.x, ptr.y]); strokes.push([ptr.x, ptr.y, 1]); });
addEventListener('pointermove', e => { for (const q of (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e])) { [ptr.x, ptr.y] = at(q); if (ptr.down) strokes.push([ptr.x, ptr.y, 0]); } });
addEventListener('pointerup', () => { ptr.down = false; }); addEventListener('pointercancel', () => { ptr.down = false; });

// Buttons are lists made from the state, so a click and a drawing always agree.
const inside = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
function runButtons(list) {
  list = [...list, ...fileButtons()]; while (clicks.length) { const [x, y] = clicks.shift(); for (let i = list.length - 1; i >= 0; i--) if (inside(list[i], x, y)) { if (!list[i].off) list[i].act(); clicks = []; return true; } }
  return false;
}
function drawButton(b) {
  if (b.ghost) return; const hot = !b.off && !ptr.touch && inside(b, ptr.x, ptr.y), y = b.y - (hot ? 2 : 0);
  ctx.save(); if (b.off) ctx.globalAlpha = 0.5; panel(b.x, y, b.w, b.h, b.f || GREEN, { sh: b.sh || 'rgba(0,0,0,.28)', r: 14 });
  const c = b.c || '#fff', s = b.size || 24; if (b.sub) { text(b.label, b.x + b.w / 2, y + b.h * 0.38, s, c, 'center', DISPLAY); text(b.sub, b.x + b.w / 2, y + b.h * 0.72, 20, c); } else text(b.label, b.x + b.w / 2, y + b.h / 2 - 1, s, c, 'center', DISPLAY);
  ctx.restore();
}

// ---- Sound: a small band and kitchen noises, all made here --------------------------------
let audio = null, muted = false;
function startAudio() {
  if (!audio) {
    const ac = window.GAME_AUDIO || new (window.AudioContext || window.webkitAudioContext)();
    const out = ac.createGain(); out.gain.value = muted ? 0 : tune.volume; out.connect(ac.destination);
    const nb = ac.createBuffer(1, 11025, 22050), d = nb.getChannelData(0); let n = 1; for (let i = 0; i < d.length; i++) { n = Math.imul(n, 48271) % 2147483647; d[i] = n / 2147483647; }
    audio = { ac, out, nb };
  }
  if (audio.ac.state === 'suspended') audio.ac.resume();
}
function setMuted(m) { muted = m; if (audio) audio.out.gain.value = m ? 0 : tune.volume; }
addEventListener('tune', () => setMuted(muted));
function tone(freq, dur, type = 'square', vol = 0.3, to = freq, wait = 0) {
  if (!audio || muted) return; const t = audio.ac.currentTime + wait, o = audio.ac.createOscillator(), g = audio.ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (to !== freq) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur);
}
function noise(dur, freq, vol = 0.3, wait = 0) {
  if (!audio || muted) return; const t = audio.ac.currentTime + wait, s = audio.ac.createBufferSource(), f = audio.ac.createBiquadFilter(), g = audio.ac.createGain();
  s.buffer = audio.nb; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(f).connect(g).connect(audio.out); s.start(t); s.stop(t + dur);
}
const sfx = {
  chop() { noise(0.07, 2600, 0.5); tone(170, 0.09, 'sine', 0.5, 70); }, clean() { tone(1320, 0.12, 'triangle', 0.16); },
  plop() { tone(330, 0.09, 'sine', 0.35, 180); noise(0.05, 900, 0.2); }, pour() { noise(0.25, 1500, 0.22); tone(520, 0.2, 'sine', 0.12, 260); },
  cash() { tone(880, 0.1, 'triangle', 0.3); tone(1320, 0.25, 'triangle', 0.3, 1320, 0.08); noise(0.06, 5000, 0.2, 0.08); }, ok() { tone(520, 0.14, 'triangle', 0.3); },
  bad() { tone(220, 0.18, 'sawtooth', 0.14, 160); tone(150, 0.3, 'sawtooth', 0.14, 100, 0.16); }, bell() { tone(1568, 0.3, 'sine', 0.14); tone(1245, 0.45, 'sine', 0.14, 1245, 0.12); },
  tap() { tone(600, 0.05, 'triangle', 0.2); }, no() { tone(180, 0.1, 'square', 0.1); }, honk() { tone(240, 0.25, 'sawtooth', 0.14, 220); tone(300, 0.25, 'sawtooth', 0.12, 280); },
  buy() { [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.25, f, i * 0.07)); }, win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.28, f, i * 0.13)); }, lose() { [392, 370, 349, 262].forEach((f, i) => tone(f, 0.4, 'triangle', 0.24, f, i * 0.26)); }, boom() { tone(80, 1.2, 'sine', 0.6, 38); noise(0.7, 180, 0.4); },
};
// 16 steps a bar: a bouncing bass and a plucked tune. The scene picks the mood.
const SONGS = {
  shop: { bpm: 104, bass: [0, 7, 5, 7], root: [130.8, 110, 87.3, 98], tune: [7, -1, 4, -1, 7, 9, -1, 4, 2, -1, 4, -1, 0, -1, -1, -1] },
  rush: { bpm: 132, bass: [0, 7, 12, 7], root: [110, 98, 87.3, 98], tune: [12, -1, 12, 10, 7, -1, 5, 7, 3, -1, 5, -1, 7, -1, 10, -1] },
  legion: { bpm: 66, bass: [0, 0, 7, 6], root: [65.4, 65.4, 61.7, 58.3], tune: [12, -1, -1, -1, 11, -1, -1, -1, 8, -1, -1, -1, 7, -1, -1, -1] },
};
let beat = 0, beatT = 0;
function music(name) {
  const s = SONGS[name]; if (!s) return; beatT -= STEP; if (beatT > 0) return; beatT += 60 / s.bpm / 4;
  const v = tune.music, bar = Math.floor(beat / 16) % 4, i = beat % 16, root = s.root[bar];
  if (i % 4 === 0) tone(root * 2 ** (s.bass[i / 4] / 12), 0.22, 'triangle', 0.4 * v); if (i % 4 === 2 && name !== 'legion') noise(0.03, 7000, 0.12 * v);
  const n = s.tune[i]; if (n >= 0 && !(bar === 3 && i > 8)) tone(root * 4 * 2 ** (n / 12), name === 'legion' ? 0.8 : 0.16, name === 'legion' ? 'sine' : 'square', 0.09 * v); beat++;
}

// ---- State ------------------------------------------------------------------------------
let scene, state, mode = ''; // mode: '' as usual, 'scare', 'won' or 'job' once the ten files are sent (scare.js)
const S = () => state;
function newMeta() { return { day: 1, money: 0, favour: tune.favour_start, player: 'Sage Romero', shop: 'Leaf It to Me', up: {}, heard: 0, served: 0, perfect: 0, earned: 0, tries: 0, favourBack: tune.favour_start, bowl: '', crispin: 0, rabbit: 0, avos: 0, room: false, told: {}, recipes: {}, own: {}, decor: {}, pals: {}, cat: 0 }; }
function reset() { seed = Number(params.get('seed')) || CONFIG.seed; state = { t: 0, gained: '', meta: newMeta(), fx: [] }; }
function save() { try { localStorage.setItem(SAVE, JSON.stringify({ v: 2, seed, meta: state.meta })); } catch (e) { /* a private window: play on without a save */ } }
function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE)); if (!s || !s.meta || !s.meta.day) return null; if (s.v === 1) { const d = s.meta.day; s.meta.day = d > 12 ? LAST_DAY + 1 : d < 3 ? d : d * 2; s.meta.favourBack = s.meta.favour8; } return s; /* v1 had 12 days */ } catch (e) { return null; } }
const up = id => state.meta.up[id] || 0;
const fill = s => s.replace(/\{P\}/g, state.meta.player).replace(/\{S\}/g, state.meta.shop);
const known = (k, d = state.meta.day) => ING[k].day <= d;
const traysNow = () => TRAYS.filter(k => known(k)), bottlesNow = () => BOTTLES.filter(k => known(k));
const cap = k => ING[k].meat ? tune.meat_tray + tune.meat_bonus * up('bins') : tune.tray_size + tune.tray_bonus * up('bins');
const cuts = () => Math.max(2, tune.cuts - up('knife'));
const devTime = () => tune.dev_time * (1 - tune.dev_bonus) ** up('dev');
const isOpen = () => state.meta.day >= OPEN_DAY; // MegaLeaf, across the street
let trick = id => { const t = TRICKS[state.meta.day]; return !!t && !state.cook && (t.id === id || (t.id === 'all' && ['war', 'mascot', 'jingle'].includes(id))); };
const money = n => '$' + (Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0);

function go(name) { scene = name; clicks = []; strokes = []; form(null); }

// ---- Forms: the one place the page itself takes typing --------------------------------------
const formBox = document.getElementById('form'); let formDone = null;
function form(def) {
  formDone = null; formBox.style.display = 'none'; formBox.textContent = ''; if (!def) return;
  const f = document.createElement('form'), h = document.createElement('h2'); h.textContent = def.title; f.append(h); const ins = def.fields.map(([label, value, max]) => { const l = document.createElement('label'), i = document.createElement('input'); l.textContent = label; i.value = value; i.maxLength = max; i.autocomplete = 'off'; l.append(i); f.append(l); return i; });
  const b = document.createElement('button'); b.textContent = def.button; f.append(b); formDone = () => { startAudio(); const v = ins.map((i, n) => i.value.trim() || def.fields[n][1]); form(null); def.done(v); };
  f.addEventListener('submit', e => { e.preventDefault(); if (formDone) formDone(); }); formBox.append(f); formBox.style.display = 'flex'; if (!ptr.touch) { ins[0].focus(); ins[0].select(); }
}

// ---- Dev, who talks ------------------------------------------------------------------------
function say(pool, i = '', { hold = 4.2, now = true } = {}) {
  const d = state.dev; if (!d || (d.away && pool !== 'back') || d.queue.length) return; if (!now && d.sayT > 0) return;
  const a = DEV[pool], n = d.last === a[0] && a.length > 1 ? 1 + Math.floor(rng() * (a.length - 1)) : Math.floor(rng() * a.length); d.last = a[n];
  let s = fill(a[n]).replace(/\{i\}/g, i.toLowerCase()); s = s[0].toUpperCase() + s.slice(1); d.say = s; d.sayT = hold; d.quiet = 0;
}
function sayText(s, hold = 6) { const d = state.dev; if (d.away) return; d.queue = []; d.say = fill(s); d.sayT = hold; d.quiet = 0; }
function sayAll(list, hold = 5) { sayText(list[0], hold); if (!state.dev.away) state.dev.queue = list.slice(1).map(s => [s, hold]); }
function once(id, fn) { const t = state.meta.told; if (!t[id]) { t[id] = 1; fn(); return true; } return false; }

// ---- Starting a day ------------------------------------------------------------------------
function startStory(id, next) { const l = STORY[id].lines; state.story = { id, i: 0, chars: 0, on: 0, off: 0, rest: 0, lips: 0, next, said: null, yes: 0, lines: [...(typeof l === 'function' ? l(state.meta) : l)] }; go('story'); if (id === 'scout') sfx.boom(); }
function morning() {
  const m = state.meta; if (m.day === RETRY_DAY) m.favourBack = Math.max(m.favour, 30);
  if (m.avos >= AVOS.length && !m.room) { m.room = true; save(); return startStory('avocados', morning); }
  if (m.day > LAST_DAY) return startStory('cookoff', () => startCook(1)); startStory(m.day, startDay);
}
// During the day you are in one of two rooms: the shop (customers) or the kitchen (trays and bowl).
const inKitchen = () => state.view === 'kitchen';
function setView(v) { if (state.view === v) return; state.view = v; state.slide = 1; state.fx = []; state.popup = null; state.chop = null; strokes = []; noise(0.12, 700, 0.18); }
const spot = c => state.view === 'kitchen' ? [BOWL.x, 300] : [c.x, 150]; // where a result pops up
function freshDay() {
  state.trays = {}; for (const k of traysNow()) state.trays[k] = 0;
  state.dev = { job: null, kept: {}, wait: null, say: '', sayT: 0, quiet: 0, away: false, last: '', queue: [] };
  state.chop = null; state.popup = null; state.bowl = []; state.line = []; state.leaving = []; state.fx = []; state.cook = null; state.view = 'shop'; state.slide = 0; state.knife = 0; state.side = 0; state.grill = null; state.lamp = 0; state.avoFound = false; state.tapT = 0; newCozy();
  state.day = { t: 0, sales: 0, tips: 0, perfect: 0, ok: 0, bad: 0, walk: 0, stolen: 0, fine: 0, favour0: state.meta.favour, spoiled: 0 };
}
// Every day opens with full trays: Dev filled them before you came in.
function startDay() { freshDay(); for (const k in state.trays) state.trays[k] = trick('heist') && k === 'avocado' ? 0 : cap(k); state.dev.away = trick('poach'); openShop(); }
function dayLength() { return Math.min(tune.day_length_max, tune.day_length + tune.day_length_step * (state.meta.day - 1)); }
function visitsToday(n) { // which place in the line each of the day's visits takes, clear of the stranger's and the inspector's
  const mid = Math.floor(n / 2), taken = {}; for (const v of VISITS[state.meta.day] || []) { let i = clamp(Math.round(n * v.at), 0, n - 1); while (taken[i] || i === mid || i === mid - 2) i = (i + 1) % n; taken[i] = v; } return taken;
}
function openShop() {
  const d = state.meta.day, len = dayLength(); let n = Math.round(tune.customers + tune.customers_step * (d - 1)) + up('sign'); if (trick('coupons')) n += 2;
  const rush = d < 3 ? 0 : trick('coupons') ? 0.8 : tune.rush_share * (isOpen() ? 1 : 0.5), times = []; for (let i = 0; i < n; i++) { const r = i < n * rush; times.push(r ? len * (0.42 + 0.14 * (i / Math.max(1, n * rush))) : len * (0.02 + 0.9 * ((i - n * rush) + rng() * 0.5) / Math.max(1, n - n * rush))); } times.sort((a, b) => a - b); times[0] = 0.4;
  state.day.len = len; state.day.arrive = times; state.day.n = 0; state.day.total = n; state.day.recent = []; state.day.used = []; state.day.visits = visitsToday(n); state.chop = null; state.popup = null; state.mascot = { t: tune.mascot_every * 0.8, on: 0, hits: 0 }; state.jingle = { t: 5, on: 0 };
  state.view = 'shop'; state.slide = 1; if (d === 1) sayText('First customer! Read the order, then press Make it. The food is in the kitchen.', 8); else say('open'); sfx.bell(); go('play');
}

// ---- Orders ---------------------------------------------------------------------------------
const size = r => Object.values(r).reduce((a, b) => a + b, 0);
function listOf(r) { const a = Object.keys(r).map(k => (r[k] > 1 ? 'extra ' : '') + ING[k].name.toLowerCase()); return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]; }
function clearOrder(big) {
  const d = state.meta.day, r = {}, trays = traysNow(), leaf = known('kale') && rng() < 0.4 ? 'kale' : 'lettuce'; if (rng() < 0.9 || big) r[leaf] = 1;
  const rest = trays.filter(k => ING[k].kind !== 'leaf'), n = big ? 3 : 1 + Math.floor(rng() * (d < 3 ? 2 : d < 16 ? 2.6 : 3.2)), meats = rest.filter(k => ING[k].meat), veg = rest.filter(k => !ING[k].meat), fresh = rest.find(k => ING[k].day === d);
  if (fresh && rng() < 0.5) r[fresh] = 1; if (meats.length && !(fresh && r[fresh] && ING[fresh].meat) && rng() < tune.meat_share) r[pick(meats)] = 1; for (let i = 0; i < 20 && Object.keys(r).filter(k => k !== leaf).length < Math.min(n, veg.length); i++) r[pick(veg)] = 1;
  if (rng() < 0.62 || big) r[pick(bottlesNow())] = 1; const solid = Object.keys(r).filter(k => !ING[k].bottle); if (rng() < tune.double_share || size(r) < 2) r[pick(solid)] = 2; return r;
}
function wanted(r) { if (!trick('heist') || !r.avocado) return r; const o = { ...r, cucumber: (r.cucumber || 0) + r.avocado }; delete o.avocado; return o; }
function makeOrder() {
  const d = state.meta.day, D = state.day;
  if (d === 1 && D.n === 0) return { r: { lettuce: 1, tomato: 1, ranch: 1 } }; if (d === 1 && D.n === 1) return { t: RIDDLES[0].t, r: RIDDLES[0].r }; if (d === 1 && D.n === 2) return { r: { lettuce: 1, cucumber: 1, ranch: 1 } };
  if (rng() < tune.riddle_share + tune.riddle_step * (d - 1)) { const l = RIDDLES.filter(q => q.day <= d && d <= (q.until || 99) && !D.used.includes(q.t)); if (l.length) { const newer = l.filter(q => q.day >= d - 2), q = pick(newer.length && rng() < 0.6 ? newer : l); D.used.push(q.t); return { t: q.t, r: q.r }; } }
  return { r: clearOrder() };
}
function hello(who) { // Ms. Park gets more time and Harold a new excuse as the days go by
  if (who === 'rabbit') return EXCUSES[state.meta.rabbit++ % EXCUSES.length]; if (who === 'suit') return pick(suitNow()[1]); return pick(FOLK[who].hello);
}
const suitNow = () => SUIT.filter(q => q[0] <= state.meta.day).pop();
function addCustomer(over) {
  const D = state.day, ids = Object.keys(FOLK), fresh = ids.filter(i => !D.recent.includes(i)), up2 = fresh.filter(i => !state.sit.some(q => q.who === i)); let who = seekFriend(up2) || pick(up2.length ? up2 : fresh); // nobody who is sitting down, if there is anybody else
  if (state.meta.day === 1 && D.n < 3 && !over) who = ['gran', 'kid', 'gym'][D.n]; D.recent.push(who); if (D.recent.length > 6) D.recent.shift();
  const d = state.meta.day, mid = Math.floor(D.total / 2), c = { who, id: D.n, x: -150, patience: 1, mood: 'ok', shown: 0 };
  if (over) Object.assign(c, over); else if (STRANGER[d] && D.n === mid) { const s = STRANGER[d]; c.who = 'stranger'; c.order = { t: s.t, r: s.r, any: s.any, s }; } else if (trick('inspector') && D.n === mid - 2) { c.who = 'inspector'; c.order = { r: clearOrder(true), fine: true }; }
  else if (D.visits && D.visits[D.n]) { const v = D.visits[D.n]; c.who = v.who; c.flip = v.flip; c.order = { r: v.r ? { ...v.r } : clearOrder(), v }; }
  else if (!over && (d > 1 || D.n > 2)) { const g = guestToday(D); if (g) { c.who = g.guest.who; c.guest = g; c.order = { r: clearOrder() }; } else if (!state.cook) c.order = namedOrder(); }
  if (!c.order) c.order = makeOrder(); for (const q of state.sit) if (q.who === c.who) q.t = Math.min(q.t, 0.4); c.hello = c.order.v && c.order.v.say ? c.order.v.say : c.guest ? pick(c.guest.guest.hello) : FOLK[c.who] && !c.order.t ? !state.cook && noticed(c.who) || hello(c.who) : ''; c.words = c.order.t || `${c.who === 'inspector' ? 'Inspection.' : c.hello} ${size(c.order.r) > 1 || c.order.r.lettuce ? '' : 'Just '}${listOf(c.order.r).replace(/^./, q => q.toUpperCase())}${c.who === 'inspector' ? '. Exactly.' : ', please.'}`;
  c.max = Math.max(12, tune.patience - tune.patience_step * (d - 1)) * (1 + tune.bench_bonus * up('bench')) * (d === 1 ? tune.patience_first_day : 1) * (c.order.t ? tune.patience_riddle : 1) * (c.who === 'suit' ? suitNow()[2] : 1); D.n++; state.line.push(c); if (!state.cook) sfx.bell(); return c;
}
function judge(c) {
  const got = {}; for (const k of state.bowl) got[k] = (got[k] || 0) + 1; if (c.order.any) return Object.keys(got).length >= c.order.any ? 1 : 0;
  const w = wanted(c.order.r); let miss = 0; for (const k of new Set([...Object.keys(w), ...Object.keys(got)])) miss += Math.abs((w[k] || 0) - (got[k] || 0)); return clamp(1 - miss / size(w), 0, 1);
}
function favour(n) { const k = trick('reviews') ? 2 : 1; state.meta.favour = clamp(state.meta.favour + n * k, 0, 100); }
function float(x, y, s, c, size = 30) { state.fx.push({ kind: 'text', x, y, s, c, size, t: 1.5, life: 1.5 }); }
function serve() {
  const c = state.line[0]; if (!c || !c.ready || !state.bowl.length) return sfx.no(); if (state.cook) return cookServe(c);
  const right = judge(c), D = state.day, m = state.meta, F = FOLK[c.who] || FOLK.teen, w = wanted(c.order.r), stuff = state.bowl.reduce((a, k) => a + ING[k].price, 0); const made = craft(w); setView('shop'); let pay = (tune.price_base + stuff) * (c.order.name ? 1 + tune.recipe_bonus : 1) * (1 + tune.menu_bonus * up('menu')) * (trick('war') ? tune.war_price : 1), res;
  m.served++;
  if (right >= 0.999) { const tip = tune.tip * c.patience * (1 + tune.sign_tip * up('sign')) * (1 + made.more) * (c.guest ? tune.guest_tip : 1); res = 'perfect'; c.mood = 'happy'; D.perfect++; m.perfect++; D.sales += pay; D.tips += tip; m.money += pay + tip; favour(tune.favour_perfect); float(...spot(c), 'Perfect! +' + money(Math.round(pay + tip)), '#fff3b0'); if (made.best) float(spot(c)[0], spot(c)[1] + 42, 'Beautifully tossed!', '#b9e58c', 24); for (let i = 0; i < 6; i++) state.fx.push({ kind: 'art', name: 'coin', x: c.x + (rng() - 0.5) * 60, y: 560, vx: (rng() - 0.5) * 220, vy: -330 - rng() * 160, s: 0.55, t: 0.9, life: 0.9 }); sfx.cash(); }
  else if (right >= tune.ok_line) { pay *= tune.ok_pay; res = 'ok'; c.mood = 'ok'; D.ok++; D.sales += pay; m.money += pay; favour(tune.favour_ok); float(...spot(c), 'Close. +' + money(Math.round(pay)), '#ffd9a0'); sfx.ok(); }
  else { res = 'bad'; c.mood = 'mad'; D.bad++; favour(-tune.favour_bad); float(...spot(c), 'Wrong bowl!', '#ffb3a5'); sfx.bad(); }
  if (c.order.fine) { if (res === 'perfect') { favour(6); c.quip = 'Regrettably, everything is in order.'; } else { D.fine += tune.fine; m.money = Math.max(0, m.money - tune.fine); c.quip = `That is a ${money(tune.fine)} fine. Good day.`; } }
  else if (c.order.s) { if (res === 'perfect') m.heard++; c.quip = res === 'perfect' ? c.order.s.ok : c.order.s.bad; }
  else if (c.order.v && (res === 'bad' ? c.order.v.bad : c.order.v.ok)) { if (res !== 'bad' && c.who === 'crispin') m.crispin++; c.quip = res === 'bad' ? c.order.v.bad : c.order.v.ok; } else c.quip = pick(res === 'perfect' ? c.guest ? c.guest.guest.happy : made.best && rng() < 0.4 ? TOSSED : F.happy : res === 'ok' ? F.meh : F.mad);
  if (c.flip) sayText(FLIPPED[1], 5); else if (res !== 'perfect' && !c.order.any) sayText('That should have been ' + listOf(w) + '.', 5); else if (rng() < 0.45) say(res); if (res === 'perfect') meetRecipe(state.bowl);
  c.bowl = [...state.bowl]; if (res === 'perfect') sitDown(c); c.out = 1.9; c.dir = 1; state.leaving.push(c); state.line.shift(); state.bowl = [];
  if (m.day === 1 && D.n === 2 && m.served === 2 && !mode) { state.trays.lettuce = 0; sayText('So, I ate the rest of the lettuce. Playtesting. I am refilling it. In a hurry? Tap the empty tray in the kitchen and chop it yourself.', 9); state.dev.job = null; state.dev.kept = {}; }
}
function walkout(c, stolen) { c.mood = 'mad'; c.out = 1.6; c.dir = -1; c.quip = stolen ? 'Ooh, dollar salad!' : "I'm out."; state.leaving.push(c); state.line.splice(state.line.indexOf(c), 1); if (stolen) { state.day.stolen++; favour(-tune.favour_walkout / 2); say('stolen'); } else { state.day.walk++; favour(-tune.favour_walkout); say('walk'); if (c.ready) state.bowl = []; if (inKitchen()) float(BOWL.x, 300, 'They walked out!', '#ffb3a5'); } sfx.bad(); }

// ---- The bowl and the trays ------------------------------------------------------------------
function addToBowl(k) {
  const lim = state.cook && state.cook.round === 3 ? tune.sign_max : 12; if (state.bowl.length >= lim) { sfx.no(); return; }
  if (ING[k].bottle) return pickBottle(k); state.pourer = null; if (trick('heist') && k === 'avocado') { say('heist'); sfx.no(); return; }
  if (state.trays[k] > 0) { state.trays[k]--; state.bowl.push(k); if (state.mix) state.mix.toss *= 0.6; state.fx.push({ kind: 'drop', name: 'piece_' + k, from: trayAt(k), t: 0.18, life: 0.18 }); sfx.plop(); if (state.trays[k] === 0) say('out', ING[k].name, { now: false }); else if (state.trays[k] === 2 && rng() < 0.5) say('low', ING[k].name, { now: false }); } else openRefill(k);
}
function openRefill(k) { if (trick('heist') && k === 'avocado') return say('heist'); if (state.trays[k] >= cap(k)) return sfx.no(); if (ING[k].meat) return state.grill ? tapGrill() : startGrill(k); state.popup = { k }; sfx.tap(); }
const perItem = () => tune.portions + (mode === 'won' ? tune.alone_portions + up('auto') : mode === 'job' ? tune.job_portions : 0); // portions from one item you chop
const devBatch = () => tune.dev_batch + tune.dev_board * up('auto');
// Dev refills without stopping. Sending Dev somewhere else keeps the half-done tray's progress for later, and a peek only pauses it.
function devStart(k) { const d = state.dev, max = devTime(); if (d.job && d.job.kind === 'chop') d.kept[d.job.k] = d.job.t; d.job = { kind: 'chop', k, t: Math.min(max, d.kept[k] || max), max }; delete d.kept[k]; }
function sendDev(kind, k) { const d = state.dev; if (d.away || (d.job && d.job.kind === 'peek')) return false; if (kind === 'chop') devStart(k); else { d.wait = d.job; d.job = { kind, t: tune.peek_time, max: tune.peek_time }; } return true; }
function devNext() { // what the front order still needs and has run out, then whatever is lowest
  const c = state.line[0], need = c && c.ready && !c.order.any ? wanted(c.order.r) : {}, rank = k => state.trays[k] - (need[k] && state.trays[k] < need[k] ? 100 : 0);
  return traysNow().filter(k => !ING[k].meat && state.trays[k] < cap(k) && !(trick('heist') && k === 'avocado') && !(state.chop && state.chop.k === k)).sort((a, b) => rank(a) - rank(b))[0];
}
// The grill holds one piece of meat. It is done after grill_time, and burns grill_hold seconds later.
const grillStage = () => { const g = state.grill; return !g ? 'empty' : g.t < tune.grill_time ? 'raw' : g.t < tune.grill_time + tune.grill_hold ? 'done' : 'burnt'; };
function startGrill(k) { if (state.grill || !known(k)) return sfx.no(); state.grill = { k, t: 0 }; noise(0.9, 5200, 0.3); }
function tapGrill() {
  const g = state.grill, st = grillStage(), [x, y] = [GRILL.x + 112, GRILL.y + 60]; if (!g) return;
  if (st === 'raw') { sfx.no(); return say(rng() < 0.5 ? 'pink' : 'busy', '', { now: false }); } state.grill = null;
  if (st === 'burnt') { noise(0.3, 900, 0.3); float(x, y, 'Charcoal!', '#ffb3a5'); return; }
  const had = state.trays[g.k]; state.trays[g.k] = Math.min(cap(g.k), had + tune.grill_portions); float(x, y, `+${state.trays[g.k] - had} ${ING[g.k].name.toLowerCase()}`, '#fff3b0'); sfx.plop(); sfx.cash();
}
function updateGrill(dt) {
  const g = state.grill; if (!g) return; const was = grillStage(); g.t += dt; const st = grillStage(), name = ING[g.k].name;
  if (st !== was) { if (st === 'done') { sfx.bell(); if (!once('grill', () => sayText(`The ${name.toLowerCase()} is done! Tap the grill before it burns!`, 6))) say('grilled', name, { now: false }); } else { sfx.bad(); noise(0.8, 700, 0.35); say('burnt', name); } }
  if ((g.t * 3 | 0) !== ((g.t - dt) * 3 | 0)) noise(0.25, st === 'burnt' ? 1800 : 5600, inKitchen() ? 0.05 : 0.015);
}
function startChop(k) { state.chop = { k, done: Array(cuts()).fill(false), at: [], clean: 0, out: 0, in: 0.18 }; state.side = 0; state.popup = null; }
const guide = (i, n) => 0.12 + 0.76 * (i + 0.5) / n; // where each dotted line is, along the item
const BOWL = { x: 316, y: 445 }, BOARD = () => ({ x: 304, y: 452, s: 0.9 }); // the board takes the bowl's place on the worktop
const itemX = (b, u) => b.x + (u - 0.5) * 420 * b.s; // u is 0 to 1 along the item
function cutAt(px) {
  const c = state.chop, b = BOARD(); if (!c || c.out > 0) return; const n = c.done.length; let best = -1, bd = 1e9; for (let i = 0; i < n; i++) if (!c.done[i]) { const d = Math.abs(itemX(b, guide(i, n)) - px); if (d < bd) { bd = d; best = i; } } if (best < 0) return;
  c.done[best] = true; state.knife = 0.12; state.knifeX = itemX(b, guide(best, n)); if (bd <= tune.clean_reach) { c.clean++; sfx.clean(); } sfx.chop(); for (let i = 0; i < 3; i++) state.fx.push({ kind: 'art', name: 'piece_' + c.k, x: px, y: b.y, vx: (rng() - 0.5) * 260, vy: -160 - rng() * 140, s: 0.3, t: 0.5, life: 0.5 });
  if (c.done.every(Boolean)) c.out = 0.28;
}
function updateChop(dt) {
  const c = state.chop, b = BOARD(); state.knife = Math.max(0, state.knife - dt); if (!c) { strokes = []; return; } c.in = Math.max(0, c.in - dt);
  for (const [x, y, start] of strokes) { const s = y < b.y - 30 ? -1 : y > b.y + 30 ? 1 : 0; if (start) state.side = 0; if (s && s !== state.side) { if (state.side) { const mx = (x + state.sideX) / 2; if (mx > b.x - 225 && mx < b.x + 225) cutAt(mx); } state.side = s; } if (s) state.sideX = x; } strokes = [];
  if (c.out > 0) { c.out -= dt; if (c.out <= 0) {
    const clean = c.clean === c.done.length, n = perItem() + (clean ? tune.clean_bonus : 0), had = state.trays[c.k]; state.trays[c.k] = Math.min(cap(c.k), had + n); float(b.x, b.y - 90, clean ? `Clean cuts! +${n}` : `+${n}`, clean ? '#fff3b0' : '#fff', 34); if (clean && rng() < 0.2) say('clean', '', { now: false }); sfx.plop();
    if (state.trays[c.k] < cap(c.k)) startChop(c.k); else state.chop = null;
  } }
}
function updateDev(dt) {
  const d = state.dev; d.sayT = Math.max(0, d.sayT - dt); d.quiet += dt; if (d.away) return; if (!d.sayT && d.queue.length) { [d.say, d.sayT] = d.queue.shift(); d.quiet = 0; }
  if (!d.job) { const k = devNext(); if (k) devStart(k); }
  else if ((d.job.t -= dt) <= 0) {
    const j = d.job; d.job = null; if (j.kind === 'chop') { state.trays[j.k] = Math.min(cap(j.k), state.trays[j.k] + devBatch()); if (rng() < 0.1) say('done', ING[j.k].name, { now: false }); if (inKitchen()) sfx.plop(); }
    else { d.job = d.wait; d.wait = null; const c = state.line[0]; if (c && c.ready) { c.peek = true; if (!state.cook) c.patience = Math.max(0.02, c.patience - tune.peek_cost); say('peek'); } }
  }
  if (d.quiet > 15) say('idle');
}

// ---- The day itself -----------------------------------------------------------------------
const SPOTS = [[385, 1.22, 612], [204, 0.92, 548], [92, 0.76, 514], [14, 0.64, 488], [-50, 0.56, 470]], FOOT = 612;
function updateLine(dt) {
  state.line.forEach((c, i) => {
    const [x] = SPOTS[Math.min(i, SPOTS.length - 1)], tx = x - Math.max(0, i - 4) * 40, v = (tx - c.x) * Math.min(1, dt * 6); c.x += v; c.walk = Math.abs(tx - c.x) > 6; c.ready = i === 0 && Math.abs(tx - c.x) < 14; if (c.ready) { if (!c.shown && c.order.t && state.meta.day === 1 && !state.meta.taught) { state.meta.taught = true; sayText('That one is a riddle. Stuck? Press Peek, and I will read you the code.', 8); } if (!c.shown && c.flip) sayText(FLIPPED[0], 7); c.shown += dt; }
    if (!state.cook) { if (i > 0 || c.ready) c.patience -= dt / c.max * (i === 0 ? 1 : tune.line_drain); c.mood = c.patience < tune.angry_at ? 'mad' : 'ok'; }
  });
  if (!state.cook) { const gone = state.line.find(c => c.patience <= 0); if (gone) walkout(gone, false); }
  for (const c of state.leaving) { c.out -= dt; if (c.out < 1.2 || state.line.length) c.x += c.dir * (state.line.length ? 700 : 420) * dt; } state.leaving = state.leaving.filter(c => c.out > 0);
}
// How restless a customer is: 0 still, 1 tapping a foot, 2 angry and tapping fast. This is the only sign of patience.
const restless = c => state.cook || !c || c.patience === undefined ? 0 : c.patience < tune.angry_at ? 2 : c.patience < tune.fidget_at ? 1 : 0;
const tapping = c => Math.max(0, Math.sin((state.t + c.id * 0.37) * Math.PI * (restless(c) === 2 ? 7 : 3.4))) * restless(c);
function updateTap(dt) { // you hear the front customer's foot in both rooms
  const c = state.line[0], r = c && c.ready ? restless(c) : 0; if (!r) { state.tapT = 0; return; } if ((state.tapT -= dt) > 0) return; state.tapT = r === 2 ? 0.29 : 0.59; noise(0.04, 420, r === 2 ? 0.4 : 0.2); tone(120, 0.05, 'sine', r === 2 ? 0.3 : 0.15, 80); if (r === 1) once('tap', () => say('tap', '', { now: false }));
}
function tapLamp() { if (state.cook || state.dev.away) return; state.lamp++; state.lampT = 0.5; tone(1100 + state.lamp * 90, 0.2, 'triangle', 0.15); if (state.lamp === 5) sayAll(LAMP, 5.5); }
const avoNow = () => !state.cook && !state.avoFound && state.meta.day > HEIST_DAY && state.meta.avos < AVOS.length ? AVOS[state.meta.avos] : null;
function findAvo() { const a = avoNow(); if (!a) return; state.avoFound = true; const n = ++state.meta.avos; sfx.buy(); float(clamp(a[0], 150, 1130), a[1] - 40, `Stolen avocado! ${n} of ${AVOS.length}`, '#c9f28a', 28); sayText(a[3], 6); }
function updateFx(dt) { for (const f of state.fx) { f.t -= dt; if (f.kind === 'text') f.y -= 24 * dt; if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 900 * dt; } } state.fx = state.fx.filter(f => f.t > 0); }
function updateTricks(dt) {
  if (trick('mascot')) { const m = state.mascot; if (m.on > 0) { m.on -= dt; if (m.on <= 0) { const v = state.line.length > 1 ? state.line[state.line.length - 1] : null; if (v && !easy()) walkout(v, true); m.t = tune.mascot_every; } } else if ((m.t -= dt) <= 0 && state.line.length > 1) { m.on = easy() ? tune.mascot_wait : tune.mascot_time; m.hits = 0; sfx.honk(); catHunts(); } }
  if (trick('jingle')) { const j = state.jingle; if (j.on > 0) { j.on -= dt; if ((state.t * 6 | 0) !== ((state.t - dt) * 6 | 0)) tone([523, 659, 784, 1047][(state.t * 6 | 0) % 4], 0.12, 'square', 0.07); if (j.on <= 0) j.t = tune.jingle_every; } else if ((j.t -= dt) <= 0) j.on = tune.jingle_time; }
  if (trick('poach') && state.dev.away && state.day.t > state.day.len * tune.dev_back) { state.dev.away = false; say('back', '', { hold: 6 }); sfx.bell(); }
}
const easy = () => state.meta.day === LAST_DAY && state.meta.crispin >= 2; // fed him at least twice: he only makes noise
function shoo() { const m = state.mascot; if (!m || m.on <= 0 || inKitchen()) return; if (easy()) return sfx.honk(); m.hits++; sfx.chop(); if (m.hits >= 3) { m.on = 0; m.t = tune.mascot_every; favour(0.5); say('shoo'); float(150, 230, 'Shoo!', '#fff3b0'); sfx.honk(); } }
function endDay() {
  const m = state.meta, D = state.day; D.spoiled = Object.values(state.trays).reduce((a, b) => a + b, 0); D.rent = Math.min(Math.floor(m.money), tune.rent + tune.rent_step * (m.day - 1)); m.money -= D.rent; if (isOpen()) m.favour = clamp(m.favour - tune.favour_pull, 0, 100); m.earned += D.sales + D.tips;
  state.tab = 'up'; state.night = { t: 0, line: D.spoiled ? pick(DEV.spoiled).replace('{n}', D.spoiled) : DEV.spotless[0] }; state.chop = null; state.popup = null; sfx.ok(); go('night');
}
function nextDay() { state.meta.day++; save(); morning(); }

// ---- The cook-off --------------------------------------------------------------------------
function startCook(round) {
  if (round > 1 && !state.dev) { freshDay(); state.cookScore = { you: [0, 0, 0], them: [0, 0, 0] }; Object.assign(state.day, { recent: [], used: [], total: 99, n: 0 }); }
  if (round === 1) { const t = state.meta.tries + 1; freshDay(); state.meta.tries = t; state.cookScore = { you: [0, 0, 0], them: [0, 0, 0] }; state.day.recent = []; state.day.used = []; state.day.total = 99; state.day.n = 0; }
  state.trays = {}; for (const k of traysNow()) state.trays[k] = cap(k); state.grill = null; state.line = []; state.leaving = []; state.bowl = []; state.popup = null; state.chop = null; state.dev.job = state.dev.wait = null; state.dev.kept = {}; state.mascot = { on: 0 }; state.jingle = { on: 0 };
  state.cook = { round, t: round === 1 ? tune.speed_time : round === 2 ? tune.riddle_time : 0, n: 0, peeks: 1, done: 0 }; nextCook(); if (round < 3) sayText(round === 1 ? 'No patience, no mercy. Get to the kitchen and stay there!' : 'One peek. ONE.', 5); state.view = 'shop'; state.slide = 0; go('play');
}
function nextCook() {
  const k = state.cook; if (k.round === 1) addCustomer({ order: { r: clearOrder() } }); else if (k.round === 2) { if (k.n < COOK_RIDDLES.length) addCustomer({ who: 'stranger', order: COOK_RIDDLES[k.n] }); } else { const c = addCustomer({ who: 'stranger', order: { t: 'Surprise me.', r: {}, any: 1 } }); c.words = 'Make me a bowl that is yours.'; }
  k.n++; const c = state.line[state.line.length - 1]; if (c) c.x = k.n === 1 ? 215 : 275;
}
function cookServe(c) {
  const k = state.cook, sc = state.cookScore;
  if (k.round === 3) { const bowl = [...state.bowl]; form({ title: 'Name your signature bowl', fields: [['It will be on the menu forever.', BOWL_NAMES[state.meta.tries % BOWL_NAMES.length], 24]], button: 'Serve it', done: ([n]) => { state.meta.bowl = n; const r = signature(bowl); sc.you[2] = r.total; sc.them[2] = tune.sign_rival; state.sign = r; state.signBowl = bowl; sfx.win(); startVerdict(); } }); return; }
  const right = judge(c), pts = k.round === 1 ? tune.speed_points : tune.riddle_points, p = right >= 0.999 ? pts : right >= tune.ok_line ? Math.round(pts * 0.4) : 0; sc.you[k.round - 1] += p; c.mood = p === pts ? 'happy' : p ? 'ok' : 'mad'; c.quip = p === pts ? (c.who === 'stranger' ? 'Yes.' : pick(FOLK[c.who].happy)) : p ? 'Nearly.' : 'No.'; float(...spot(c), p ? `+${p} points` : 'Nothing!', p === pts ? '#fff3b0' : '#ffd9a0'); p === pts ? sfx.cash() : p ? sfx.ok() : sfx.bad(); if (p < pts) sayText('That was ' + listOf(c.order.r) + '.', 4); else if (rng() < 0.4) say('perfect');
  c.out = 1.3; c.dir = 1; state.leaving.push(c); state.line.shift(); state.bowl = []; k.done++; if (k.round === 2 && k.done >= COOK_RIDDLES.length) k.t = Math.min(k.t, 1.2); else nextCook();
}
function updateCook(dt) {
  const k = state.cook, sc = state.cookScore; if (k.round === 3) return; const max = k.round === 1 ? tune.speed_time : tune.riddle_time, rival = k.round === 1 ? tune.speed_rival : tune.riddle_rival; k.t -= dt; sc.them[k.round - 1] = k.t <= 0 ? rival : Math.floor(rival * (1 - k.t / max) / 5) * 5;
  if (k.t <= 0) { sc.them[k.round - 1] = rival; sfx.bell(); k.round === 1 ? startStory('round2', () => startCook(2)) : startStory('round3', () => startCook(3)); }
}
// The judge's score out of 60: five things a good bowl has, and what the four riddle orders said
function signature(b) {
  const has = q => b.some(k => ING[k].kind === q), set = new Set(b), dress = b.filter(k => ING[k].bottle).length, cols = new Set(b.map(k => ING[k].col)).size, likes = JUDGE_LIKES.filter(k => set.has(k)), most = Math.max(...[...set].map(k => b.filter(q => q === k).length)), rows = [['A leaf to lie on', has('leaf') ? 8 : 0], ['Something with crunch', has('crunch') ? 8 : 0], ['Something rich', has('rich') ? 8 : 0], ['Exactly one dressing', dress === 1 ? 8 : 0], ['Three colors or more', cols >= 3 ? 8 : 0], ['It remembered what I like', likes.length * 5]];
  if (most > 2) rows.push(['Too much of one thing', -6]); return { rows, total: Math.max(0, rows.reduce((a, r) => a + r[1], 0)) };
}
function startVerdict() { const f = state.meta.favour, c = tune.crowd; state.verdict = { t: 0, rows: [['Speed', state.cookScore.you[0], state.cookScore.them[0]], ['Riddles', state.cookScore.you[1], state.cookScore.them[1]], ['Signature bowl', state.cookScore.you[2], state.cookScore.them[2]], ['The crowd', Math.round(c * f / 100), Math.round(c * (100 - f) / 100)]] }; const v = state.verdict; v.you = v.rows.reduce((a, r) => a + r[1], 0); v.them = v.rows.reduce((a, r) => a + r[2], 0); v.win = v.you > v.them; go('verdict'); }

// ==== Drawing =============================================================================
const TRAY = i => ({ x: 617 + (i % 5) * 131, y: 54 + Math.floor(i / 5) * 165, w: 126, h: 158 }); // the steel frame: three rows of five, in GRID's order
const GRILL = { x: 945, y: 549, w: 326, h: 158 }, cell = k => TRAY(GRID.indexOf(k));
function trayAt(k) { const t = cell(k); return [t.x + 63, t.y + 64]; }
function hash01(n) { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }
const drawBowl = (x, y, list, s = 1) => bowlOn(ctx, x, y, list, s);
function bowlOn(c, x, y, list, s = 1) {
  ART.draw(c, 'bowl_back', x, y - 74 * s, { s, ay: 0.5 }); const solid = list.filter(k => !ING[k].bottle);
  solid.forEach((k, i) => { const a = i * 2.4, d = Math.min(1, 0.25 + i * 0.13); ART.draw(c, 'piece_' + k, x + Math.cos(a) * 74 * d * s, y - (82 + Math.min(i, 8) * 3.2) * s + Math.sin(a) * 16 * d * s, { s: 0.92 * s, ax: 0.5, ay: 0.5, rot: (hash01(i + 3) - 0.5) * 0.7 }); });
  list.filter(k => ING[k].bottle).forEach((k, i) => ART.draw(c, 'drizzle_' + k, x, y - (90 + Math.min(solid.length, 8) * 3 - i * 9) * s, { s: 0.95 * s, ay: 0.5 })); ART.draw(c, 'bowl_front', x, y + 26 * s, { s });
}
// The bowl from straight above: leaves make the bed, then everything else lands on it
function bowlOnly(c, x, y, list) {
  ART.draw(c, 'bowl_top', x, y, { ay: 0.5, s: 0.95 }); const leaf = k => ING[k].kind === 'leaf';
  const put = (k, i, n, far, s) => { for (let q = 0; q < n; q++) { const h = i * 17 + q * 3, r = far * Math.sqrt((q + 0.35 + hash01(h) * 0.5) / n), a = q * 2.4 + i * 1.9 + hash01(h + 1) * 0.6; ART.draw(c, 'piece_' + k, x + Math.cos(a) * r, y + Math.sin(a) * r, { s, ax: 0.5, ay: 0.5, rot: (hash01(h + 2) - 0.5) * 2.4 }); } };
  list.forEach((k, i) => { if (leaf(k)) put(k, i, 15, 100, 1.04); }); list.forEach((k, i) => { if (!leaf(k) && !ING[k].bottle) put(k, i, 7, 98, 0.72); });
  list.filter(k => ING[k].bottle).forEach((k, i) => { ART.draw(c, 'drizzle_' + k, x, y - 34 + i * 12, { s: 1.16, ay: 0.5, rot: -0.2 }); ART.draw(c, 'drizzle_' + k, x, y + 36 + i * 12, { s: 1.16, ay: 0.5, rot: -0.2, flip: true }); });
}
const theirs = () => !isOpen() ? 'megaleaf_soon' : 'megaleaf';
function drawRoom(p = 0, busy = false) { // the shop with nobody in it, back to front; p is how much of the day has gone
  drawWalls(); outside(true); ART.draw(ctx, theirs(), 1010, 362); outside(); if (p > 0.45) { ctx.fillStyle = `rgba(214,96,60,${(p - 0.45) * 0.6})`; ctx.fillRect(384, 130, 780, 242); ctx.fillRect(176, 150, 132, 188); }
  ART.draw(ctx, 'window_frame', 364, 116, { ax: 0, ay: 0 }); drawDecor(); if (busy) drawSitters(); ART.draw(ctx, 'shop_tables', 0, 240, { ax: 0, ay: 0 }); if (busy) { drawFront(); drawTableTops(); }
}
function drawShop() {
  if (state.cook) { ctx.save(); ctx.scale(1.64, 1.64); ART.draw(ctx, 'bg_arena', -250, 0, { ax: 0, ay: 0 }); ctx.restore(); return; }
  drawRoom(clamp(state.day.t / state.day.len, 0, 1), true); ctx.font = `21px ${DISPLAY}`; const w = Math.min(330, ctx.measureText(state.meta.shop).width + 44); panel(720 - w / 2, 56, w, 42, '#4a6b35', { sh: '#35502a', r: 8 }); text(state.meta.shop, 720, 77, 21, '#fff3d0', 'center', DISPLAY);
}
function drawHud() {
  const m = state.meta; ctx.fillStyle = '#3a2219'; ctx.fillRect(0, 0, W, 44); ctx.fillStyle = INK; ctx.fillRect(0, 42, W, 4);
  if (state.cook) {
    const k = state.cook, sc = state.cookScore, y = sc.you.reduce((a, b) => a + b, 0), t = sc.them.reduce((a, b) => a + b, 0); text(['', 'Round 1: Speed', 'Round 2: Riddles', 'Round 3: Your signature'][k.round], 20, 22, 21, '#ffe9bd', 'left', DISPLAY); if (k.round < 3) text(Math.max(0, Math.ceil(k.t)) + 's', 420, 22, 26, k.t < 10 ? '#ff9b85' : '#fff', 'center', DISPLAY);
    text(`You ${y}`, 700, 22, 24, '#b9e58c', 'right', DISPLAY); text('vs', 730, 22, 22, '#ffe9bd'); text(`${t} MegaLeaf`, 760, 22, 24, '#8fe6e2', 'left', DISPLAY);
  } else {
    text(`Day ${m.day}`, 20, 22, 23, '#ffe9bd', 'left', DISPLAY); const p = scene === 'play' ? clamp(state.day.t / state.day.len, 0, 1) : 0, hr = 10 + p * 9, h12 = Math.floor((Math.floor(hr) + 11) % 12) + 1;
    if (scene === 'play') { ctx.fillStyle = '#5b3a2a'; ctx.fillRect(136, 15, 140, 14); ctx.fillStyle = GOLD; ctx.fillRect(136, 15, 140 * p, 14); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(136, 15, 140, 14); text(p >= 1 ? 'Closed' : `${h12}${hr >= 12 ? 'pm' : 'am'}`, 288, 22, 21, '#ffe9bd', 'left'); }
    ART.draw(ctx, 'coin', 382, 22, { s: 0.55, ay: 0.5 }); text(money(Math.floor(m.money)), 404, 22, 23, '#fff', 'left', DISPLAY);
    favourBar(540, 12, 380);
  }
}
function favourBar(x, y, w, big) {
  const f = state.meta.favour / 100, h = big ? 26 : 20, on = isOpen(); ctx.fillStyle = on ? TEAL : '#6b4a38'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#79b84f'; ctx.fillRect(x, y, w * f, h); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
  text(on ? 'You' : 'Reputation', x + 10, y + h / 2 + 1, big ? 20 : 18, on ? '#16240e' : '#16240e', 'left'); if (on) text('MegaLeaf', x + w - 10, y + h / 2 + 1, big ? 20 : 18, '#fff', 'right');
}
function hudButtons() { return [{ x: 1112, y: 5, w: 92, h: 34, label: muted ? 'Muted' : 'Sound', size: 15, f: '#6b4a38', act() { setMuted(!muted); } }, { x: 1212, y: 5, w: 56, h: 34, label: 'II', size: 17, f: '#6b4a38', act() { state.back = scene; go('pause'); } }]; }
const heaps = {}; let heapsOf = 0; // a tray's food, drawn once for each amount
function heap(k, n) {
  if (heapsOf !== ART.loaded + ratio * 1000) { for (const q in heaps) delete heaps[q]; heapsOf = ART.loaded + ratio * 1000; } const id = k + n; if (heaps[id]) return heaps[id];
  const cv = heaps[id] = document.createElement('canvas'); cv.width = 102 * ratio; cv.height = 100 * ratio; const c = cv.getContext('2d'); c.scale(ratio, ratio); c.beginPath(); c.roundRect ? c.roundRect(2, 2, 98, 96, 9) : c.rect(2, 2, 98, 96); c.clip();
  const m = Math.min(30, n * (ING[k].meat ? 5 : 3) + 2); for (let i = 0; i < m; i++) ART.draw(c, 'piece_' + k, 6 + 90 * ((0.5 + i * 0.7549) % 1), 8 + 86 * ((0.5 + i * 0.5698) % 1), { s: 0.64, ay: 0.5, rot: (hash01(i + 5) - 0.5) * 2.2 }); return cv;
}
function glowCell(b) { ctx.save(); ctx.globalAlpha = 0.45 + 0.35 * Math.sin(state.t * 6); panel(b.x - 4, b.y - 4, b.w + 8, b.h + 8, '#ffe680', { r: 16, ink: 0 }); ctx.restore(); }
function drawTrays(hint) {
  TRAYS.forEach(k => {
    const b = cell(k); if (!known(k)) return ART.draw(ctx, 'bin_lid', b.x, b.y, { ax: 0, ay: 0 });
    const n = state.trays[k], locked = trick('heist') && k === 'avocado', low = n <= (ING[k].meat ? 1 : 2) && !locked, chopping = state.dev.job && state.dev.job.k === k, g = state.grill, on = g && g.k === k && grillStage() !== 'burnt'; if (hint && hint.includes(k)) glowCell(b);
    ART.draw(ctx, 'bin_top', b.x, b.y, { ax: 0, ay: 0 }); if (n > 0) ctx.drawImage(heap(k, n), b.x + 12, b.y + 13, 102, 100); if (locked) ART.draw(ctx, 'padlock', b.x + 63, b.y + 106, {});
    panel(b.x + 4, b.y + 122, 118, 34, locked ? '#bfe6e4' : chopping || on ? '#cde8b0' : low ? '#ffb15c' : CREAM, { r: 9, ink: 3 }); if (chopping) { ctx.fillStyle = '#8fc765'; ctx.fillRect(b.x + 11, b.y + 147, 104 * (1 - state.dev.job.t / state.dev.job.max), 5); }
    text(locked ? 'Sold out' : ING[k].name, b.x + 63, b.y + 139, 21, INK); if (!locked) { panel(b.x + 87, b.y + 1, 38, 30, low ? RED : '#3a2219', { r: 8, ink: 3 }); text(n, b.x + 106, b.y + 17, 20, '#fff', 'center', DISPLAY); }
  });
}
function drawBottles(hint) { BOTTLES.forEach(k => { const b = cell(k); if (!known(k)) return ART.draw(ctx, 'bin_lid', b.x, b.y, { ax: 0, ay: 0 }); if (hint && hint.includes(k)) glowCell(b); ART.draw(ctx, 'bin_top', b.x, b.y, { ax: 0, ay: 0 }); ART.draw(ctx, 'bottle_' + k, b.x + 64, b.y + 62, { s: 0.52, ay: 0.5, rot: 1.1 }); panel(b.x + 4, b.y + 122, 118, 34, CREAM, { r: 9, ink: 3 }); text(ING[k].name, b.x + 63, b.y + 139, 21, INK); }); }
function drawGrill() {
  const { x, y } = GRILL, g = state.grill, st = grillStage(), cx = x + 112, cy = y + 77, tx = x + 266, pulse = Math.sin(state.t * 9); if (!known('chicken')) return ART.draw(ctx, 'grill_lid', x, y, { ax: 0, ay: 0 });
  if (st === 'done') glowCell(GRILL); ART.draw(ctx, 'grill', x, y, { ax: 0, ay: 0 });
  if (!g) {
    for (const k of meatsNow()) { const b = meatKey(k), full = state.trays[k] >= cap(k), low = state.trays[k] <= 1; panel(b.x, b.y, b.w, b.h, full ? '#b9aa94' : low ? '#ffb15c' : CREAM, { r: 10, ink: 3 }); ART.draw(ctx, `grill_${k}_raw`, b.x + 34, b.y + b.h / 2, { s: 0.13, ay: 0.5 }); text(ING[k].name + (full ? ': full' : ''), b.x + 62, b.y + b.h / 2, full ? 19 : 24, full ? '#5d5245' : INK, 'left'); }
    text('Grill', tx, y + 46, 25, '#fff3d0', 'center', DISPLAY); text('One at a', tx, y + 84, 21, '#e7edf0'); text('time', tx, y + 108, 21, '#e7edf0'); return;
  }
  const p = clamp(g.t / tune.grill_time, 0, 1), o = { s: 0.44, ay: 0.5 }; ART.draw(ctx, `grill_${g.k}_raw`, cx, cy, o); if (p > 0.3) ART.draw(ctx, 'raw_' + g.k, cx, cy, { ...o, alpha: clamp((p - 0.3) / 0.7, 0, 1) }); const over = (g.t - tune.grill_time) / tune.grill_hold; if (over > 0.4) ART.draw(ctx, `grill_${g.k}_burnt`, cx, cy, { ...o, alpha: clamp((over - 0.4) / 0.6, 0, 1) });
  if (st === 'burnt') steam(cx, cy - 6, 4, '#1e1a18', 0.75, 1.15); else steam(cx, cy - 8, st === 'done' ? 4 : 3, '#fff', 0.5);
  if (st === 'raw') { text('Cooking', tx, y + 48, 21, '#fff3d0', 'center', DISPLAY); text(Math.ceil(tune.grill_time - g.t), tx, y + 94, 40, '#fff', 'center', DISPLAY); text('seconds', tx, y + 126, 20, '#e7edf0'); }
  else if (st === 'done') { text('Done!', tx, y + 52, 26, '#b9e58c', 'center', DISPLAY); text('Take it off', tx, y + 88, 21, '#fff'); text('before it burns', tx, y + 112, 17, over > 0.5 && pulse > 0 ? '#ff9b85' : '#e7edf0'); }
  else { text('Burnt', tx, y + 60, 25, '#ff9b85', 'center', DISPLAY); text('Tap to', tx, y + 94, 21, '#fff'); text('scrape it off', tx, y + 118, 19, '#fff'); }
}
const meatsNow = () => MEATS.filter(k => known(k)); // on the empty grill, each meat you have is a button
function meatKey(k) { const two = meatsNow().length > 1; return { x: GRILL.x + 24, y: GRILL.y + (two ? 22 + MEATS.indexOf(k) * 57 : 48), w: 178, h: two ? 50 : 60 }; }
function grillButtons(l) {
  if (!known('chicken')) return; if (state.grill) return void l.push({ ...GRILL, ghost: true, act() { state.chop = null; tapGrill(); } });
  for (const k of meatsNow()) l.push({ ...meatKey(k), ghost: true, off: state.trays[k] >= cap(k), act() { state.chop = null; startGrill(k); } });
}
function drawBoard() {
  const c = state.chop, b = BOARD(); ctx.save(); ctx.translate(b.x, b.y); ctx.scale(b.s, b.s); ART.draw(ctx, 'board', 0, 0, { ay: 0.5 }); if (!c) return ctx.restore();
  const n = c.done.length, img = ART.get('raw_' + c.k), kx = img.width / 420, ky = img.height, sq = c.in > 0 ? 1 + c.in * 0.8 : 1, xs = [0]; for (let i = 0; i < n; i++) if (c.done[i]) xs.push(guide(i, n) * 420); xs.push(420);
  ctx.save(); ctx.scale(sq, sq); if (c.out > 0) ctx.globalAlpha = clamp(c.out / 0.28, 0, 1); for (let i = 0; i < xs.length - 1; i++) { const w = xs[i + 1] - xs[i]; ctx.drawImage(img, xs[i] * kx, 0, w * kx, ky, -210 + xs[i] + (i - (xs.length - 2) / 2) * 9, -95 + (i % 2 ? 3 : -2) * (xs.length > 2), w, 190); } ctx.restore();
  if (c.out <= 0) for (let i = 0; i < n; i++) if (!c.done[i]) { const x = -210 + guide(i, n) * 420; ctx.setLineDash([11, 9]); ctx.lineCap = 'round'; for (const [w, q] of [[8, INK], [4, '#fff']]) { ctx.strokeStyle = q; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, -88); ctx.lineTo(x, 108); ctx.stroke(); } ctx.setLineDash([]); }
  ctx.restore(); if (state.knife > 0) ART.draw(ctx, 'knife', state.knifeX, b.y + 60, { s: 0.75 }); else if (ptr.down && Math.abs(ptr.x - b.x) < 300 && Math.abs(ptr.y - b.y) < 170) ART.draw(ctx, 'knife', ptr.x, ptr.y + 20, { s: 0.75 });
}
function chopTag(s) { const c = state.chop, b = BOARD(); panel(b.x - 160, b.y - 142, 320, 40, CREAM, { r: 10, ink: 3 }); text(s || `${ING[c.k].name}: ${state.trays[c.k]} of ${cap(c.k)}`, b.x, b.y - 121, 20, INK, 'center', DISPLAY); }
function drawFx() { for (const f of state.fx) { const a = clamp(f.t / f.life * 2, 0, 1); ctx.save(); ctx.globalAlpha = a; if (f.kind === 'text') outlined(f.s, f.x, f.y, f.size, f.c, INK, 8); else if (f.kind === 'drop') { const p = 1 - f.t / f.life; ART.draw(ctx, f.name, f.from[0] + (BOWL.x - f.from[0]) * p, f.from[1] + (BOWL.y - f.from[1]) * p - Math.sin(p * Math.PI) * 50, { s: 0.8, ay: 0.5 }); } else ART.draw(ctx, f.name, f.x, f.y, { s: f.s, ay: 0.5 }); ctx.restore(); } }
function bubble(s, x, y, w, size, o = {}) { const ls = wrap(s, w - 34, size), h = ls.length * size * 1.18 + 24 + (o.extra || 0); panel(x, y, w, h, o.f || CREAM, { r: 18, tail: o.tail }); ls.forEach((l, i) => text(l, x + 17, y + 14 + size * 0.55 + i * size * 1.18, size, o.c || INK, 'left')); return h; }
function drawDev() { // in the shop Dev leans on your side of the counter
  const d = state.dev; if (d.away) { ctx.save(); ctx.translate(1120, 650); ctx.rotate(-0.05); panel(-110, -62, 220, 124, '#ffe98a', { r: 4 }); para('Gone to MegaLeaf. They have chairs. Sorry. Dev', -92, -36, 188, 24, INK); ctx.restore(); return; }
  person('dev', d.sayT > 0 ? 'happy' : 'ok', 1130, 732, 0.92, { id: 5, ...devSays() }); if (d.sayT > 0) { const n = wrap(d.say, 276, 22).length; bubble(d.say, 954, 356 - n * 26, 310, 22, { tail: 'down' }); }
}
function drawDevCard() { // in the kitchen Dev is a card: a face, a line and a progress bar
  const d = state.dev, x = 617, y = 549, w = 320, j = d.job; panel(x, y, w, 158, '#e9d2a4', { sh: '#c9ab74' }); if (d.away) return para('Dev is at MegaLeaf today. You are on your own.', x + 20, y + 44, 280, 24, INK);
  const talk = d.sayT > 0, chop = j && j.kind === 'chop'; ctx.save(); ctx.beginPath(); ctx.rect(x + 4, y + 5, 104, 146); ctx.clip(); person('dev', talk ? 'happy' : 'ok', x + 60, y + 162 + (chop ? Math.abs(Math.sin(state.t * 10)) * 4 : 0), 0.4, { id: 5, ...devSays(), hand: 0 }); ctx.restore();
  const s = talk ? d.say : !j ? 'All full. I am going to stand here and enjoy it.' : j.kind === 'peek' ? 'Reading the code. Act natural.' : `Refilling ${ING[j.k].name.toLowerCase()}. Tap a tray's name to change my mind.`, room = j ? 112 : 138; let size = 21; while (size > 15 && wrap(s, 196, size).length * size * 1.14 > room) size--;
  const n = wrap(s, 196, size).length; para(s, x + 114, y + 12 + room / 2 - (n - 1) * size * 0.57, 196, size, INK, 'left', 1.14); if (j) { ctx.fillStyle = '#8d6a45'; ctx.fillRect(x + 114, y + 128, 192, 16); ctx.fillStyle = '#79b84f'; ctx.fillRect(x + 114, y + 128, 192 * (1 - j.t / j.max), 16); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x + 114, y + 128, 192, 16); }
}
const orderTint = c => c.who === 'stranger' ? '#e6dff0' : c.who === 'inspector' ? '#dfe6e4' : CREAM, noisy = () => trick('jingle') && state.jingle.on > 0;
function orderIcons(c, x, y, w) { let ix = x; for (const k in c.order.r) { const step = Math.min(62, w / Object.keys(c.order.r).length); ART.draw(ctx, 'piece_' + k, ix, y, { s: 0.5, ay: 0.5 }); if (c.order.r[k] > 1) outlined('x2', ix + 19, y + 13, 18, '#fff', INK, 5); if (trick('heist') && k === 'avocado') { ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ix - 20, y - 14); ctx.lineTo(ix + 20, y + 14); ctx.stroke(); } ix += step; } }
function jingleOver(x, y, w, h) { panel(x, y, w, h, '#c8f1ec', { r: 14, ink: 0 }); text('MEGA, MEGA, MEGALEAF!', x + w / 2, y + h * 0.36, 22, '#0f5a5e', 'center', DISPLAY); for (let i = 0; i < 6; i++) ART.draw(ctx, 'note', x + w * (i + 0.5) / 6, y + h * 0.74 + Math.sin(state.t * 7 + i) * 7, { s: 0.62, rot: Math.sin(state.t * 5 + i) * 0.3, alpha: 0.8 }); }
function codeOver(c, x, y, w) { const r = wanted(c.order.r), s = c.order.any ? ['order = anything', `// ${c.order.any}+ different`] : ['order = {', ...Object.keys(r).map(k => `  ${k}: ${r[k]},`), '}'], lh = Math.min(22, 124 / s.length); panel(x, y, w, s.length * lh + 18, '#1e2430', { r: 8 }); s.forEach((l, i) => text(l, x + 14, y + 10 + (i + 0.5) * lh, Math.min(17, lh * 0.86), i && i < s.length - 1 ? '#a8e07a' : '#e8edf5', 'left', MONO)); }
const SAY = { x: 566, y: 112, w: 370 };
const TAPS = [[-118, 0.1], [112, -0.12], [-96, -0.08], [126, 0.1]];
function tapWords(c, x, y, s) { // "tap" pops up beside a foot you cannot see behind the counter
  const r = restless(c), q = tapping(c); if (!r || c.walk || q < 0.35) return; const beats = Math.floor((state.t + c.id * 0.37) / 2 * (r === 2 ? 7 : 3.4)), [dx, rot] = TAPS[beats % 4]; ctx.save(); ctx.translate(x + dx * s, y); ctx.rotate(rot); outlined(r === 2 ? 'TAP' : 'tap', 0, 0, (r === 2 ? 30 : 23) * Math.max(0.8, s), r === 2 ? '#ffb3a5' : '#fff3d0', INK, 7); ctx.restore();
}
function drawOrder(c) { // the speech bubble in the shop
  if (!c || !c.ready) return; const { x, y, w } = SAY, clear = !c.order.t, big = c.words.length > 78 ? 24 : 27, h = bubble(c.words, x, y, w, big, { extra: clear ? 52 : 0, tail: 'left', f: orderTint(c) });
  if (clear) orderIcons(c, x + 38, y + h - 34, w - 40); if (noisy()) jingleOver(x + 6, y + 6, w - 12, h - 12); if (c.peek) codeOver(c, x + w + 14, y + 4, 200);
}
const TICKET = { x: 14, y: 54, w: 580, h: 150 };
function drawTicket(c) { // the same order in the kitchen, pinned up as a ticket
  const { x, y, w, h } = TICKET, gone = state.leaving[state.leaving.length - 1], who = c && c.ready ? c : gone && gone.quip ? gone : null; if (!who) { panel(x, y, w, h, '#f3e6c6', { r: 8 }); text(state.cook ? 'Next order coming up...' : 'No order right now.', x + w / 2, y + 58, 27, INK); if (!state.cook) text('Good time to fill a tray.', x + w / 2, y + 94, 23, '#8a5a34'); return; }
  panel(x, y, w, h, orderTint(who), { r: 8 }); ctx.save(); ctx.beginPath(); ctx.rect(x + 5, y + 5, 118, h - 10); ctx.clip(); person(who.who, who.mood, x + 66, y + h + 20, 0.43, { id: who.id, live: true, tap: who === c ? tapping(c) * 0.8 : 0, flipped: who.flip, top: y + 4, ...speaks(who, who === c ? c.words : who.quip), hand: 0 }); ctx.restore();
  const tx = x + 134, tw = w - 148 - (who === c && c.peek ? 196 : 0); if (who !== c) return void para(who.quip, tx, y + 50, tw, 26, INK); const clear = !c.order.t, room = h - 24 - (clear ? 50 : 0); let size = 26; while (size > 16 && wrap(c.words, tw, size).length * size * 1.14 > room) size--;
  const n = wrap(c.words, tw, size).length; para(c.words, tx, y + 12 + room / 2 - (n - 1) * size * 0.57, tw, size, INK, 'left', 1.14); if (clear) orderIcons(c, tx + 28, y + h - 32, tw - 20); if (noisy()) jingleOver(x + 128, y + 6, w - 134, h - 12); if (c.peek) codeOver(c, x + w - 198, y + 6, 190); tapWords(c, x + 66, y + h - 10, 0.42);
}

// ---- Buttons of the counter ------------------------------------------------------------------
function playButtons() {
  const l = [...hudButtons()], c = state.line[0], sig = state.cook && state.cook.round === 3, crispin = trick('mascot') && state.mascot.on > 0 && !easy(), shop = state.view === 'shop';
  const cat = state.cat, purr = (x, y, w, h) => l.push({ x, y, w, h, ghost: true, act: pet }), canPeek = c && c.ready && !c.peek && !c.order.any && !state.dev.away && !(state.cook && (state.cook.round !== 2 || state.cook.peeks < 1)), peek = (x, y, w, h) => { if (canPeek) l.push({ x, y, w, h, label: 'Peek', size: 20, f: '#1e2430', act() { if (sendDev('peek')) { sfx.tap(); if (state.cook) state.cook.peeks--; } } }); };
  if (shop) {
    if (!state.cook) for (const lx of [362, 1168]) l.push({ x: lx - 55, y: 50, w: 110, h: 72, ghost: true, act: tapLamp });
    if (crispin) l.push({ x: 30, y: 130, w: 260, h: 480, ghost: true, act: shoo }); peek(872, 634, 104, 74); if (!state.cook) for (const s of state.sit) if (s.in > 0) { const q = CHAIRS[s.chair]; l.push({ x: q.x - 110 * q.s, y: q.y - 330 * q.s, w: 220 * q.s, h: 330 * q.s, ghost: true, act() { greet(s); } }); } if (hasCat() && cat.at === 'sit') purr(cat.x - 50, 510, 100, 114); if (c && c.ready) l.push({ x: 200, y: 200, w: 340, h: 400, ghost: true, act() { setView('kitchen'); } });
    const avo = avoNow(); if (avo) l.push({ x: avo[0] - 34, y: avo[1] - 30, w: 68, h: 60, ghost: true, act: findAvo }); l.push({ x: 624, y: 630, w: 236, h: 80, label: c && c.ready ? 'Make it' : 'Kitchen', size: c && c.ready ? 30 : 26, f: c && c.ready ? GREEN : '#5b6fa8', act() { setView('kitchen'); } }); return l;
  }
  if (state.popup) {
    const k = state.popup.k, dv = state.dev, on = !!dv.job && dv.job.k === k, busy = dv.away || on || (!!dv.job && dv.job.kind === 'peek'); l.length = 0; l.push({ x: 0, y: 0, w: W, h: H, ghost: true, act() { state.popup = null; } }, { x: 30, y: 330, w: 550, h: 264, ghost: true, act() { } },
      { x: 50, y: 444, w: 246, h: 130, label: "I'll chop", sub: `+${perItem()} an item, or +${perItem() + tune.clean_bonus} if clean`, act() { startChop(k); } },
      { x: 312, y: 444, w: 246, h: 130, label: on ? 'Dev is on it' : 'Dev, do this', size: on ? 20 : 24, sub: dv.away ? 'Dev is not here' : `+${devBatch()} in ${Math.ceil(on ? dv.job.t : dv.kept[k] || devTime())} seconds`, off: busy, f: '#5b6fa8', act() { if (sendDev('chop', k)) say('sent', ING[k].name); state.popup = null; } },
      { x: 526, y: 340, w: 42, h: 40, label: 'X', size: 18, f: RED, act() { state.popup = null; } }); return l;
  }
  const n = state.line.length, wait = Math.max(0, n - (c && c.ready ? 1 : 0)); l.push({ x: 446, y: 634, w: 146, h: 74, label: crispin ? 'Shoo him!' : state.cook ? 'Stage' : 'Shop', sub: crispin ? 'at the front' : state.cook ? 'see the rivals' : wait ? `${wait} waiting` : 'no line', size: crispin ? 18 : 22, f: crispin && Math.sin(state.t * 12) > 0 ? RED : '#5b6fa8', act() { setView('shop'); } });
  peek(474, 212, 118, 50); if (!state.cook && !state.chop) { if (state.bowl.length > 2 && !state.dev.away) l.push({ x: 14, y: 212, w: 128, h: 50, label: 'Dev, taste', size: 15, f: '#5b6fa8', act: devTastes }); if (c && c.ready && c.order.name || state.bowl.length < 3 && found().length) l.push({ x: c && c.ready && c.order.name && !(state.bowl.length > 2) ? 14 : state.bowl.length > 2 ? 152 : 14, y: 212, w: 90, h: 50, label: 'Book', size: 17, f: '#a5622f', act() { state.from = 'play'; state.page = 'recipes'; sfx.tap(); go('book'); } }); }
  if (state.chop) l.push({ x: 14, y: 634, w: 420, h: 74, label: 'Done chopping', size: 24, f: '#a5622f', act() { state.chop = null; } });
  for (const k of traysNow()) { const b = cell(k); l.push({ x: b.x, y: b.y, w: b.w, h: 120, ghost: true, act() { state.chop = null; addToBowl(k); } }, { x: b.x, y: b.y + 120, w: b.w, h: 40, ghost: true, act() { state.chop = null; openRefill(k); } }); }
  for (const k of bottlesNow()) { const b = cell(k); l.push({ x: b.x, y: b.y, w: b.w, h: b.h, ghost: true, act() { state.chop = null; addToBowl(k); } }); } if (hasCat() && cat.at === 'tray') { const b = cell(cat.k); purr(b.x, b.y, b.w, 122); }
  grillButtons(l); if (state.chop) return l; if (state.bowl.length) l.push({ x: 14, y: 634, w: 122, h: 74, label: 'Start over', size: 15, f: '#a5622f', act() { state.bowl = []; state.mix = null; state.pourer = null; sfx.no(); } });
  l.push({ x: 148, y: 630, w: 286, h: 80, label: 'Serve!', sub: sig ? `${state.bowl.length} of ${tune.sign_max} portions` : '', size: 32, off: !(c && c.ready && state.bowl.length), act: serve }); return l;
}
function hintFor(c) { if (state.meta.day !== 1 || state.day.n > 1 || !c || !c.ready || state.cook) return null; const need = { ...c.order.r }; for (const k of state.bowl) need[k] = (need[k] || 0) - 1; return Object.keys(need).filter(k => need[k] > 0); }

// ==== Scenes ==============================================================================
const NEWGAME = () => { reset(); go('names'); };
const scenes = {
  figures: { update(dt) { state.t += dt; }, draw() { ctx.fillStyle = '#d98f52'; ctx.fillRect(0, 0, W, H); Object.keys(ART.PEOPLE).forEach((id, i) => { const x = 82 + (i % 8) * 159, y = 306 + Math.floor(i / 8) * 346; person(id, 'ok', x, y, 0.52); text(ART.PEOPLE[id].label, x, y + 24, 23, INK); }); } },
  title: {
    buttons() { const s = loadSave(), l = []; if (s) l.push({ x: 368, y: 520, w: 262, h: 70, label: 'Continue', sub: s.meta.day > LAST_DAY ? 'the cook-off' : `day ${s.meta.day}`, size: 25, act() { reset(); seed = s.seed; state.meta = Object.assign(newMeta(), s.meta); sfx.buy(); morning(); } }); l.push({ x: 368, y: s ? 602 : 540, w: 262, h: s ? 52 : 70, label: s ? 'New game' : 'Chapter 1', size: s ? 21 : 27, f: s ? '#a5622f' : GREEN, act() { sfx.buy(); NEWGAME(); } }); legionTitle(l); folderButton(l); return l; },
    update(dt) { state.t += dt; runButtons(this.buttons()); },
    draw() {
      backdrop('bg_street'); const y = Math.sin(state.t * 1.6) * 5; person('dev', 'ok', 250, 724, 0.92, { id: 1 }); person('crispin', 'mad', 1040, 724, 0.92, { id: 3 }); ART.draw(ctx, 'logo_bowl', 640, 520 + y, { s: 0.78, rot: Math.sin(state.t * 1.1) * 0.03 });
      ctx.save(); ctx.translate(640, 150); ctx.rotate(-0.035); outlined('BOWLED', -8, -44, 104, '#fff3d0', INK, 24); outlined('OVER', 46, 52, 104, GOLD, INK, 24); ctx.restore(); this.buttons().forEach(drawButton);
      ctx.fillStyle = 'rgba(47,28,20,.78)'; ctx.fillRect(0, 670, W, 50); text('Chapter 1: hold the street against MegaLeaf. Chapter 2: six kitchens, six suspects, one empty chair.', 640, 696, 23, '#fff3d0');
    },
  },
  names: {
    update(dt) { state.t += dt; if (!formDone) form({ title: 'Before we open', fields: [['Your name', 'Sage Romero', 16], ["Your shop's name", 'Leaf It to Me', 20]], button: "Let's eat", done: ([p, s]) => { state.meta.player = p; state.meta.shop = s; save(); morning(); } }); },
    draw() { backdrop('bg_street'); person('dev', 'happy', 200, 724, 1.1); },
  },
  story: {
    buttons() {
      const s = state.story, l = s.lines[s.i]; if (l[0] === 'choice' && !s.said) return l[3].map((q, i) => ({ x: 420 + i * 230, y: 634, w: 210, h: 60, label: q, f: i ? '#a5622f' : GREEN, act() { if (!i) return scenes.story.next(); sfx.tap(); s.chars = 0; if (s.yes < SELL.length) s.said = SELL[s.yes++]; else { s.lines.splice(s.i, 1, ...SOLD); sfx.lose(); } } }));
      return [{ x: 0, y: 0, w: W, h: H, ghost: true, act: () => { const w = fill((s.said || l)[2]); if (s.chars < w.length) s.chars = 999; else scenes.story.next(); } }, { x: 1150, y: 16, w: 112, h: 42, label: 'Skip', size: 18, f: '#6b4a38', act() { s.next(); } }];
    },
    next() { const s = state.story; sfx.tap(); s.chars = 0; if (s.said) { s.said = null; return; } if (++s.i >= s.lines.length) { s.i--; s.next(); } },
    update(dt) { state.t += dt; const s = state.story, l = s.said || s.lines[s.i], w = fill(l[2]); s.on = s.chars ? s.on + dt : 0; s.off = s.chars < w.length ? 0 : (s.off || 0) + dt; if (s.chars < w.length) {
      if (s.rest > 0 && s.chars) s.rest -= dt; else { const a = Math.floor(s.chars), was = s.lips; s.rest = 0; s.chars += dt * tune.talk_speed; const b = Math.floor(s.chars); if (b > a && (w[b] === ' ' || w[b] === '"')) s.rest = tune.talk_pause * ('.!?'.includes(w[b - 1]) ? 1 : ',:;'.includes(w[b - 1]) ? 0.45 : 0); s.lips = lips(w, s.chars); if (s.lips && s.lips !== was && l[0] !== 'narr') tone((l[0] === 'legion' ? 70 : l[0] === 'bot' ? 880 : 190 + Math.abs(ART.hash(l[0])) % 260) * [1, 0.97, 1.08, 0.92][s.lips], 0.05, 'triangle', 0.08); }
    } music(s.id === 'scout' || STORY[s.id].dark ? 'legion' : 'shop'); runButtons(this.buttons()); },
    draw() {
      const s = state.story, l = s.said || s.lines[s.i], bg = (l[0] !== 'new' && l[0] !== 'choice' && l[3]) || STORY[s.id].bg; ctx.fillStyle = '#8a4d22'; ctx.fillRect(0, 0, W, H); if (bg === 'bg_shop') drawRoom(); else if (bg === 'bg_arena') { ctx.save(); ctx.scale(1.3, 1.3); ART.draw(ctx, bg, -150, 0, { ax: 0, ay: 0 }); ctx.restore(); } else backdrop(bg);
      if (bg === 'bg_parking') { ctx.save(); ctx.translate(360, 262); ctx.rotate(-0.06); text('PARKNG LOT', 0, 0, 92, '#2b3a67'); ctx.restore(); } else if (STORY[s.id].set) STORY[s.id].set(s); if (bg !== 'bg_legion' && bg !== 'bg_parking') { ctx.fillStyle = 'rgba(47,28,20,.22)'; ctx.fillRect(0, 0, W, H); } const cast = []; for (let i = 0; i <= s.i; i++) { const w = s.lines[i][0]; if (ART.PEOPLE[w] && !cast.includes(w)) cast.push(w); } const card = l[0] === 'item' || l[0] === 'clue', who = l[0] === 'new' || l[0] === 'item' ? 'dev' : l[0] === 'choice' ? 'blaine' : l[0], other = cast.filter(w => w !== who).pop(), left = w => ['dev', 'cobb'].includes(w) || (w !== 'blaine' && w !== 'crispin' && cast.indexOf(w) % 2 === 0 && !cast.includes('dev'));
      const line = fill(l[2] || ''), going = live => live && s.chars < line.length, seen = s.seen = s.seen || {}, moods = {}; for (const q of s.lines.slice(0, s.i)) if (ART.PEOPLE[q[0]] && ['happy', 'ok', 'mad'].includes(q[1])) moods[q[0]] = q[1];
      const put = (w, mood, live) => { // whoever talks steps forward; the other one listens, nods and blinks
        const L = left(w), v = seen[w] = seen[w] && state.t - seen[w].last < 0.2 ? seen[w] : { at: state.t, near: live ? 1 : 0 }; v.near += ((live ? 1 : 0) - v.near) * 0.12; v.last = state.t; const come = 1 - Math.pow(1 - clamp((state.t - v.at) / 0.45, 0, 1), 3), x = (L ? 300 : 960) + (L ? -1 : 1) * ((1 - come) * 460 - v.near * 14), h = Math.abs(ART.hash(line)) % 10;
        ctx.save(); if (v.near < 0.97) ctx.filter = `brightness(${0.88 + 0.12 * v.near})`; person(w, mood, x, 566, 1.08 + 0.08 * v.near, { id: 2, lean: (L ? 1 : -1) * 0.022 * v.near, nod: !live, talk: going(live), mouth: going(live) && !(s.rest > 0) ? s.lips : 0, side: L ? 1 : -1, hand: live && h < 6 ? clamp((s.on - 0.15) / 0.3, 0, 1) * clamp(1 - (s.off - 0.5) / 0.4, 0, 1) : 0, kind: /\?|\byou|\bthat\b|\bthere\b/i.test(line) && h % 2 ? 'point' : 'open' }); ctx.restore();
      };
      if (l[0] !== 'legion' && l[0] !== 'narr' && l[0] !== 'clue' && bg !== 'bg_parking') { if (other && left(other) !== left(who) && l[0] !== 'new' && !card && !(bg === 'bg_legion')) put(other, moods[other] || 'ok', false); if (ART.PEOPLE[who]) put(who, l[0] === 'new' || card || l[0] === 'choice' ? 'happy' : l[1], true); }
      if (l[0] === 'new') { panel(610, 126, 540, 380, '#fff1c9', { r: 24 }); text('NEW INGREDIENT', 880, 168, 25, '#a5622f', 'center', DISPLAY); const k = l[1], b = ING[k].bottle; ART.draw(ctx, b ? 'bottle_' + k : 'raw_' + k, 880, 306 + Math.sin(state.t * 2.4) * 6, { s: b ? 1 : 1.05, ay: 0.5 }); text(ING[k].name, 880, 462, 42, INK, 'center', DISPLAY); if (state.meta.day === 1) text('(and tomato, cucumber and ranch)', 880, 492, 20, INK); }
      if (card) drawStoryCard(l); if (STORY[s.id].twist && s.i === s.lines.length - 1) drawTwist(STORY[s.id].twist);
      if (TRICKS[s.id] && s.i === s.lines.length - 1 && !s.said) { panel(180, 16, 920, 78, '#14797d', { sh: '#0e5c60' }); text("MegaLeaf's move: " + TRICKS[s.id].name, 640, 40, 24, '#fff', 'center', DISPLAY); text(TRICKS[s.id].tip, 640, 72, 22, '#dffaf8'); }
      const legion = l[0] === 'legion', bot = l[0] === 'bot', narr = l[0] === 'narr' || l[0] === 'choice'; panel(110, 552, 1060, 148, legion ? '#1b1429' : bot ? '#1e2430' : narr ? '#f0dfbd' : CREAM, { r: 22, key: legion ? 'l' : '' }); const name = legion ? 'The Legion' : bot ? "Dev's console" : l[0] === 'new' || l[0] === 'item' ? 'Dev' : l[0] === 'clue' ? 'A clue' : l[0] === 'choice' ? '' : narr ? '' : ART.PEOPLE[l[0]].label;
      if (name) { ctx.font = `22px ${DISPLAY}`; panel(140, 530, ctx.measureText(name).width + 40, 42, l[0] === 'blaine' || l[0] === 'crispin' ? TEAL : legion ? '#5a2140' : bot ? '#3b4660' : l[0] === 'stranger' || l[0] === 'cobb' ? '#5a4a7a' : GREEN, { r: 10 }); text(name, 160, 551, 22, '#fff', 'left', DISPLAY); }
      const whole = fill(l[2]), font = bot ? MONO : BODY, ink = legion ? '#ffe08a' : bot ? '#a8e07a' : INK, ls = wrap(whole, 990, 28, font); let left2 = Math.floor(s.chars); ls.forEach((q, i) => { text(q.slice(0, Math.max(0, left2)), 145, 598 + i * 33, bot ? 25 : 28, ink, 'left', font); left2 -= q.length + 1; }); if (s.chars >= whole.length && l[0] !== 'choice') text('tap to go on', 1140, 680, 20, legion || bot ? ink : '#8a5a34', 'right'); this.buttons().forEach(drawButton);
    },
  },
  play: {
    buttons: playButtons,
    update(dt) {
      if (formDone) { clicks = []; return; } state.t += dt; state.slide = Math.max(0, state.slide - dt / 0.2); const D = state.day, rush = state.line.length >= 3 || !!state.cook; music(rush ? 'rush' : 'shop'); runButtons(this.buttons()); if (scene !== 'play') return;
      updateHands(dt); if (state.news && (state.news.t -= dt) <= 0) state.news = null; updateChop(dt); updateCat(dt); updateTables(dt); updateDev(dt); updateGrill(dt); updateFx(dt); updateLine(dt); updateTap(dt); state.lampT = Math.max(0, (state.lampT || 0) - dt); if (state.cook) return updateCook(dt); D.t += dt; while (D.arrive.length && D.arrive[0] <= D.t) { D.arrive.shift(); addCustomer(); } if (!state.line.length && D.arrive.length && D.arrive[0] - D.t > 4 && D.n) D.arrive[0] = D.t + 1.5; updateTricks(dt); if (!D.arrive.length && !state.line.length && !state.leaving.length) endDay();
    },
    draw() {
      const s = state.slide * state.slide, k = state.view === 'kitchen'; if (s > 0) { ctx.save(); ctx.translate(0, k ? -(1 - s) * H : (1 - s) * H); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); k ? this.shop(false) : this.kitchen(false); ctx.restore(); }
      ctx.save(); ctx.translate(0, k ? s * H : -s * H); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); k ? this.kitchen(true) : this.shop(true); ctx.restore(); drawHud(); this.buttons().slice(0, state.popup ? 0 : 2).forEach(drawButton); drawFx(); drawNews();
    },
    buttonsOf(live) { if (live) this.buttons().slice(state.popup ? 0 : 2).forEach(drawButton); },
    shop(live) {
      drawShop(); const c = state.line[0], avo = avoNow(); if (state.lampT > 0) for (const lx of [362, 1168]) { ctx.save(); ctx.globalAlpha = state.lampT; ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(lx, 108, 60 + 60 * (0.5 - state.lampT), 0, 7); ctx.fill(); ctx.restore(); }
      if (avo && avo[1] < 600) ART.draw(ctx, 'avocado_stolen', avo[0], avo[1], { s: 0.7, ay: 0.5, rot: avo[2] }); if (state.cook) { person('blaine', state.cook.round === 3 ? 'ok' : 'happy', 716, 612, 0.86, { id: 1 }); person('crispin', 'ok', 902, 612, 0.8, { id: 4 }); }
      for (let i = state.line.length - 1; i >= 0; i--) { const q = state.line[i], [, s, y] = SPOTS[Math.min(i, 4)]; q.s = q.s ? q.s + (s - q.s) * 0.12 : s; q.y = q.y ? q.y + (y - q.y) * 0.12 : y; if (i === 0 || !q.flip) person(q.who, q.mood, q.x, q.y, q.s, { walk: q.walk, id: q.id, live: true, foot: FOOT, tap: tapping(q), flipped: q.flip, top: 44, ...living(q, i === 0 && q.ready ? q.words : '') }); } for (const q of state.leaving) person(q.who, q.mood, q.x, q.y || FOOT, q.s || 1.22, { walk: q.out < 1.2, joy: q.mood === 'happy' && q.bowl && q.out >= 1.2, id: q.id, alpha: clamp(q.out * 1.6, 0, 1), foot: FOOT, flipped: q.flip, top: 44, ...(q.quip ? speaks(q, q.quip) : {}), side: -1 });
      const m = state.mascot, u = trick('mascot') && m.on > 0 ? clamp(Math.min(m.on, (easy() ? tune.mascot_wait : tune.mascot_time) - m.on) * 4, 0, 1) : 0; if (u) person('crispin', m.hits ? 'mad' : 'happy', 150, 530 + (1 - u) * 460, 0.96, { id: 9, foot: FOOT, ...speaks(m, easy() ? 'Ha HA! I steal!' : 'Ha HA! Your line is mine! Ha HA HA! Ha HA!') }); if (!state.cook) drawChats(); ART.draw(ctx, 'counter', 0, 470, { ax: 0, ay: 0 }); drawCatCounter(); if (avo && avo[1] >= 600) ART.draw(ctx, 'avocado_stolen', avo[0], avo[1], { s: 0.7, ay: 0.5, rot: avo[2] }); if (c && c.ready) tapWords(c, c.x, 588, 1); if (u === 1) { panel(36, 100, 232, 50, TEAL, { r: 10 }); text(easy() ? '"Ha HA! I steal!"' : `Shoo him! ${3 - m.hits} taps`, 152, 126, 24, '#fff'); }
      const done = state.leaving.find(q => q.bowl && q.out > 0.7); if (done || state.bowl.length) drawBowl(518, 700, done ? done.bowl : state.bowl, 0.66); drawDev(); if (!state.line.length && !state.cook && !state.leaving.length) { panel(SAY.x, SAY.y, 330, 48, 'rgba(47,28,20,.72)', { r: 12, ink: 0 }); text('Next customer on the way...', SAY.x + 165, SAY.y + 25, 24, '#fff3d0'); }
      for (const q of state.leaving) if (q.quip && q.out > 0.5 && !(c && c.ready)) bubble(q.quip, SAY.x, SAY.y, 330, 27, { tail: 'left' }); drawOrder(c); this.buttonsOf(live);
      const st = grillStage(); if (st === 'done' || st === 'burnt') { const hot = Math.sin(state.t * 9) > 0; panel(624, 580, 236, 40, st === 'burnt' ? '#3a2219' : hot ? GOLD : '#ffe08a', { r: 10, ink: 3 }); text(st === 'burnt' ? `The ${ING[state.grill.k].name.toLowerCase()} burnt` : `The ${ING[state.grill.k].name.toLowerCase()} is done!`, 742, 601, 23, st === 'burnt' ? '#ff9b85' : INK); }
      const hint = hintFor(c); if (live && hint) { ctx.save(); ctx.globalAlpha = 0.6 + 0.4 * Math.sin(state.t * 6); ctx.strokeStyle = GOLD; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(616, 622, 252, 96, 20) : ctx.rect(616, 622, 252, 96); ctx.stroke(); ctx.restore(); }
    },
    kitchen(live) {
      const c = state.line[0], sig = state.cook && state.cook.round === 3, hint = hintFor(c); ART.draw(ctx, 'bg_kitchen', 0, 0, { ax: 0, ay: 0 }); drawTrays(hint); drawBottles(hint); drawCatTray(); drawDevCard(); drawGrill(); if (state.chop) { drawBoard(); chopTag(state.meta.day === 1 && !state.chop.done.some(Boolean) ? 'Swipe up and down here!' : ''); } else drawMix(state.bowl); drawTicket(c);
      if (sig && !state.bowl.length) text('Up to ' + tune.sign_max + ' portions. No clock.', BOWL.x, 236, 24, INK);
      if (state.popup) { const k = state.popup.k; ctx.fillStyle = 'rgba(47,28,20,.45)'; ctx.fillRect(0, 210, 606, 510); panel(30, 330, 550, 264, '#fff1c9', { r: 22 }); ART.draw(ctx, 'raw_' + k, 128, 388, { s: 0.36, ay: 0.5 }); text(state.trays[k] ? `More ${ING[k].name.toLowerCase()}?` : `Out of ${ING[k].name.toLowerCase()}!`, 214, 388, 25, INK, 'left', DISPLAY); }
      this.buttonsOf(live); if (!state.chop && !state.popup) drawBottleInHand(); const tip = live && !state.chop && !state.popup ? state.meta.day === 1 && !state.cook ? handHint(hint) : state.pourer ? 'Zigzag over the bowl!' : '' : ''; if (tip) { ctx.save(); ctx.globalAlpha = 0.75 + 0.25 * Math.sin(state.t * 6); outlined(tip, 291, 608, 27, GOLD, INK, 8); ctx.restore(); }
    },
  },
  night: {
    buttons() { const l = state.tab === 'decor' ? decorCards() : UPGRADES.map((u, i) => { const n = up(u.id), max = n >= u.cost.length, x = 520 + (i % 2) * 366, y = 128 + Math.floor(i / 2) * 116; return { x, y, w: 354, h: 106, ghost: true, u, n, max, off: max || state.meta.money < u.cost[n], act() { state.meta.money -= u.cost[n]; state.meta.up[u.id] = n + 1; state.night.line = u.gripe[n]; state.night.t = 0; state.night.mad = true; sfx.buy(); save(); } }; }); l.push({ x: 886, y: 594, w: 354, h: 84, label: state.meta.day >= LAST_DAY ? 'To the cook-off' : `Sleep until day ${state.meta.day + 1}`, size: 23, act: nextDay }); nightTabs(l); return l; },
    update(dt) { state.t += dt; state.night.t += dt; if (state.cat) state.cat.joy = Math.max(0, state.cat.joy - dt); music('shop'); runButtons(this.buttons()); updateFx(dt); },
    draw() {
      drawRoom(); ctx.fillStyle = 'rgba(26,20,48,.72)'; ctx.fillRect(0, 0, W, H); const D = state.day, m = state.meta; outlined(`Day ${m.day} is done`, 40, 52, 34, '#fff3d0', INK, 8, 'left'); const decorating = state.tab === 'decor'; if (decorating) drawPreview(); else { panel(40, 92, 430, 330, '#fffaf0', { r: 6 });
      const row = (a, b, y, c = INK) => { text(a, 66, y, 23, c, 'left'); text(b, 444, y, 23, c, 'right'); }; let y = 122; row(`Perfect ${D.perfect} · Close ${D.ok} · Wrong ${D.bad}`, `${D.walk + D.stolen} left`, y); row('Sales', '+' + money(Math.round(D.sales)), y += 38); row('Tips', '+' + money(Math.round(D.tips)), y += 32); if (D.fine) row('Inspection fine', '-' + money(D.fine), y += 32, RED); row('Rent', '-' + money(D.rent), y += 32, RED); row('Portions spoiled', D.spoiled, y += 32, '#8a5a34'); ctx.fillStyle = INK; ctx.fillRect(64, y + 20, 382, 3); text('In the till', 66, y + 48, 26, INK, 'left', DISPLAY); text(money(Math.floor(m.money)), 444, y + 48, 30, GREEN, 'right', DISPLAY);
      text(!isOpen() ? 'Your reputation' : 'Whose street is it?', 66, 356, 21, '#8a5a34', 'left'); const df = Math.round(m.favour - D.favour0); text(`${df >= 0 ? '+' : ''}${df} today`, 444, 356, 21, df >= 0 ? GREEN : RED, 'right'); favourBar(64, 376, 382, true); } if (hasCat()) ART.draw(ctx, state.cat.joy > 0 ? 'cat_wake' : 'cat_curl', 424, 102 + Math.sin(state.t * 2), { s: 0.66 });
      person('dev', state.night.mad ? 'mad' : 'ok', 130, 724, 0.68, { id: 1, ...speaks(state.night, state.night.line), hand: 0 }); bubble(state.night.line, 230, 452, 260, 23, {}); text(decorating ? 'Tap to buy it, and again to take it down. Some people only come in for the right wall.' : 'Dev installs them overnight, and has opinions.', 880, 100, 21, '#e8dcc2');
      for (const b of this.buttons()) { if (b.d) { drawDecorCard(b); continue; } if (!b.u) { drawButton(b); continue; } const hot = !b.off && !ptr.touch && inside(b, ptr.x, ptr.y); panel(b.x, b.y - (hot ? 2 : 0), b.w, b.h, b.max ? '#cfe3b4' : b.off ? '#cdbfa6' : '#fff1c9', { r: 14, sh: 'rgba(0,0,0,.14)' }); const d = ART.defs[b.u.art]; ART.draw(ctx, b.u.art, b.x + 48, b.y + 53, { s: Math.min(74 / d.w, 82 / d.h), ay: 0.5 }); text(b.u.name, b.x + 94, b.y + 26, 18, INK, 'left', DISPLAY); para(b.u.what, b.x + 94, b.y + 54, 180, 20, INK); text(b.max ? 'Done' : '$' + b.u.cost[b.n], b.x + b.w - 18, b.y + 28, 22, b.max || !b.off ? GREEN : '#7a5a45', 'right', DISPLAY); for (let i = 0; i < b.u.cost.length; i++) { ctx.fillStyle = i < b.n ? GREEN : '#b3a083'; ctx.fillRect(b.x + b.w - 18 - (b.u.cost.length - i) * 20 + 4, b.y + 82, 15, 9); } }
    },
  },
  verdict: {
    buttons() { return state.verdict.t > 6.4 ? [{ x: 880, y: 620, w: 330, h: 74, label: state.verdict.win ? 'You won!' : 'Oh no.', sub: 'go on', size: 25, act() { if (state.verdict.win) startStory('win', () => tellAfter(() => { state.gained = 'win'; legionInvite(); try { localStorage.removeItem(SAVE); } catch (e) { /* nothing saved */ } sfx.win(); go('results'); })); else startStory('lose', () => { sfx.lose(); go('over'); }); } }] : [{ x: 0, y: 0, w: W, h: H, ghost: true, act() { state.verdict.t = 6.5; } }]; },
    update(dt) { state.t += dt; const v = state.verdict, a = v.t; v.t += dt; for (let i = 0; i < 5; i++) if (a < 1 + i * 1.1 && v.t >= 1 + i * 1.1) i === 4 ? (v.win ? sfx.win() : sfx.lose()) : sfx.chop(); music('rush'); runButtons(this.buttons()); },
    draw() {
      const v = state.verdict, m = state.meta; ctx.save(); ctx.scale(1.64, 1.64); ART.draw(ctx, 'bg_arena', -250, 0, { ax: 0, ay: 0 }); ctx.restore(); ctx.fillStyle = 'rgba(26,20,48,.35)'; ctx.fillRect(0, 0, W, H); outlined('The verdict', 640, 56, 48, '#fff3d0'); person('stranger', v.t > 5.4 && v.win ? 'happy' : 'ok', 190, 724, 0.9);
      panel(60, 104, 420, 300, '#e6dff0', { r: 18 }); text(`"${m.bowl}"`, 270, 134, 24, '#5a4a7a', 'center', DISPLAY); state.sign.rows.forEach((r, i) => { if (v.t > 0.6 + i * 0.35) { text(r[0], 84, 174 + i * 33, 23, INK, 'left'); text(r[1] > 0 ? '+' + r[1] : r[1], 458, 174 + i * 33, 23, r[1] > 0 ? GREEN : RED, 'right', DISPLAY); } });
      panel(520, 104, 700, 400, '#fffaf0', { r: 14 }); text(m.shop, 920, 140, 21, GREEN, 'center', DISPLAY); text('MegaLeaf', 1130, 140, 21, '#14797d', 'center', DISPLAY); v.rows.forEach((r, i) => { const y = 194 + i * 54; text(r[0], 550, y, 27, INK, 'left'); if (v.t > 1 + i * 1.1) { text(r[1], 920, y, 34, r[1] >= r[2] ? GREEN : INK, 'center', DISPLAY); text(r[2], 1130, y, 34, r[2] > r[1] ? '#14797d' : INK, 'center', DISPLAY); } }); ctx.fillStyle = INK; ctx.fillRect(548, 394, 644, 4); if (v.t > 5.4) { text('Total', 550, 446, 32, INK, 'left', DISPLAY); text(v.you, 920, 446, 54, v.win ? GREEN : INK, 'center', DISPLAY); text(v.them, 1130, 446, 54, v.win ? INK : '#14797d', 'center', DISPLAY); } drawBowl(660, 676, state.signBowl, 0.9); this.buttons().forEach(drawButton);
    },
  },
  pause: {
    buttons() { return [{ x: 500, y: 300, w: 280, h: 70, label: 'Keep going', act() { go(state.back); } }, { x: 500, y: 386, w: 280, h: 60, label: muted ? 'Sound on' : 'Sound off', size: 21, f: '#5b6fa8', act() { setMuted(!muted); } }, { x: 500, y: 462, w: 280, h: 60, label: 'Quit to title', size: 21, f: '#a5622f', act() { reset(); go('title'); } }]; },
    update(dt) { runButtons(this.buttons()); },
    draw() { const b = state.back; scene = b; scenes[b].draw(); scene = 'pause'; ctx.fillStyle = 'rgba(26,20,48,.8)'; ctx.fillRect(0, 0, W, H); outlined('Paused', 640, 180, 72, '#fff3d0', INK, 14); text('Dev is standing very still. The game saves each night.', 640, 252, 25, '#ffe9bd'); this.buttons().forEach(drawButton); },
  },
  over: {
    buttons() { return [{ x: 470, y: 500, w: 340, h: 88, label: `Back to day ${RETRY_DAY}`, sub: 'you keep your upgrades', size: 27, act() { const m = state.meta; m.day = RETRY_DAY; m.favour = m.favourBack; m.heard = 0; state.cook = null; save(); morning(); } }]; },
    update(dt) { state.t += dt; runButtons(this.buttons()); },
    draw() { backdrop('bg_street'); ctx.fillStyle = 'rgba(26,20,48,.6)'; ctx.fillRect(0, 0, W, H); person('dev', 'ok', 230, 724, 1); person('blaine', 'happy', 1050, 724, 1); outlined('MegaLeaf wins', 640, 190, 68, '#8fe6e2', INK, 14); const v = state.verdict; if (v) text(`${v.you} to ${v.them}. ${v.them - v.you < 15 ? 'That was close.' : 'It is only a save file.'}`, 640, 280, 34, '#fff3d0'); text('A better reputation wins the crowd. The stranger’s riddles say what the judge likes.', 640, 350, 25, '#ffe9bd'); this.buttons().forEach(drawButton); },
  },
  results: {
    buttons() { return [{ x: 390, y: 606, w: 330, h: 76, label: 'On to Chapter 2', size: 25, act() { startLegion(); } }, { x: 736, y: 616, w: 154, h: 60, label: 'Title', size: 21, f: '#6b4a38', act() { reset(); go('title'); } }]; },
    update(dt) { state.t += dt; music('legion'); runButtons(this.buttons()); },
    draw() { const m = state.meta; backdrop('bg_legion'); ctx.fillStyle = 'rgba(18,13,28,.62)'; ctx.fillRect(0, 0, W, H); outlined('Chapter 1 complete', 640, 96, 62, GOLD, INK, 14); text('Chapter 2: The Legion of Bowls. Six kitchens, and one of them sold you out.', 640, 162, 28, '#ffe9bd'); panel(390, 206, 500, 366, '#fffaf0', { r: 14 }); text(m.shop, 640, 246, 28, GREEN, 'center', DISPLAY); [['Head chef', m.player], ['Signature bowl', m.bowl || 'none'], ['Bowls served', m.served], ['Perfect bowls', m.perfect], ['Money earned', money(Math.round(m.earned))], ['Street favor', Math.round(m.favour) + '%'], ['Cook-offs it took', m.tries]].forEach(([a, b], i) => { text(a, 422, 292 + i * 38, 25, '#8a5a34', 'left'); text(b, 858, 292 + i * 38, 25, INK, 'right'); }); this.buttons().forEach(drawButton); person('cobb', 'happy', 180, 724, 0.95); person('dev', 'happy', 1090, 724, 0.95); },
  },
};

// ---- Loop: fixed step, frame time clamped ---------------------------------------------------
function step() { scenes[scene].update(STEP); clicks = []; }
let last, acc = 0;
function tick() { const now = clock.now(); acc += Math.min(now - last, 0.25); last = now; while (acc >= STEP) { step(); acc -= STEP; } drawFrame(); }
function drawFrame() { scenes[scene].draw(); drawFiles(); ART.drawWaiting(); }
function frame() { tick(); requestAnimationFrame(frame); }
function timer() { if (document.visibilityState === 'visible' && clock.now() - last > 0.1) tick(); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && ['play', 'kday'].includes(scene) && !formDone) { state.back = scene; go('pause'); } });

// ---- What a check can read and drive ----------------------------------------------------------
window.game = {
  get scene() { return scene; }, get state() { return state; }, get events() { return events; },
  step(n = 1, draw = true) { for (let i = 0; i < n; i++) step(); if (draw) drawFrame(); },
};
ART.load(); if (document.fonts) { document.fonts.load(`20px 'Bowlby One'`); document.fonts.load(`20px 'Patrick Hand'`); }
reset();
function boot() { // ?scene=play&day=6 opens that day at once; ?scene=verdict and the like need the game played to them
  const want = params.get('scene'), day = Number(params.get('day')); if (day) state.meta.day = clamp(day, 1, LAST_DAY + 1); scene = 'title';
  if (want === 'play') { startDay(); if (params.get('view') === 'kitchen') { state.view = 'kitchen'; state.slide = 0; } } else if (want === 'story') { const id = params.get('id') || state.meta.day; if (Number(id)) state.meta.day = Number(id); startStory(id, startDay); } else if (want === 'cook') { state.meta.day = LAST_DAY + 1; startCook(Number(params.get('round')) || 1); if (Number(params.get('round')) > 1) state.cookScore = { you: [40, 45, 0], them: [50, 38, 0] }; } else if (want && scenes[want]) scene = want;
}
function run() { last = clock.now(); if (params.get('manual') === '1') drawFrame(); else { requestAnimationFrame(frame); setInterval(timer, 50); } } // legion.js, loaded last, calls boot() and run()

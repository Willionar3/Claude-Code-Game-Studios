// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does the game turning on you, once, make Dev's files worth finding?
// Date: 2026-12-23
// What losing the fight costs: Chapter 1 again, all of its days, with you as the assistant. He stands at the
// counter and is loved. You fill trays, work the grill, read him his riddles, and hide the real Dev's files
// when he is not looking. When the chapter ends, the game erases itself and starts from nothing.
'use strict';

const job = () => deal().job || (deal().job = { day: 1, hid: 0, served: 0, left: 0, up: {} }), jobCook = () => job().day > LAST_DAY;
function jobMeta() { const j = job(), d = Math.min(j.day, LAST_DAY); state.meta = { ...dealMeta(d), up: { ...j.up } }; }
function jobMorning() { reset(); mode = 'job'; ART.PEOPLE.you.label = deal().player || 'You'; ART.PEOPLE.dev.label = deal().player || 'Dev'; jobMeta(); startStory(jobCook() ? 'jobcook' : 'job' + job().day, startJob); }
{ const was = reset; reset = function () { was(); ART.PEOPLE.dev.label = 'Dev'; }; }
const filesDue = () => HIDE_DAYS.filter(d => d <= job().day).length > job().hid && !jobCook();
function startJob() {
  freshDay(); const j = job(), d = state.meta.day, big = jobCook(), n = Math.round((tune.job_customers + tune.job_customers_step * (j.day - 1)) * (big ? 1.6 : 1)), len = tune.job_day * (big ? 1.2 : 1); for (const k in state.trays) state.trays[k] = trick('heist') && k === 'avocado' ? 0 : ING[k].meat ? 1 : tune.job_left;
  Object.assign(state.day, { len, total: n, n: 0, recent: [], used: [], visits: big ? {} : visitsToday(n), arrive: Array.from({ length: n }, (_, i) => i ? len * (big ? 0.7 : 0.92) * (i + rng() * 0.5) / n : 0.4) }); state.mascot = { on: 0 }; state.jingle = { on: 0 }; state.view = 'kitchen'; state.slide = 0;
  state.job = { prep: tune.job_prep, next: 1, need: null, ask: null, say: '', sayT: 0, cry: 0, look: tune.job_look * 0.8, looking: 0, file: filesDue() ? 4 : 0, you: '', youT: 0, quiet: 0, note: '', noteT: 0 }; if (d === 1 && !big) state.job.sayT = 9, state.job.say = 'Fill the trays, please. Tap one, and swipe down through the food. I am going to stand in the doorway and look out.'; go('job');
}
function hisWords(s, t = 4.5) { const J = state.job; if (!J) return; J.say = fill(s); J.sayT = t; }
function jobSays(pool, i = '') { const J = state.job; if (!J || !JOBSAY[pool]) return; hisWords(pick(JOBSAY[pool]).replace(/\{i\}/g, i.toLowerCase()).replace(/^./, q => q.toUpperCase())); }
function youSay(s) { const J = state.job; J.you = s; J.youT = 5; J.quiet = 0; }

{ const was = float; float = function (x, y, s, ...r) { if (scene !== 'job') return was(x, y, s, ...r); was(304, y < 260 ? 440 + (y % 60) : y, String(s).replace(/ \+\$\d+/, ''), ...r); }; } // his thanks land on your board, not over the ticket

// ==== Him, at the counter: he takes from your trays, one thing at a time =======================================
function updateHim(dt) {
  const J = state.job, c = state.line[0]; if (!c || !c.ready) { J.need = null; J.ask = null; return; } if (J.who !== c) { J.who = c; J.next = 0.7; J.cry = 0; J.ask = null; const r = c.order.any ? Object.fromEntries(['lettuce', 'tomato', 'cucumber', 'ranch'].map(k => [k, 1])) : wanted(c.order.r); J.need = Object.keys(r).flatMap(k => Array(r[k]).fill(k)); if (c.order.t && !c.order.any) { J.ask = { left: Object.keys(r), got: [] }; jobSays('peek'); } }
  if (J.ask) { if (!J.ask.left.length) { J.ask = null; jobSays('right'); sfx.clean(); } return; } if ((J.next -= dt) > 0) return;
  if (!J.need.length) { J.who = null; serve(); state.view = 'kitchen'; state.slide = 0; state.mix = null; return; }
  const i = J.need.findIndex(k => ING[k].bottle || state.trays[k] > 0); if (i < 0) { J.next = 0.25; if ((J.cry -= 0.25) <= 0) { J.cry = 5; jobSays('wait', ING[J.need[0]].name); sfx.no(); } return; }
  const k = J.need.splice(i, 1)[0]; if (!ING[k].bottle) { state.trays[k]--; state.fx.push({ kind: 'drop', name: 'piece_' + k, from: trayAt(k), t: 0.18, life: 0.18 }); sfx.plop(); } else sfx.pour(); state.bowl.push(k); J.next = tune.job_hand;
}
function answer(k) { // he pressed Peek, and you are the one who reads the code
  const J = state.job, a = J.ask; if (a.got.includes(k)) return; if (a.left.includes(k)) { a.left = a.left.filter(q => q !== k); a.got.push(k); tone(660 + a.got.length * 110, 0.14, 'triangle', 0.2); return; } const c = state.line[0]; c.patience = Math.max(0.02, c.patience - tune.job_guess); jobSays('wrong'); sfx.no();
}
// The real Dev's files are still here. Hide one when he is not looking
const FILEAT = { x: 548, y: 322 };
function hideFile() {
  const J = state.job, j = job(); if (J.looking > 0) { J.file = 9; jobSays('caught'); sfx.bad(); return; } const n = j.hid++; keepFolder(); J.file = filesDue() ? 7 : 0; J.note = `You hid ${FILES[n][0]} ${HIDDEN[n]}.`; J.noteT = 5; [880, 1175, 1568].forEach((f, i) => tone(f, 0.18, 'square', 0.07, f, i * 0.09));
}
function updateJob(dt) {
  const J = state.job, D = state.day, open = J.prep <= 0; for (const k of ['sayT', 'youT', 'noteT', 'looking']) J[k] = Math.max(0, J[k] - dt); J.quiet += dt; if (J.quiet > 17) youSay(pick([...DEV.idle, ...DEV.sent.slice(0, 2).map(s => s.replace(/\{i\}/g, 'lettuce'))]));
  if (J.file > 1) J.file = Math.max(1, J.file - dt); if (J.looking <= 0 && (J.look -= dt) <= 0) { J.look = tune.job_look * (0.7 + rng() * 0.7); J.looking = tune.job_stare; if (J.sayT <= 0 && rng() < 0.4) jobSays('look'); }
  if (!open) { const a = Math.ceil(J.prep); J.prep -= dt; if (J.prep < 4 && Math.ceil(J.prep) < a) sfx.tap(); if (J.prep <= 0) { sfx.bell(); jobSays('open'); youSay(pick(DEV.open)); } return; }
  D.t += dt; while (D.arrive.length && D.arrive[0] <= D.t) { D.arrive.shift(); addCustomer().max *= tune.job_wait; } if (!state.line.length && D.arrive.length && D.arrive[0] - D.t > 2) D.arrive[0] = D.t + 0.8; updateHim(dt); if (!D.arrive.length && !state.line.length && !state.leaving.length) endJob();
}
function endJob() {
  const D = state.day, j = job(), ok = D.perfect + D.ok, u = JOBUP[j.day]; j.served += ok; j.left += D.walk; state.night = { t: 0, ok, bad: D.bad, walk: D.walk, up: u, line: pick(D.walk + D.bad ? JOBSAY.poor : JOBSAY.good), day: j.day }; if (u) j.up[u[0]] = (j.up[u[0]] || 0) + 1; j.day++; keepFolder(); state.chop = null; sfx.ok(); go(j.day > LAST_DAY + 1 ? 'jobout' : 'jobnight');
}
scenes.job = {
  buttons() {
    const J = state.job, l = hudButtons(); for (const k of traysNow()) { if (ING[k].meat) continue; const b = cell(k); l.push({ x: b.x, y: b.y, w: b.w, h: 118, ghost: true, act() { if (J.ask) return answer(k); this.chop(k); }, chop: scenes.job.chop }, { x: b.x, y: b.y + 118, w: b.w, h: 42, ghost: true, act() { scenes.job.chop(k); } }); }
    for (const k of MEATS.filter(q => known(q))) { const b = cell(k); l.push({ x: b.x, y: b.y, w: b.w, h: b.h, ghost: true, act() { if (J.ask) return answer(k); state.grill ? tapGrill() : state.trays[k] < cap(k) ? startGrill(k) : sfx.no(); } }); } for (const k of bottlesNow()) { const b = cell(k); l.push({ x: b.x, y: b.y, w: b.w, h: b.h, ghost: true, act() { J.ask ? answer(k) : sfx.no(); } }); }
    grillButtons(l); if (J.file === 1) l.push({ x: FILEAT.x - 36, y: FILEAT.y - 42, w: 76, h: 84, ghost: true, act: hideFile }); if (state.chop) l.push({ x: 14, y: 634, w: 420, h: 74, label: 'Done chopping', size: 24, f: '#a5622f', act() { state.chop = null; } }); else if (J.prep > 0) l.push({ x: 14, y: 634, w: 420, h: 74, label: 'Let him in', size: 24, act() { J.prep = 0.01; } }); return l;
  },
  chop(k) { if (trick('heist') && k === 'avocado' || state.trays[k] >= cap(k)) return sfx.no(); if (state.chop && state.chop.k === k) return; startChop(k); sfx.tap(); },
  update(dt) { state.t += dt; music(state.line.length > 2 ? 'rush' : 'shop'); if (runButtons(this.buttons())) strokes = []; if (scene !== 'job') return; updateChop(dt); updateGrill(dt); updateFx(dt); updateLine(dt); updateTap(dt); updateJob(dt); },
  draw() {
    const J = state.job, c = state.line[0]; ART.draw(ctx, 'bg_kitchen', 0, 0, { ax: 0, ay: 0 }); if (J.ask) for (const k of J.ask.got) glowCell(cell(k)); drawTrays(null); drawBottles(null); drawGrill(); this.him(J); if (state.chop) { drawBoard(); chopTag(''); } else { drawMix(state.bowl); if (c && c.ready && J.need && !J.ask) ART.draw(ctx, 'dev_open', 418 + Math.sin(state.t * 7) * 12, 700, { s: 1, rot: -0.5 }); }
    if (J.prep > 0) { panel(TICKET.x, TICKET.y, TICKET.w, TICKET.h, '#f3e6c6', { r: 8 }); text(`He comes in, in ${Math.ceil(J.prep)} seconds`, 304, 108, 34, INK, 'center', DISPLAY); text(jobCook() ? 'The whole street is behind him.' : 'The trays have to look like they were always full.', 304, 156, 24, '#8a5a34'); } else drawTicket(c);
    if (J.ask) { panel(14, 212, 580, 48, '#1e2430', { r: 8 }); text('He pressed Peek. Tap what it means:', 30, 237, 23, '#e8edf5', 'left'); J.ask.got.forEach((k, i) => ART.draw(ctx, 'piece_' + k, 388 + i * 48, 236, { s: 0.46, ay: 0.5 })); J.ask.left.forEach((_, i) => text('?', 388 + (J.ask.got.length + i) * 48, 237, 26, '#a8e07a', 'center', DISPLAY)); }
    else if (J.noteT > 0) { panel(14, 212, 580, 48, '#dfe6ff', { r: 8 }); text(J.note, 30, 237, 20, '#26304f', 'left'); } else if (J.youT > 0) { ctx.save(); ctx.globalAlpha = clamp(J.youT * 2, 0, 1); const s = `You hear yourself say: "${J.you}"`; para(s, 24, wrap(s, 570, 20).length > 1 ? 224 : 236, 570, 20, '#fff3d0'); ctx.restore(); }
    if (J.file === 1) { ART.draw(ctx, 'file_icon', FILEAT.x, FILEAT.y + Math.sin(state.t * 2) * 2, { s: 0.8, ay: 0.5, rot: Math.sin(state.t * 1.3) * 0.06 }); if (job().hid < 2) outlined(J.looking > 0 ? 'Not now' : 'Hide it', FILEAT.x - 4, FILEAT.y + 52, 19, J.looking > 0 ? '#ffb3a5' : '#fff3d0', INK, 6); }
    const rot = rotLevel(); if (rot > 0.2) glitch(rot * 0.7, 0, 'kitchen'); drawHud(); ctx.fillStyle = '#3a2219'; ctx.fillRect(132, 0, 408, 41); const p = clamp(state.day.t / state.day.len, 0, 1), hr = Math.floor(10 + p * 9); ctx.fillStyle = '#5b3a2a'; ctx.fillRect(136, 15, 140, 14); ctx.fillStyle = GOLD; ctx.fillRect(136, 15, 140 * p, 14); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(136, 15, 140, 14); text(J.prep > 0 ? 'Not open yet' : p >= 1 ? 'Closed' : `${(hr + 11) % 12 + 1}${hr >= 12 ? 'pm' : 'am'}`, 288, 22, 21, '#ffe9bd', 'left'); this.buttons().forEach(drawButton); drawFx();
  },
  him(J) { // where Dev's card used to be. He has a face now, and you have this
    const x = 617, y = 549, look = J.looking > 0, talk = J.sayT > 0; panel(x, y, 320, 158, look ? '#ffd9a0' : '#e9d2a4', { sh: '#c9ab74', key: 'him' }); ctx.save(); ctx.beginPath(); ctx.rect(x + 4, y + 5, 112, 146); ctx.clip(); if (look) { ctx.fillStyle = '#f5bf35'; ctx.fillRect(x + 4, y + 5, 112, 146); } person('dev', look ? 'ok' : 'happy', x + 60 + (look ? 0 : 14), y + 166, 0.44, { id: 5, flip: !look, ...(talk ? speaks(J, J.say) : {}), hand: 0 }); ctx.restore();
    const s = talk ? J.say : look ? 'He is looking at you.' : J.prep > 0 ? 'He is outside, looking at the sky.' : J.ask ? 'He is waiting for you to tell him.' : J.need && J.need.length ? `Next he needs ${ING[J.need[0]].name.toLowerCase()}.` : 'He is talking to somebody. He loves this.'; let z = 21; while (z > 15 && wrap(s, 190, z).length * z * 1.14 > 132) z--; const n = wrap(s, 190, z).length; para(s, x + 122, y + 78 - (n - 1) * z * 0.57, 190, z, INK, 'left', 1.14);
  },
};
scenes.jobnight = {
  buttons: () => [{ x: 850, y: 612, w: 380, h: 80, label: jobCook() ? 'Fill the trays' : `Wait for day ${job().day}`, sub: jobCook() ? 'the cook-off is today' : '', size: 24, act() { sfx.tap(); jobMorning(); } }],
  update(dt) { state.t += dt; music('legion'); runButtons(this.buttons()); updateFx(dt); },
  draw() {
    const N = state.night, m = deal(); drawRoom(); ctx.fillStyle = 'rgba(14,12,34,.78)'; ctx.fillRect(0, 0, W, H); outlined(`Day ${N.day}. He has gone home.`, 40, 60, 36, '#fff3d0', INK, 8, 'left'); person('you', 'ok', 1010, 600, 1.02, {}); panel(40, 110, 700, 220, '#fffaf0', { r: 8 });
    text(`${m.player} served`, 70, 156, 27, INK, 'left'); text(N.ok, 710, 156, 30, GREEN, 'right', DISPLAY); text('Wrong bowls, which were your fault', 70, 206, 27, INK, 'left'); text(N.bad, 710, 206, 30, INK, 'right', DISPLAY); text('Walked out, which was also your fault', 70, 256, 27, INK, 'left'); text(N.walk, 710, 256, 30, N.walk ? RED : INK, 'right', DISPLAY); text(`Files hidden: ${job().hid} of 9`, 70, 302, 23, '#6b769c', 'left');
    bubble(N.line, 40, 370, 560, 27, { f: '#fff1c9' }); text('He says that on his way out.', 60, 488, 21, '#b8ae9a', 'left'); if (N.up) { panel(40, 520, 700, 104, '#1e2430', { r: 8 }); text('UPDATE INSTALLED', 64, 548, 19, '#a8e07a', 'left', MONO); para(N.up[1], 64, 580, 650, 23, '#e8edf5'); } text('You do not sleep. You stand here, and you count the tiles.', 40, 668, 24, '#cfc6b0', 'left'); this.buttons().forEach(drawButton);
  },
};
scenes.jobout = { buttons: () => [], update(dt) { state.t += dt; const n = state.night; n.t += dt; music('legion'); if (n.t > 2.6) startStory('jobend', () => { mode = ''; go('restart'); state.t = 0; }); }, draw() { drawShopEmpty(); ctx.fillStyle = 'rgba(14,12,34,.6)'; ctx.fillRect(0, 0, W, H); outlined(`${deal().player} won.`, 640, 330, 64, GOLD, INK, 14); if (state.night.t > 1) text('Nobody looked at the trays.', 640, 410, 28, '#fff3d0'); } };
function drawShopEmpty() { ctx.save(); ctx.scale(1.3, 1.3); ART.draw(ctx, 'bg_arena', -150, 0, { ax: 0, ay: 0 }); ctx.restore(); }
// The chapter is over, so the game puts everything back, you included
const BOOT = ['> chapter 1 complete', '> erasing saves', '> erasing player: {P}', '> loading trays ... full', '> loading assistant ... Dev', '> new game'];
scenes.restart = {
  buttons: () => [], update(dt) { const a = state.t; state.t += dt; const n = Math.floor(state.t / 1.1); if (n !== Math.floor(a / 1.1) && n <= BOOT.length) tone(n > 5 ? 880 : 420, 0.07, 'square', 0.08); if (state.t > 9) { eraseAll(); go('title'); sfx.buy(); } },
  draw() { ctx.fillStyle = '#05060c'; ctx.fillRect(0, 0, W, H); BOOT.forEach((l, i) => { if (state.t > 1.1 * (i + 1)) text(l.replace('{P}', deal().player || 'you'), 300, 200 + i * 56, 27, i === 5 ? '#fff' : '#a8e07a', 'left', MONO); }); if (state.t > 5) { const p = clamp((state.t - 5) / 2.5, 0, 1); ctx.save(); ctx.globalAlpha = p; person('you', 'ok', 1030, 640, 0.9 * (1 - p * 0.15), {}); ctx.restore(); } if (state.t > 6.6) { ctx.save(); ctx.globalAlpha = clamp((state.t - 6.6) / 1.2, 0, 1); ctx.fillStyle = '#05060c'; ctx.fillRect(780, 200, 500, 460); person('dev', 'happy', 1030, 640, 0.77, {}); ctx.restore(); } },
};

// ==== To look at one part: ?scare=reveal, day, r1, r2, r3, win, lose, won&day=4, job&day=6, night, jobend, restart or title ======
if (TRYSCARE) {
  const day = clamp(Number(params.get('day')) || 1, 1, LAST_DAY + 1), q = TRYSCARE; if (params.get('fate')) setFate(params.get('fate')); state.t = 0;
  if (q === 'reveal') go('reveal'); else if (q === 'send') go('send'); else if (q === 'day') { startScare(); if (params.get('skip')) startDay(); } else if (/^r[123]$/.test(q)) startFight(Number(q[1])); else if (q === 'win') { mode = 'scare'; startFight(3); winRound(); } else if (q === 'lose') { startFight(2); hurtYou(99); } else if (q === 'won') { setFate('won'); state.meta.day = day; morning(); if (params.get('skip')) startDay(); } else if (q === 'scareend') { setFate('won'); go('scareend'); }
  else if (q === 'job' || q === 'night') { setFate('job'); job().day = day; job().hid = Number(params.get('hid') || HIDE_DAYS.filter(d => d < day).length); jobMorning(); if (params.get('skip') || q === 'night') startJob(); if (q === 'night') { Object.assign(state.day, { perfect: 6, walk: 1 }); endJob(); } } else if (q === 'jobend') { setFate('job'); job().hid = 9; mode = 'job'; state.meta = dealMeta(24); startStory('jobend', () => { mode = ''; go('restart'); state.t = 0; }); } else if (q === 'restart') { setFate('job'); go('restart'); }
  if (params.get('manual') === '1') drawFrame();
}

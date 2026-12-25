// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do a few quiet scenes after the cook-off make the Legion feel like something you were led to?
// Date: 2026-12-25
// Between winning the cook-off and the Legion of Bowls: the party, Blaine's last morning on the street, three quiet
// days and a letter, a visit after closing, and a walk to a door. Each scene has a little set of its own.
'use strict';

const nightOver = a => { ctx.fillStyle = `rgba(22,18,54,${a})`; ctx.fillRect(0, 0, W, H); };
const glowAt = (x, y, r, c) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(255,220,130,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
function sealAt(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.arc(0, 0, 46, 0, 7); ctx.fillStyle = '#a02b2b'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = '#f0c9a0'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.41; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 14, 4 + Math.sin(a) * 14); ctx.lineTo(Math.cos(a) * 33, 4 + Math.sin(a) * 33); ctx.stroke(); } ctx.beginPath(); ctx.arc(0, 6, 22, 0, Math.PI); ctx.fillStyle = '#f0c9a0'; ctx.fill(); ctx.restore(); }

const toLet = (x, y, w, h) => { panel(x, y, w, h, '#fff3d0', { r: 5, sh: '#d9c7a0' }); text('TO LET', x + w / 2, y + h / 2 + 1, h * 0.6, '#c8402f', 'center', DISPLAY); }; // MegaLeaf has gone
const AFTER = ['after1', 'after2', 'after3', 'after4', 'after5'];
function tellAfter(done, i = 0) { startStory(AFTER[i] || 'scout', i < AFTER.length ? () => tellAfter(done, i + 1) : done); }
Object.assign(STORY, {
  after1: { bg: 'bg_shop', lines: [
    ['narr', '', 'That night, the whole street is in {S}. Somebody put the chairs on the tables, for dancing. Somebody else put them back. It was Gus.'],
    ['gym', 'happy', 'Bro. We WON. I did not do anything, and we WON.'],
    ['dev', 'happy', 'I made confetti! It is one piece, copied four hundred times. Do not look at it closely.'],
    ['suit', 'happy', 'I stayed until the end. I have never seen the end of anything.'],
    ['crispin', 'happy', 'My first night as a free crouton! I know not what to do with my hands!'],
    ['dev', 'ok', 'He asked for a job, so I put him on the door. He is VERY good at the door.'],
    ['gran', 'ok', 'Somebody wash this fork, dear. Carefully. It has to go back.'],
    ['dev', 'ok', 'Go back where?'],
    ['gran', 'happy', 'Eat your salad.'],
    ['narr', '', 'The Stranger is not at the party. There is a clean bowl on the front step, and a very good tip.'],
  ], set() { // lights, a crowd at the tables, and confetti that never lands
    nightOver(0.34); [['teen', 500, 0], ['farmer', 610, 1], ['punk', 720, 2], ['influ', 830, 3], ['beard', 420, 4]].forEach(([w, x, i]) => person(w, 'happy', x, 452 - Math.abs(Math.sin(state.t * 3.2 + i * 1.3)) * 14, 0.44, { id: i })); for (let i = 0; i < 22; i++) { const x = i * 61, y = 66 + Math.sin(i / 21 * Math.PI * 3) ** 2 * 34; ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fillStyle = ['#ffd23f', '#ee8ac6', '#86cdea', '#b9e58c'][i % 4]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); glowAt(x, y, 46, 'rgba(255,220,130,.35)'); }
    for (let i = 0; i < 46; i++) { const y = (hash01(i) * 560 + state.t * (46 + hash01(i + 7) * 40)) % 560, x = hash01(i + 90) * W + Math.sin(state.t * 1.4 + i) * 18; ctx.save(); ctx.translate(x, y); ctx.rotate(state.t * 1.5 + i); ctx.fillStyle = ['#ffd23f', '#ee8ac6', '#86cdea', '#b9e58c', '#ee9468'][i % 5]; ctx.fillRect(-6, -3, 12, 7); ctx.restore(); }
  } },
  after2: { bg: 'bg_street', lines: [
    ['narr', '', 'The next morning. A man on a ladder takes the M off MegaLeaf. He looks relieved.'],
    ['blaine', 'ok', 'It is only this one. We still have three thousand, nine hundred and ninety-nine. I wanted you to hear it from me.'],
    ['dev', 'ok', 'Are you okay?'],
    ['blaine', 'ok', 'I filled in the form. There was a box for "reason we lost". I wrote "lettuce".'],
    ['bot', '', 'this.leave(); // am I allowed?'],
    ['dev', 'happy', 'You are allowed.'],
    ['narr', '', 'BowlBot rolls out of the front door. Then it goes back, and holds the door for Blaine.'],
    ['blaine', 'ok', 'One more thing. Head office got an envelope last week. No name on it, only a wax seal. They are very excited. I was not supposed to look.'],
    ['dev', 'mad', 'What was in it?'],
    ['blaine', 'ok', 'Bowls.'],
  ], set() { // the M is on the pavement
    ctx.fillStyle = '#1fa3a3'; ctx.fillRect(922, 188, 62, 50); ctx.fillStyle = '#14797d'; ctx.fillRect(934, 200, 5, 5); ctx.fillRect(966, 222, 5, 5); ctx.save(); ctx.translate(760, 548); ctx.rotate(-0.32); ctx.font = '900 92px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.strokeText('M', 0, 0); ctx.fillStyle = '#fff'; ctx.fillText('M', 0, 0); ctx.restore();
    ctx.lineCap = 'round'; for (const [w, c] of [[13, INK], [7, '#d9a45a']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(800, 556); ctx.lineTo(884, 176); ctx.moveTo(858, 556); ctx.lineTo(930, 176); for (let i = 1; i < 8; i++) { ctx.moveTo(800 + i * 10.5, 556 - i * 47); ctx.lineTo(858 + i * 9, 556 - i * 47); } ctx.stroke(); }
  } },
  after3: { bg: 'bg_shop', lines: [
    ['narr', '', 'Three quiet days. Nobody steals a customer. Nobody plays a jingle.'],
    ['teen', 'happy', 'It is so quiet that I took my headphones off. Did you know there is a bell on your door?'],
    ['dev', 'ok', 'I do not trust this. Quiet is what I put in right before something.'],
    ['rabbit', 'ok', 'There is somebody on the roof across the street. Trench coat. Eating a salad with a very long fork.'],
    ['dev', 'mad', 'See? SEE?'],
    ['narr', '', 'At noon, an envelope drops through the mail slot. Then the mail slot closes, and it is a wall again.'],
    ['dev', 'mad', 'We do not HAVE a mail slot.'],
    ['narr', '', 'The seal is a bowl with six spoons in it. Inside, there is one line: "Close at nine. Leave the light on. Bring your own knife."'],
    ['dev', 'ok', 'I have seen that seal. It was on the floor, under Gran\'s chair. I worked very hard to forget it.'],
  ], set(s) { toLet(880, 166, 268, 54); if (s.i < 5) return; const p = clamp((state.t - (s.mail = s.mail || state.t)) / 0.6, 0, 1), y = 270 - (1 - p) ** 2 * 400; ctx.save(); ctx.translate(640, y); ctx.rotate(-0.05 + Math.sin(state.t * 1.2) * 0.01); panel(-170, -105, 340, 210, '#2c2436', { r: 8, sh: '#1b1523' }); ctx.strokeStyle = '#55486a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-164, -98); ctx.lineTo(0, 22); ctx.lineTo(164, -98); ctx.stroke(); sealAt(0, 22, 1.05); ctx.restore(); } },
  after4: { bg: 'bg_shop', lines: [
    ['narr', '', 'Nine o\'clock. You turn the sign to CLOSED. The bell rings anyway.'],
    ['stranger', 'ok', 'You left the light on. Good. Some people do not.'],
    ['dev', 'mad', 'We are CLOSED. I drew that sign myself.'],
    ['stranger', 'ok', 'Five times I sat at this counter and gave you a riddle. You thought it was lunch.'],
    ['stranger', 'happy', 'It was also lunch.'],
    ['stranger', 'ok', 'There is a table, {P}. It is older than this street. One of its chairs has talked about you since spring.'],
    ['dev', 'ok', 'Chairs do not talk. I would have had to write that.'],
    ['stranger', 'ok', 'Get your knife. Bring your friend. Somebody has to hold the lamp.'],
    ['dev', 'happy', 'I get to hold the LAMP?'],
  ], set() { toLet(880, 166, 268, 54); ctx.fillStyle = '#fff3d0'; ctx.fillRect(201, 178, 84, 36); text('CLOSED', 243, 197, 19, '#c8402f', 'center', DISPLAY); nightOver(0.58); glowAt(640, 150, 330, 'rgba(255,214,120,.5)'); } },
  after5: { bg: 'bg_street', lines: [
    ['narr', '', 'You walk past the bakery. Past the bus stop. Past the place where the street usually ends.'],
    ['dev', 'ok', '{P}. I did not make this part. I stopped at the bus stop. There should be NOTHING here.'],
    ['stranger', 'ok', 'There has always been a door.'],
    ['narr', '', 'There is a door. It has no handle and no number. It has a spoon.'],
    ['dev', 'mad', 'Do not pull the spoon. {P}. Do NOT pull the spoon.'],
    ['narr', '', 'You pull the spoon. Behind the door, there are stairs, and they only go down.'],
    ['stranger', 'ok', 'Mind your head. One of them will be rude, and one will only whisper. Eat whatever they give you.'],
    ['stranger', 'happy', 'And now I can take off this coat. It has been extremely hot in here for a year.'],
  ], set(s) { // the street with its lights out, and the door it never had
    toLet(814, 176, 452, 78); nightOver(0.66); const open = clamp(((s.i >= 5 ? 1 : 0) - (s.door || 0)) * 0.08 + (s.door || 0), 0, 1); s.door = open; glowAt(640, 420, 250 + open * 130, `rgba(255,206,110,${0.28 + open * 0.42})`); panel(556, 214, 168, 344, '#5a4a7a', { r: 10, sh: '#40345a' }); ctx.fillStyle = '#120d1c'; ctx.fillRect(572, 230, 136, 328); if (open > 0) { ctx.fillStyle = `rgba(255,206,110,${open})`; for (let i = 0; i < 6; i++) ctx.fillRect(580 + i * 8, 540 - i * 42, 120 - i * 16, 22); } const w = 136 * (1 - open * 0.82); ctx.fillStyle = '#7a3f4e'; ctx.fillRect(572, 230, w, 328); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(572, 230, w, 328); if (open < 0.5) ART.draw(ctx, 'ico_spoon', 680, 404, { s: 0.6, ay: 0.5, rot: s.i >= 5 ? 0.6 : 0 });
  } },
});

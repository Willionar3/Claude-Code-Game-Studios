// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does the game turning on you, once, make Dev's files worth finding?
// Date: 2026-12-23
// The one who is not Dev, and you in his sweater. A PNG of the same name in assets/art/ replaces any of them
// (see ART.md). What is missing from his face, and the smiles on customers, are laid on top by scare.js.
'use strict';
(function () {
const { INK, rr, smooth, PEOPLE, MOODS } = ART, { def, shoulders } = ART.kit, CX = 150;
// The little face on every one of Dev's files: a cream plate and blue pixels. u is one pixel
const DOTS = [[-3, -3], [-3, -2], [2, -3], [2, -2], [-4, 0], [3, 0], [-3, 1], [2, 1], [-2, 2], [-1, 2], [0, 2], [1, 2]];
function smile(c, x, y, u) { c.fillStyle = '#fdfaf0'; c.fillRect(x - 5 * u, y - 4.4 * u, 10 * u, 8.8 * u); c.fillStyle = '#4b63b8'; for (const [a, b] of DOTS) c.fillRect(x + a * u, y + b * u, u + 0.5, u + 0.5); }
ART.smile = smile;
// ==== Not Dev: the same drawing, with the eyes too round and the grin too wide =============================
PEOPLE.notdev = { label: 'Dev', draw(p, m) {
  PEOPLE.dev.draw(p, 'ok'); const c = p.c; c.save(); c.strokeStyle = INK; c.lineJoin = 'round';
  c.fillStyle = '#e3ad85'; c.fillRect(103, 196, 94, 47); c.fillStyle = '#c08560'; c.beginPath(); c.moveTo(150, 196); c.lineTo(158, 214); c.lineTo(148, 214); c.fill();
  for (const x of [124, 177]) { c.fillStyle = '#fff'; c.lineWidth = 3.6; c.beginPath(); c.arc(x, 186, m === 'mad' ? 17 : 22, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(x, 186, m === 'happy' ? 2.6 : 3.8, 0, 7); c.fill(); }
  c.lineWidth = 3.6; c.beginPath(); if (m === 'mad') { c.fillStyle = '#4a1420'; c.ellipse(150, 238, 26, 13, 0, 0, 7); c.fill(); c.stroke(); } else {
    const low = m === 'happy' ? 278 : 256; c.fillStyle = m === 'happy' ? '#2a0a14' : '#fffbe8'; c.moveTo(92, 211); c.quadraticCurveTo(150, 232, 208, 211); c.quadraticCurveTo(198, low, 150, low); c.quadraticCurveTo(102, low, 92, 211); c.fill(); c.stroke();
    if (m === 'happy') { c.save(); c.clip(); c.fillStyle = '#fffbe8'; for (let x = 92; x < 210; x += 10) { c.beginPath(); c.moveTo(x, 208); c.lineTo(x + 10, 208); c.lineTo(x + 5, 240); c.fill(); c.beginPath(); c.moveTo(x, 282); c.lineTo(x + 10, 282); c.lineTo(x + 5, 254); c.fill(); } c.restore(); } else { c.lineWidth = 1.8; for (let x = 104; x < 200; x += 11) { c.beginPath(); c.moveTo(x, 216); c.lineTo(x + (150 - x) * 0.08, 252); c.stroke(); } }
  } c.restore();
} };
// ==== You, after: his green sweater, no face of your own, and your name on the tag ========================
PEOPLE.you = { label: 'You', draw(p, m) {
  const c = p.c; p.shape(shoulders(262, 100, 38, 42), { f: '#5b8f4e', sh: '#40703a' }); p.shape(smooth([[126, 226], [174, 226], [178, 276], [122, 276]]), { f: '#d9d4cb', sh: '#b5aea2' });
  p.shape(smooth([[CX - 64, 266], [CX - 34, 296], [CX, 304], [CX + 34, 296], [CX + 64, 266], [CX + 44, 250], [CX, 266], [CX - 44, 250]]), { f: '#4a7a40', sh: '#345c2e' });
  p.shape(smooth([[150, 88], [206, 112], [218, 172], [196, 230], [150, 250], [104, 230], [82, 172], [94, 112]]), { f: '#e4dfd6', sh: '#bcb5a8' });
  smile(c, 150, 172, 10); if (m === 'mad') { c.fillStyle = '#4b63b8'; c.fillRect(120, 190, 10, 10); c.fillRect(120, 206, 10, 10); }
  p.shape(rr(168, 316, 66, 34, 5), { f: '#fffaf0', w: 3 }); c.fillStyle = '#4b63b8'; for (let i = 0; i < 4; i++) c.fillRect(177 + i * 12, 330 + (i % 2) * 3, 9, 5);
} };
const NOTE = { notdev: ['Not Dev: Dev with eyes too round and a grin too wide', ['a huge open mouth full of teeth', 'grinning', 'hurt']], you: ['You as the assistant: Dev\'s green sweater, a blank head with a small pixel smile, a name tag', ['happy', 'neutral', 'crying']] };
for (const id of ['notdev', 'you']) MOODS.forEach(m => def(`${id}_${m}`, 300, 380, `${NOTE[id][0]}, ${NOTE[id][1][['happy', 'ok', 'mad'].indexOf(m)]}, cut off at the bottom edge`, p => PEOPLE[id].draw(p, m)));
})();

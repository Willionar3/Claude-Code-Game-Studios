// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do blinking, talking people make the shop and the story feel alive?
// Date: 2026-12-23
// What makes people move: talking mouths, blinks and glances (assets/art/faces/), and each person's hand.
// A face frame is a see-through picture laid over the person. A PNG of the same name replaces it (see ART.md).
'use strict';
(function () {
const { ell, smooth, rr, PEOPLE, MOODS, defs } = ART, { def } = ART.kit, WORD = { happy: 'happy', ok: 'neutral', mad: 'angry' };
const SHADES = ['stranger', 'biker']; // their eyes never show
for (const id in PEOPLE) for (const m of MOODS) {
  const add = (n, face, note) => { def(`${id}_${m}_${n}`, 300, 380, `${PEOPLE[id].label}, ${WORD[m]}, ${note}`); Object.assign(defs[`${id}_${m}_${n}`], { face, of: `${id}_${m}` }); };
  add('talk1', { mouth: 1 }, 'a small word'); add('talk2', { mouth: 2 }, 'a big word'); add('talk3', { mouth: 3 }, 'an "oh"');
  if (!SHADES.includes(id)) { add('blink', { eyes: 'blink' }, 'eyes shut'); if (m === 'ok') add('look', { eyes: 'look' }, 'looking to one side'); }
}

// ==== Hands: a forearm that comes up from the bottom edge, 150 x 230 ==========================
const limb = (x0, y0, x1, y1, r) => { const a = Math.atan2(y1 - y0, x1 - x0); return ell(x0, y0, r, r, a, Math.PI / 2, Math.PI * 1.5, 8).concat(ell(x1, y1, r, r, a, -Math.PI / 2, Math.PI / 2, 8)); };
function arm(p, [f, sh], [t, ts], kind) {
  const open = [limb(52, 92, 30, 56, 9), limb(63, 82, 54, 28, 9), limb(78, 80, 79, 20, 9.5), limb(92, 84, 103, 32, 9), limb(54, 112, 24, 92, 9.5)], point = [limb(64, 88, 58, 22, 10), limb(54, 116, 36, 96, 10)], parts = kind === 'open' ? open : point, palm = ell(75, 106, 29, 31);
  p.shape([[50, 130], [100, 130], [106, 232], [42, 232]], { f, sh, d: [-6, 0], w: 4 }); for (const q of parts) p.shape(q, { f, sh, d: [-3, -3], w: 4, a: 0.7 }); p.shape(palm, { f, sh, d: [-6, -5], w: 4, a: 1 });
  for (const q of parts) p.flat(q.map(([x, y]) => [75 + (x - 75) * 0.86, 106 + (y - 106) * 0.93]), f);
  if (kind === 'open') { p.line(smooth([[56, 112], [70, 120], [88, 110]], false), { w: 2.6, ink: sh }); for (const [x, y] of [[58, 88], [71, 82], [85, 83]]) p.line([[x, y], [x + 1, y - 9]], { w: 2.4 }); } else for (let i = 0; i < 3; i++) p.line(ell(82 + i * 6, 92 + i * 12, 14, 7, 0.1, -1.4, 1.5, 8), { w: 2.8 });
  p.shape(smooth([[40, 158], [75, 150], [110, 158], [122, 236], [28, 236]], true, 6), { f: t, sh: ts }); p.line(smooth([[40, 172], [75, 165], [111, 172]], false), { w: 2.8 });
}
const SKIN = { gran: ['#f3c9a5', '#dfa57d', '#8b5aa8', '#6c4187'], gym: ['#b9773f', '#935628', '#e2483d', '#b52f2c'], teen: ['#f0c096', '#d79a6e', '#f2b632', '#cf8d1c'], suit: ['#f1cda9', '#d9a67e', '#2d3e63', '#1f2b49'], kid: ['#8d5533', '#6d3d22', '#3d9bb8', '#2a7288'], beard: ['#f2bf9b', '#d99a74', '#a63c35', '#7b2a26'], punk: ['#eac8b2', '#c99b85', '#59708f', '#3f5270'], farmer: ['#d99a63', '#b87643', '#f4e4c2', '#d8c096'], rabbit: ['#f3eee6', '#cfc6c4', '#f3eee6', '#cfc6c4'], influ: ['#a9673f', '#834a29', '#ff8f7b', '#dc6455'], stranger: ['#cf9a72', '#a87250', '#8a7350', '#645137'], inspector: ['#eec0a0', '#cf9474', '#7d8278', '#5d6259'], dev: ['#e3ad85', '#c08560', '#5b8f4e', '#40703a'], blaine: ['#f6cfae', '#dda37e', '#1fa3a3', '#14797d'], cobb: ['#cf9a72', '#a87250', '#4a77a6', '#345a84'], ...ART.kit.SKIN2 };
for (const id in SKIN) for (const kind of ['open', 'point']) def(`${id}_${kind}`, 150, 230, `${PEOPLE[id].label}'s ${kind === 'open' ? 'open hand' : 'pointing hand'}, coming up from the bottom edge`, p => arm(p, SKIN[id].slice(0, 2), SKIN[id].slice(2), kind));
})();

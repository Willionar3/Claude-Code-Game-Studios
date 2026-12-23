// PROTOTYPE - NOT FOR PRODUCTION
// Small tweaks of Dev to choose from. Not part of the game: the chosen one moves into art.js.
// Run: node tools/dev-looks.js <out.png>   Draws each look, in three moods, beside today's Dev.
const LOOKS = `
const tweak = (p, m, o) => {
  const f = '#e3ad85', sh = '#c08560', H = o.hair || ['#4b365d', '#33233f', '#3b2a4a', '#271a33'], S = o.top || ['#5b8f4e', '#40703a', '#4a7a40', '#345c2e'];
  if (o.back) o.back(p, H); p.shape(smooth([[CX - 78, 196], [CX - 92, 134], [CX - 60, 82], [CX, 62], [CX + 58, 78], [CX + 92, 130], [CX + 80, 196]]), { f: H[2], sh: H[3] });
  p.shape(shoulders(262, 100, 38, 42), { f: S[0], sh: S[1] });
  p.shape(smooth([[CX - 64, 266], [CX - 34, 300], [CX, 308], [CX + 34, 300], [CX + 64, 266], [CX + 44, 238], [CX - 44, 238]]), { f: S[2], sh: S[3] });
  if (o.chest) o.chest(p, S); else { p.c.fillStyle = '#eaf3d8'; p.c.font = '700 22px ui-monospace, Menlo, Consolas, monospace'; p.c.textAlign = 'center'; p.c.fillText('{ salad }', CX + 20, 350); }
  p.shape(headPts(188, 62, 68, 1, 0.94), { f, sh }); ears(p, 194, 64, f, sh, 12);
  eyes(p, 188, m, { dx: 26, r: 18, pup: 6, brow: 7, bags: '#a56d6d', lid: sh }); if (o.eyes) o.eyes(p); nose(p, 212, 'long'); if (o.beard) o.beard(p, H); mouth(p, 236, m, 25);
  if (!o.beard) for (const [x, y] of [[-16, 252], [-6, 256], [6, 255], [17, 251], [0, 262]]) p.line([[CX + x, y], [CX + x + 1, y + 4]], { w: 1.8 });
  p.shape(smooth((o.fringe || [[-74, 178], [-84, 110], [-52, 74], [-38, 48], [-18, 70], [6, 42], [20, 70], [52, 56], [54, 84], [84, 116], [72, 176], [56, 138], [34, 158], [16, 126], [-10, 154], [-30, 128], [-52, 152]]).map(([x, y]) => [CX + x, y])), { f: H[0], sh: H[1] });
  if (o.over) o.over(p, H);
  p.line(smooth([[CX + 40, 96], [CX + 66, 80], [CX + 88, 86]], false), { w: 9 }); p.line(smooth([[CX + 42, 95], [CX + 66, 81], [CX + 86, 86]], false), { w: 4, ink: '#f5bf35' });
  p.shape(rr(CX - 128, 300, 58, 62, 8), { f: '#fdf6e4', sh: '#d8cdb8' }); p.line(ell(CX - 130, 330, 13, 17, 0, 1.4, 4.9, 14), { w: 6 }); p.line(smooth([[CX - 108, 290], [CX - 114, 276], [CX - 102, 266], [CX - 108, 252]], false), { w: 3, ink: '#cbbfae' });
  p.shape(smooth([[CX - 98, 400], [CX - 94, 336], [CX - 78, 318], [CX - 60, 324], [CX - 58, 348], [CX - 54, 400]]), { f: S[0], sh: S[1] }); p.shape(ell(CX - 78, 332, 19, 15), { f, sh, d: [-3, -4], w: 3.4 });
};
const apron = p => { p.shape([[CX - 34, 312], [CX + 58, 312], [CX + 74, 402], [CX - 48, 402]], { f: '#f4ead2', sh: '#d3c5a2' }); for (const [a, b] of [[-32, -46], [56, 48]]) p.line([[CX + a, 314], [CX + b, 276]], { w: 8, ink: '#d3c5a2', t: false }); p.c.fillStyle = '#40703a'; p.c.font = '700 15px ui-monospace, Menlo, Consolas, monospace'; p.c.textAlign = 'center'; p.c.fillText('{ salad }', CX + 13, 352); };
const LOOKS = [
['Now', (p, m) => PEOPLE.dev.draw(p, m)],
['A  Glasses', (p, m) => tweak(p, m, { eyes(p) { for (const s of [-1, 1]) p.line(ell(CX + s * 28, 189, 25, 23), { w: 5, t: false }); p.line([[CX - 4, 186], [CX + 4, 186]], { w: 5, t: false }); } })],
['B  Apron on', (p, m) => tweak(p, m, { chest: apron })],
['C  Hair tied up', (p, m) => tweak(p, m, { chest: apron,
  back(p, H) { p.shape(smooth([[CX - 4, 66], [CX - 34, 48], [CX - 30, 18], [CX - 10, 24], [CX + 2, 4], [CX + 14, 22], [CX + 36, 18], [CX + 32, 50]]), { f: H[0], sh: H[1] }); },
  fringe: [[-72, 172], [-80, 116], [-54, 78], [-14, 60], [30, 62], [66, 84], [82, 120], [72, 172], [62, 136], [44, 112], [20, 102], [-2, 128], [-14, 104], [-40, 116], [-60, 140]],
  over(p) { p.line(smooth([[CX - 26, 60], [CX, 66], [CX + 28, 60]], false), { w: 9, ink: '#d8432f' }); } })],
['D  Headphones', (p, m) => tweak(p, m, { top: ['#3f7f8c', '#2b5f6a', '#336d79', '#234e58'], chest(p) { p.c.fillStyle = '#e2f1f2'; p.c.font = '700 22px ui-monospace, Menlo, Consolas, monospace'; p.c.textAlign = 'center'; p.c.fillText('{ salad }', CX + 20, 362); p.line(smooth([[CX - 56, 290], [CX - 22, 314], [CX + 22, 314], [CX + 56, 290]], false), { w: 9, t: false }); for (const s of [-1, 1]) p.shape(ell(CX + s * 56, 282, 17, 25, s * 0.35), { f: '#f08a2c', sh: '#c2661a', d: [-3, -4] }); } })],
['E  Scruffy', (p, m) => tweak(p, m, { hair: ['#6b4230', '#4a2b1f', '#573424', '#3a2118'],
  beard(p, H) { p.shape(smooth([[CX - 57, 206], [CX - 46, 242], [CX, 264], [CX + 46, 242], [CX + 57, 206], [CX + 36, 224], [CX + 10, 220], [CX, 223], [CX - 10, 220], [CX - 36, 224]]), { f: H[0], sh: H[1], w: 3.4 }); } })],
];
LOOKS.forEach(([label, draw], i) => { for (const m of MOODS) def('look' + i + '_' + m, 300, 380, label, p => draw(p, m)); });
`;
(async () => {
  const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), out = path.resolve(process.argv[2] || 'dev-looks.png');
  const src = fs.readFileSync(path.join(__dirname, '../art.js'), 'utf8').replace('window.ART = {', LOOKS + '\nwindow.LOOKS = LOOKS.map(l => l[0]); window.ART = {');
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1130 }, deviceScaleFactor: 2 }); p.on('pageerror', e => console.log(e.message)); await p.setContent('<style>body{margin:0}</style><canvas id=c width=3000 height=2260 style="width:1500px"></canvas>'); await p.addScriptTag({ content: src });
  await p.evaluate(() => {
    const c = document.getElementById('c').getContext('2d'); c.scale(2, 2); c.fillStyle = '#d98f52'; c.fillRect(0, 0, 1500, 1130);
    LOOKS.forEach((l, i) => { const x = 12 + i % 3 * 496, y = 12 + (i > 2) * 556; c.fillStyle = i ? '#f7ecd2' : '#d9d2c4'; c.fillRect(x, y, 484, 544); c.save(); c.beginPath(); c.rect(x, y, 484, 544); c.clip(); ART.draw(c, 'look' + i + '_ok', x + 176, y + 500, { s: 1.17 }); ART.draw(c, 'look' + i + '_happy', x + 408, y + 250, { s: 0.52 }); ART.draw(c, 'look' + i + '_mad', x + 408, y + 470, { s: 0.52 }); c.fillStyle = '#3a2219'; c.fillRect(x, y + 494, 484, 50); c.fillStyle = '#fff3d0'; c.font = '900 27px sans-serif'; c.textAlign = 'center'; c.fillText(l, x + 242, y + 529); c.restore(); });
  });
  await p.screenshot({ path: out }); await b.close(); console.log(out);
})();

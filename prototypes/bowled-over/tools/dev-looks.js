// PROTOTYPE - NOT FOR PRODUCTION
// Hairstyles for Dev to choose from. Not part of the game: the chosen one moves into art.js.
// Run: node tools/dev-looks.js <out.png>   Big: purple. Small: the same hair in black and in copper.
const LOOKS = `
const COLS = [['#4b365d', '#33233f', '#3b2a4a', '#271a33', '#7a5f92'], ['#39333d', '#231f27', '#2b262f', '#19161c', '#6b6472'], ['#b5562c', '#8a3d1c', '#96441f', '#6d2e13', '#e0915f']];
const at = pts => pts.map(([x, y]) => [CX + x, y]);
const dev = (p, m, h, C) => {
  const f = '#e3ad85', sh = '#c08560', S = ['#5b8f4e', '#40703a'], back = { f: C[2], sh: C[3] }, front = { f: C[0], sh: C[1] };
  if (h.back) h.back(p, back, front, C); p.flat(ell(CX, 142, 60, 44), C[2]);
  p.shape(shoulders(262, 100, 38, 42), { f: S[0], sh: S[1] });
  p.shape(smooth([[CX - 64, 266], [CX - 34, 300], [CX, 308], [CX + 34, 300], [CX + 64, 266], [CX + 44, 238], [CX - 44, 238]]), { f: '#4a7a40', sh: '#345c2e' });
  p.shape(headPts(188, 62, 68, 1, 0.94), { f, sh }); if (h.under) h.under(p, back, front, C); ears(p, 194, 64, f, sh, 12);
  eyes(p, 188, m, { dx: 26, r: 18, pup: 6, brow: 7, bags: '#a56d6d', lid: sh }); nose(p, 212, 'long'); mouth(p, 236, m, 25);
  for (const [x, y] of [[-16, 252], [-6, 256], [6, 255], [17, 251], [0, 262]]) p.line([[CX + x, y], [CX + x + 1, y + 4]], { w: 1.8 });
  h.front(p, front, back, C);
  const [a, b, c] = h.pencil || [[44, 172], [70, 152], [98, 138]]; p.line(at([a, b, c]), { w: 9 }); p.line(at([a, b, c]), { w: 4.4, ink: '#f5bf35', t: false });
  p.shape(rr(CX - 128, 300, 58, 62, 8), { f: '#fdf6e4', sh: '#d8cdb8' }); p.line(ell(CX - 130, 330, 13, 17, 0, 1.4, 4.9, 14), { w: 6 }); p.line(smooth([[CX - 108, 290], [CX - 114, 276], [CX - 102, 266], [CX - 108, 252]], false), { w: 3, ink: '#cbbfae' });
  p.shape(smooth([[CX - 98, 400], [CX - 94, 336], [CX - 78, 318], [CX - 60, 324], [CX - 58, 348], [CX - 54, 400]]), { f: S[0], sh: S[1] }); p.shape(ell(CX - 78, 332, 19, 15), { f, sh, d: [-3, -4], w: 3.4 });
};
const strands = (p, C, l) => { for (const s of l) p.line(smooth(at(s), false), { w: 3.4, ink: C[4] }); };
const curls = (p, o, l) => { for (const [x, y, r] of l) p.shape(frill(CX + x, y, r, r * 0.94, 8, 0.1, p.r), o); };
const HAIR = [
['1  Short crop', {
  under(p, b) { for (const s of [-1, 1]) p.shape(smooth(at([[s * 50, 112], [s * 68, 134], [s * 67, 186], [s * 57, 184], [s * 52, 150]])), { ...b, w: 3.4 }); },
  front(p, f, b, C) { p.shape(smooth(at([[-62, 146], [-70, 112], [-54, 84], [-30, 88], [-18, 70], [4, 82], [20, 68], [36, 84], [58, 82], [70, 112], [62, 146], [44, 128], [24, 138], [4, 126], [-18, 138], [-42, 128]])), f); strands(p, C, [[[-40, 108], [-30, 98], [-18, 98]], [[14, 104], [26, 94], [38, 98]]]); } }],
['2  Curly mop', {
  back(p, b) { curls(p, b, [[-70, 160, 24], [70, 160, 24], [-74, 126, 28], [74, 126, 28], [-48, 88, 32], [48, 88, 32], [0, 72, 36]]); },
  front(p, f) { curls(p, f, [[-58, 142, 21], [58, 142, 21], [-34, 96, 27], [32, 94, 28], [-2, 88, 26], [-40, 124, 21], [40, 122, 22], [-14, 122, 22], [15, 126, 21]]); } }],
['3  Side swoop', {
  under(p, b) { for (const s of [-1, 1]) p.shape(smooth(at([[s * 48, 116], [s * 68, 138], [s * 67, 188], [s * 57, 186], [s * 50, 152]])), { ...b, w: 3.4 }); },
  front(p, f, b, C) { p.shape(smooth(at([[-64, 158], [-74, 116], [-56, 76], [-16, 52], [34, 52], [76, 78], [94, 120], [84, 150], [66, 132], [34, 134], [-4, 128], [-36, 120], [-52, 132]])), f); strands(p, C, [[[-46, 110], [-18, 80], [28, 76]], [[-30, 114], [6, 96], [58, 100]]]); } }],
['4  Long', {
  back(p, b) { p.shape(smooth(at([[0, 58], [-54, 70], [-88, 120], [-92, 200], [-102, 268], [-78, 290], [-40, 284], [40, 284], [78, 290], [102, 268], [92, 200], [88, 120], [54, 70]])), b); },
  front(p, f, b, C) { for (const s of [-1, 1]) p.shape(smooth(at([[s * -2, 66], [s * 46, 72], [s * 80, 118], [s * 84, 196], [s * 92, 262], [s * 70, 276], [s * 60, 232], [s * 62, 176], [s * 44, 134], [s * 4, 106]])), f); strands(p, C, [[[-22, 92], [-56, 120], [-68, 170]], [[22, 92], [56, 120], [68, 170]]]); } }],
['5  Ponytail', {
  back(p, b, f) { p.shape(smooth(at([[44, 92], [86, 72], [118, 104], [122, 170], [104, 232], [92, 206], [84, 150], [62, 118]])), f); },
  under(p, b) { for (const s of [-1, 1]) p.shape(smooth(at([[s * 46, 116], [s * 66, 136], [s * 66, 182], [s * 58, 180], [s * 52, 150]])), { ...b, w: 3.4 }); },
  front(p, f, b, C) { p.shape(smooth(at([[-64, 156], [-70, 112], [-44, 76], [0, 64], [44, 76], [70, 112], [64, 156], [50, 126], [22, 110], [-20, 110], [-50, 126]])), f); strands(p, C, [[[-44, 112], [-14, 88], [34, 84]], [[-10, 104], [18, 96], [48, 96]]]); p.line(smooth(at([[58, 84], [70, 92], [74, 108]]), false), { w: 10, ink: '#d8432f' }); } }],
['6  Bedhead', {
  back(p, b) { p.shape(smooth(at([[-76, 200], [-108, 176], [-88, 158], [-116, 126], [-88, 116], [-98, 74], [-60, 80], [-44, 38], [-16, 66], [12, 26], [30, 64], [70, 42], [70, 80], [112, 84], [90, 118], [118, 148], [90, 160], [104, 192], [76, 200]]), true, 4), b); },
  front(p, f, b, C) { p.shape(smooth(at([[-70, 172], [-88, 128], [-66, 108], [-64, 78], [-36, 84], [-14, 54], [8, 82], [42, 62], [48, 92], [82, 104], [72, 134], [74, 172], [54, 142], [42, 162], [22, 130], [2, 160], [-18, 128], [-40, 158], [-52, 140]]), true, 4), f); strands(p, C, [[[-44, 116], [-34, 102], [-20, 100]], [[20, 108], [36, 96], [48, 104]]]); } }],
['7  Bowl cut', { pencil: [[50, 176], [76, 158], [102, 146]],
  back(p, b) { p.shape(smooth(at([[-74, 196], [-86, 140], [-60, 84], [0, 62], [60, 84], [86, 140], [74, 196]])), b); },
  front(p, f, b, C) { p.shape(smooth(at([[-78, 172], [-86, 128], [-62, 82], [0, 60], [62, 82], [86, 128], [78, 172], [52, 158], [0, 153], [-52, 158]])), f); strands(p, C, [[[-52, 118], [-30, 90], [2, 84]], [[-34, 150], [-32, 134]], [[-4, 146], [-4, 128]], [[28, 148], [26, 132]]]); } }],
['8  Buzz cut', {
  front(p, f, b, C) { p.shape(smooth(at([[-62, 168], [-68, 130], [-50, 100], [0, 88], [50, 100], [68, 130], [62, 168], [54, 138], [34, 126], [0, 130], [-34, 126], [-54, 138]])), f); for (let i = 0; i < 26; i++) { const x = -48 + 96 * ((i * 0.618) % 1), y = 102 + 18 * ((i * 0.755) % 1) + Math.abs(x) * 0.2; p.line(at([[x, y], [x + 1, y + 4]]), { w: 2, ink: C[4], t: false }); } } }],
];
def('look_now', 300, 380, 'now', p => PEOPLE.dev.draw(p, 'ok')); def('look_now2', 300, 380, 'now', p => PEOPLE.dev.draw(p, 'happy'));
HAIR.forEach(([label, h], i) => COLS.forEach((C, k) => def('look' + i + '_' + k, 300, 380, label, p => dev(p, k ? 'happy' : 'ok', h, C))));
`;
(async () => {
  const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), out = path.resolve(process.argv[2] || 'dev-looks.png');
  const src = fs.readFileSync(path.join(__dirname, '../art.js'), 'utf8').replace('window.ART = {', LOOKS + '\nwindow.LOOKS = HAIR.map(l => l[0]); window.ART = {');
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1500 }, deviceScaleFactor: 2 }); p.on('pageerror', e => console.log(e.message)); await p.setContent('<style>body{margin:0}</style><canvas id=c width=3000 height=3000 style="width:1500px"></canvas>'); await p.addScriptTag({ content: src });
  await p.evaluate(() => {
    const c = document.getElementById('c').getContext('2d'); c.scale(2, 2); c.fillStyle = '#d98f52'; c.fillRect(0, 0, 1500, 1500);
    ['Now, letters gone', ...LOOKS].forEach((l, i) => { const x = 12 + i % 3 * 496, y = 12 + Math.floor(i / 3) * 496; c.fillStyle = i ? '#f7ecd2' : '#d9d2c4'; c.fillRect(x, y, 484, 484); c.save(); c.beginPath(); c.rect(x, y, 484, 484); c.clip(); ART.draw(c, i ? 'look' + (i - 1) + '_0' : 'look_now', x + 172, y + 440, { s: 1.08 }); if (i) { ART.draw(c, 'look' + (i - 1) + '_1', x + 408, y + 222, { s: 0.5 }); ART.draw(c, 'look' + (i - 1) + '_2', x + 408, y + 422, { s: 0.5 }); } else ART.draw(c, 'look_now2', x + 408, y + 322, { s: 0.5 }); c.fillStyle = '#3a2219'; c.fillRect(x, y + 436, 484, 48); c.fillStyle = '#fff3d0'; c.font = '900 26px sans-serif'; c.textAlign = 'center'; c.fillText(l, x + 242, y + 470); c.restore(); });
  });
  await p.screenshot({ path: out }); await b.close(); console.log(out);
})();

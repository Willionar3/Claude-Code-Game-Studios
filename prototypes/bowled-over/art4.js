// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do a cat, your own decor and friends at the tables make the shop feel like yours?
// Date: 2026-12-23
// Pictures for the cozy side of the shop: the cat, what you can buy for the walls, and the look of
// Dev's hidden files. A PNG of the same name in assets/art/ replaces any of them (see ART.md).
'use strict';
(function () {
const { INK, ell, smooth, rr } = ART, { def, plant, lamp, shelf } = ART.kit, TAU = Math.PI * 2;
const say = (c, s, x, y, size, col, font = '900') => { c.fillStyle = col; c.font = `${font} ${size}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); };
const heart = (x, y, r) => smooth([[x, y + r], [x - r, y], [x - r * 0.95, y - r * 0.6], [x - r * 0.45, y - r * 0.85], [x, y - r * 0.4], [x + r * 0.45, y - r * 0.85], [x + r * 0.95, y - r * 0.6], [x + r, y]]);

// ==== Decor: lamps hang from their top edge, plants stand on their pot, posters are flat and front-on =====
const LAMP = 'the light hangs from the top edge, its bulb 108 down', glow = (p, col) => p.flat(smooth([[70, 100], [130, 100], [196, 400], [4, 400]], true, 2), col), cord = p => p.line([[100, 0], [100, 66]], { w: 4, t: false });
def('lamp_plain', 200, 410, 'the lamp you start with; ' + LAMP, p => lamp(p, 100, 66));
def('lamp_paper', 200, 410, 'a round paper lantern; ' + LAMP, p => { glow(p, 'rgba(255,214,150,.16)'); cord(p); p.shape(ell(100, 100, 50, 42), { f: '#fff1cf', sh: '#eec98c', d: [-7, -7] }); for (const [y, w] of [[74, 38], [88, 47], [101, 50], [114, 47], [127, 37]]) p.line(smooth([[100 - w, y], [100, y + 5], [100 + w, y]], false), { w: 2.4, ink: '#c79a5d', t: false }); p.shape(rr(84, 56, 32, 9, 3), { f: '#8d4f29', w: 3 }); p.shape(rr(86, 138, 28, 8, 3), { f: '#8d4f29', w: 3 }); });
def('lamp_disco', 200, 410, 'a mirror ball; ' + LAMP, (p, c) => {
  glow(p, 'rgba(200,220,255,.13)'); cord(p); const b = ell(100, 100, 43); p.shape(b, { f: '#c9d6e6', sh: '#8a9cb8', d: [-8, -8] });
  p.clip(b, () => { for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const k = (i * 5 + j * 3) % 7; if (k < 3) { c.fillStyle = ['#fffdf6', '#f3b7d6', '#ffe08a'][k]; c.globalAlpha = 0.85; c.fillRect(57 + i * 10, 57 + j * 10, 8, 8); c.globalAlpha = 1; } } for (let i = -4; i <= 4; i++) { p.line(smooth([[100 + i * 9.6, 58], [100 + i * 13, 100], [100 + i * 9.6, 142]], false), { w: 1.8, ink: '#5f708c', t: false }); p.line([[56, 100 + i * 10], [144, 100 + i * 10]], { w: 1.8, ink: '#5f708c', t: false }); } });
  p.shape(rr(90, 52, 20, 10, 3), { f: '#6d7f8a', w: 3 }); for (const [x, y, r] of [[78, 82, 9], [128, 118, 7]]) { p.line([[x - r, y], [x + r, y]], { w: 3.4, ink: '#fff' }); p.line([[x, y - r], [x, y + r]], { w: 3.4, ink: '#fff' }); }
});
def('lamp_forks', 200, 410, 'a chandelier made of forks; ' + LAMP, p => {
  glow(p, 'rgba(255,224,140,.15)'); cord(p); for (const x of [36, 68, 132, 164]) p.line(smooth([[100, 74], [(x + 100) / 2, 104], [x, 96]], false), { w: 6 });
  p.shape(ell(100, 78, 16, 12), { f: '#e8c14a', sh: '#c4962b' });
  for (const x of [36, 68, 100, 132, 164]) { const y = x === 100 ? 90 : 94; p.shape(rr(x - 4, y + 4, 8, 32, 3), { f: '#dfe6ec', sh: '#a9b7c2', d: [-2, 0], w: 2.6 }); p.shape(smooth([[x - 11, y + 34], [x + 11, y + 34], [x + 9, y + 48], [x - 9, y + 48]]), { f: '#dfe6ec', sh: '#a9b7c2', d: [-2, 0], w: 2.6 }); for (const q of [-8, 0, 8]) p.line([[x + q, y + 46], [x + q, y + 64]], { w: 4, ink: '#8e9ca8', t: false }); p.shape(ell(x, y - 2, 8, 10), { f: '#fff0b3', sh: '#f7c840', w: 2.8 }); }
});
const PLANT = 'stands in both front corners of the shop';
const pot = (p, f, sh) => p.shape([[50, 116], [110, 116], [101, 163], [59, 163]], { f, sh });
def('plant_plain', 160, 170, 'the plant you start with; ' + PLANT, p => plant(p, 80, 120, 1.25));
def('plant_cactus', 160, 170, 'a cactus in a party hat; ' + PLANT, p => {
  const g = { f: '#5fae5a', sh: '#3d8142', d: [-7, 0] }; p.shape(smooth([[40, 74], [36, 48], [48, 44], [54, 66], [68, 76], [68, 92], [46, 90]]), g); p.shape(smooth([[118, 66], [128, 36], [138, 40], [136, 74], [112, 88], [98, 86], [98, 72]]), g); p.shape(smooth([[58, 122], [54, 60], [66, 30], [80, 24], [94, 30], [106, 60], [102, 122]]), g);
  for (const [x, y] of [[70, 50], [86, 62], [72, 78], [90, 92], [74, 104], [44, 60], [128, 56]]) { p.line([[x - 4, y - 4], [x + 4, y + 4]], { w: 2.4, ink: '#eaf5d4' }); p.line([[x + 4, y - 4], [x - 4, y + 4]], { w: 2.4, ink: '#eaf5d4' }); }
p.shape([[60, 32], [80, 0], [100, 32]], { f: '#ee8ac6', sh: '#c4609c', d: [-4, 0], w: 3 }); p.line([[70, 20], [90, 24]], { w: 4, ink: '#fff3d0' }); p.shape(ell(80, 4, 6), { f: '#f7c840', w: 2.4 }); pot(p, '#3f8fa8', '#2a6a80'); p.line(smooth([[54, 134], [66, 142], [80, 134], [94, 142], [106, 134]], false), { w: 4, ink: '#fff3d0' });
});
def('plant_monstera', 160, 170, 'a huge leafy plant with holes in its leaves; ' + PLANT, p => {
  for (const [x, y, r, a] of [[36, 70, 34, -0.7], [124, 64, 35, 0.7], [58, 34, 32, -0.25], [104, 28, 31, 0.3], [80, 74, 32, 0]]) { p.line(smooth([[80, 120], [(x + 80) / 2 + 4, y + 30], [x, y + 6]], false), { w: 5, ink: '#3a6b30' }); const s = Math.sin(a), k = Math.cos(a), P = (u, v) => [x + (u * k - v * s) * r, y + (u * s + v * k) * r]; p.shape(smooth([P(0, 1), P(-0.8, 0.5), P(-0.55, 0.3), P(-1, 0), P(-0.6, -0.1), P(-0.7, -0.6), P(0, -1), P(0.7, -0.6), P(0.6, -0.1), P(1, 0), P(0.55, 0.3), P(0.8, 0.5)], true, 5), { f: '#3f9a57', sh: '#2a6f42', d: [-3, -5], w: 3.2 }); p.line([P(0, -0.8), P(0, 0.85)], { w: 2.8, ink: '#a5dca0' }); for (const u of [-0.32, 0.32]) p.flat(ell(...P(u, -0.2), 3.4, 6, a), '#1f5434'); }
  pot(p, '#f3ead6', '#cdbf9f'); for (const x of [68, 80, 92]) p.shape(ell(x, 140, 4), { f: '#e2733d', w: 2 });
});
def('plant_flamingo', 160, 170, 'plastic flowers and a plastic flamingo; ' + PLANT, p => {
  p.line([[84, 120], [84, 92]], { w: 5, ink: '#5d6b75' }); p.shape(smooth([[52, 74], [66, 56], [98, 58], [126, 48], [118, 84], [86, 98], [60, 92]]), { f: '#ff9ab8', sh: '#dd6a90', d: [-3, -6] }); p.line(smooth([[62, 74], [40, 56], [48, 32], [66, 20], [60, 6]], false), { w: 15 }); p.line(smooth([[62, 74], [40, 56], [48, 32], [66, 20], [60, 8]], false), { w: 8, ink: '#ff9ab8', t: false }); p.shape(ell(58, 14, 13, 11), { f: '#ff9ab8', sh: '#dd6a90', w: 3.4 }); p.shape(smooth([[46, 14], [30, 22], [36, 34], [44, 24]]), { f: '#fff3d0', sh: '#2f1c14', d: [3, -6], w: 3 }); p.flat(ell(56, 11, 3), INK); p.line(smooth([[78, 72], [96, 78], [114, 64]], false), { w: 3, ink: '#c24a74' });
  for (const [x, y, f] of [[30, 100, '#f7c840'], [122, 104, '#f7c840'], [140, 82, '#fffdf6']]) { p.line([[80, 122], [x, y]], { w: 4, ink: '#3f8f4a' }); for (let i = 0; i < 5; i++) p.shape(ell(x + Math.cos(i * TAU / 5) * 9, y + Math.sin(i * TAU / 5) * 9, 7), { f, w: 2.4 }); p.shape(ell(x, y, 5), { f: '#e2733d', w: 2 }); } pot(p, '#8fd0c9', '#5fa39c');
});
// Wallpaper: a see-through picture the size of the shop. The door, window and lower panels stay clear
const FACES = [[[118, 86], [1182, 86], [1182, 378], [118, 378]], [[-10, -2], [118, 86], [118, 378], [-10, 442]], [[1290, -2], [1182, 86], [1182, 378], [1290, 442]]];
function paper(name, note, base, side, fn) {
  def('wall_' + name, 1280, 720, `wallpaper, ${note}: covers the back wall and both side walls, with holes for the door (x 150-334) and the window (x 364-1164)`, (p, c) => {
    c.save(); c.beginPath(); c.rect(0, 0, 1280, 720); c.rect(334, 122, -184, 330); c.rect(1164, 118, -800, 264); c.clip('evenodd');
    FACES.forEach((q, i) => { p.flat(q, i ? side : base); p.clip(q, () => fn(p, c, i)); if (i) p.flat(q, 'rgba(60,30,20,.1)'); }); c.restore();
    c.save(); c.beginPath(); c.rect(0, 0, 1280, 720); c.rect(334, 122, -184, 330); c.clip('evenodd'); for (const x of [118, 1182]) p.line([[x, 86], [x, 378]], { w: 4, t: false }); p.line([[118, 86], [1182, 86]], { w: 4, t: false }); p.line([[-10, -2], [118, 86]], { w: 4, t: false }); p.line([[1290, -2], [1182, 86]], { w: 4, t: false }); p.line([[-10, 442], [118, 378]], { w: 4, t: false }); p.line([[1290, 442], [1182, 378]], { w: 4, t: false }); c.restore(); shelf(p);
  });
}
const spots = (dx, dy, fn) => { for (let j = 0, n = 0; j * dy < 470; j++) for (let i = 0; i * dx < 1330; i++, n++) fn((i + (j % 2) * 0.5) * dx - 12, j * dy + 8, n); };
paper('leaves', 'green with big leaves', '#cfe0b4', '#b9cf9b', (p) => spots(62, 44, (x, y, n) => { const a = n % 2 ? 0.7 : -0.7, c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + u * c - v * s, y + u * s + v * c]; p.flat(smooth([P(0, -20), P(10, -4), P(0, 20), P(-10, -4)]), n % 3 ? '#86b36a' : '#5f9350'); p.line([P(0, -14), P(0, 16)], { w: 2, ink: '#dcecc4' }); }));
paper('stripes', 'pink and cream stripes, like an ice cream shop', '#fff3e2', '#f5e2cd', (p, c, i) => { for (let x = -20; x < 1300; x += 44) { c.fillStyle = '#f2a7ae'; c.fillRect(x, -10, 22, 470); c.fillStyle = '#d9808b'; c.fillRect(x + 26, -10, 3, 470); } });
paper('night', 'dark blue with stars and little bowls', '#33406e', '#2a355d', (p) => spots(70, 48, (x, y, n) => { if (n % 3 === 0) { p.shape(smooth([[x - 17, y - 5], [x + 17, y - 5], [x + 10, y + 10], [x - 10, y + 10]], true, 4), { f: '#f5bf35', sh: '#c98d1c', d: [-3, -3], w: 2.2, ink: '#1c2447' }); p.flat(ell(x, y - 6, 12, 4), '#8fd05f'); } else p.flat([[x, y - 8], [x + 2.4, y - 2.4], [x + 8, y], [x + 2.4, y + 2.4], [x, y + 8], [x - 2.4, y + 2.4], [x - 8, y], [x - 2.4, y - 2.4]], n % 3 === 1 ? '#fff3d0' : '#9fb0e0'); }));
// Posters: 110 x 160
const sheet = (p, f, sh) => p.shape(rr(5, 5, 100, 150, 3), { f, sh, d: [-3, -4], w: 4.4 });
def('poster_cat', 110, 160, 'a poster of a cat hanging from a branch: HANG IN THERE', (p, c) => { sheet(p, '#8fd0e8', '#6cb1cc'); p.line([[4, 40], [106, 34]], { w: 9, ink: '#8d4f29' }); p.shape(smooth([[40, 60], [44, 48], [54, 56], [66, 56], [74, 46], [78, 60], [78, 78], [72, 112], [46, 112], [38, 78]]), { f: '#8e97ab', sh: '#6b7389', w: 3 }); p.line([[46, 66], [42, 36]], { w: 8, ink: '#6b7389' }); p.line([[72, 66], [76, 34]], { w: 8, ink: '#6b7389' }); for (const x of [51, 67]) { p.shape(ell(x, 70, 6), { f: '#fffdf6', w: 2 }); p.flat(ell(x, 71, 3), INK); } p.shape(ell(59, 80, 3), { f: '#ff9ab8', w: 1.6 }); say(c, 'HANG IN', 55, 132, 17, '#fffdf6'); say(c, 'THERE', 55, 148, 17, '#fffdf6'); });
def('poster_lettuce', 110, 160, 'a concert poster for a band called THE ROMAINES', (p, c) => { sheet(p, '#2b2034', '#1a1220'); p.flat([[55, 20], [100, 118], [10, 118]], 'rgba(255,220,120,.25)'); for (const [x, y, r] of [[30, 84, 15], [80, 84, 15], [55, 70, 20]]) { p.shape(ART.kit.frill(x, y, r + 4, r + 6, 8, 0.2, p.r, x), { f: '#8fd05f', sh: '#5b9a3f', d: [-2, -3], w: 2.8 }); p.shape(rr(x - 9, y - 5, 8, 6, 2), { f: '#111', w: 1.6 }); p.shape(rr(x + 1, y - 5, 8, 6, 2), { f: '#111', w: 1.6 }); } say(c, 'THE', 55, 26, 13, '#ff8fb0'); say(c, 'ROMAINES', 55, 43, 17, '#ffd24a'); say(c, 'LIVE. FRESH.', 55, 132, 13, '#fff'); say(c, 'WASHED.', 55, 147, 13, '#fff'); });
def('poster_sea', 110, 160, 'a travel poster: a beach with a giant salad bowl for a boat', (p, c) => { sheet(p, '#ffcf8a', '#f3a765'); p.shape(ell(74, 40, 15), { f: '#ff7a4a', w: 2.6 }); p.flat([[8, 78], [102, 78], [102, 150], [8, 150]], '#3aa0b4'); for (const y of [92, 108, 124]) p.line(smooth([[14, y], [32, y - 4], [50, y], [68, y - 4], [96, y]], false), { w: 3, ink: '#a5e2ea' }); p.shape(smooth([[22, 72], [88, 72], [76, 98], [34, 98]], true, 5), { f: '#c98544', sh: '#9c5f29', w: 3 }); p.flat(ell(55, 72, 30, 7), '#8fd05f'); p.line([[55, 70], [55, 34]], { w: 4 }); p.shape([[57, 36], [80, 60], [57, 62]], { f: '#fffdf6', w: 2.6 }); say(c, 'GO AWAY', 55, 144, 18, '#fffdf6'); });

// ==== The cat ===========================================================================================
const FUR = { f: '#98a2b8', sh: '#6f7a93', d: [-6, -5] }, WHITE = '#fbf6ea', STRIPE = '#5d6780';
function catHead(p, x, y, r, eyes) {
  for (const s of [-1, 1]) { p.shape([[x + s * r * 0.92, y - r * 0.3], [x + s * r * 0.88, y - r * 1.32], [x + s * r * 0.2, y - r * 0.82]], FUR); p.flat([[x + s * r * 0.8, y - r * 0.55], [x + s * r * 0.78, y - r * 1.08], [x + s * r * 0.42, y - r * 0.8]], '#ffb3bd'); }
  p.shape(ell(x, y, r * 1.08, r * 0.9), FUR); p.flat(ell(x, y + r * 0.42, r * 0.56, r * 0.4), WHITE); for (const s of [-0.3, 0, 0.3]) p.line([[x + s * r, y - r * 0.82], [x + s * r * 0.8, y - r * 0.46]], { w: r * 0.11, ink: STRIPE });
  for (const s of [-1, 1]) { const ex = x + s * r * 0.42, ey = y - r * 0.02; if (eyes === 'shut') p.line(smooth([[ex - r * 0.2, ey - 1], [ex, ey + r * 0.15], [ex + r * 0.2, ey - 1]], false), { w: 3.4 }); else if (eyes === 'happy') p.line(smooth([[ex - r * 0.2, ey + r * 0.1], [ex, ey - r * 0.13], [ex + r * 0.2, ey + r * 0.1]], false), { w: 3.6 }); else { p.shape(ell(ex, ey, r * 0.22, r * 0.25), { f: '#d9ec6a', w: 2.8 }); p.flat(ell(ex + 1, ey, r * 0.07, r * 0.2), INK); } for (const q of [-0.05, 0.12]) p.line([[x + s * r * 0.62, y + r * (0.36 + q)], [x + s * r * 1.32, y + r * (0.26 + q * 2.4)]], { w: 1.8 }); }
  p.shape(smooth([[x - r * 0.12, y + r * 0.2], [x + r * 0.12, y + r * 0.2], [x, y + r * 0.32]]), { f: '#ff8fa3', w: 2 }); p.line(smooth([[x - r * 0.24, y + r * 0.46], [x - r * 0.1, y + r * 0.52], [x, y + r * 0.36], [x + r * 0.1, y + r * 0.52], [x + r * 0.24, y + r * 0.46]], false), { w: 2.6 });
}
const collar = (p, x, y, w) => { p.shape(rr(x - w, y - 5, w * 2, 10, 4), { f: '#c8402f', w: 2.6 }); p.shape(ell(x, y + 8, 7), { f: '#f5bf35', w: 2.4 }); };
for (const [name, eyes, note] of [['cat_sit', 'open', 'sitting, looking at you'], ['cat_happy', 'happy', 'sitting, eyes shut, being petted (same pose as cat_sit)']]) def(name, 164, 180, 'the cat, ' + note, p => {
  p.line(smooth([[112, 156], [140, 146], [136, 112], [146, 92]], false), { w: 21 }); p.line(smooth([[112, 156], [139, 146], [136, 112], [146, 94]], false), { w: 13, ink: FUR.f, t: false }); p.shape(smooth([[50, 92], [36, 130], [32, 164], [58, 172], [94, 172], [120, 164], [114, 128], [98, 92]]), FUR); p.flat(smooth([[60, 100], [56, 140], [75, 158], [94, 140], [90, 100]]), WHITE);
  for (const x of [57, 93]) p.shape(ell(x, 168, 16, 8), { f: WHITE, w: 3.2 }); collar(p, 75, 96, 30); catHead(p, 75, 56, 40, eyes);
});
for (const n of [1, 2]) def('cat_walk' + n, 210, 140, `the cat walking to the right, step ${n} of 2`, p => {
  p.line(smooth([[40, 72], [16, 58], [18, 28], [34, 14]], false), { w: 19 }); p.line(smooth([[40, 72], [17, 58], [18, 30], [33, 17]], false), { w: 11, ink: FUR.f, t: false }); const L = n === 1 ? [[54, 38], [78, 92], [122, 108], [146, 160]] : [[60, 66], [70, 70], [128, 128], [140, 142]];
  for (const [i, [a, b]] of L.entries()) p.shape([[a - 9, 84], [a + 11, 84], [b + 9, 130], [b - 9, 130]], i % 2 ? FUR : { f: '#7d879e', sh: '#6f7a93', d: [-3, 0] }); for (const [, b] of L) p.shape(ell(b + 2, 130, 11, 6), { f: WHITE, w: 2.8 });
  p.shape(smooth([[36, 70], [58, 50], [110, 50], [152, 56], [160, 82], [140, 100], [84, 102], [44, 96]]), FUR); for (const x of [66, 88, 110]) p.line([[x, 52], [x + 4, 74]], { w: 6, ink: STRIPE }); catHead(p, 164, 56, 30, 'open');
});
for (const [name, eyes, note] of [['cat_curl', 'shut', 'asleep'], ['cat_wake', 'open', 'awake and not sorry (same pose as cat_curl)']]) def(name, 176, 140, `the cat curled up and ${note}, for the trays, seen from above`, p => {
  p.shape(smooth([[20, 72], [30, 34], [74, 14], [124, 20], [156, 56], [150, 98], [104, 120], [50, 116]]), FUR); for (const [a, b] of [[[74, 17], [80, 42]], [[98, 16], [100, 40]], [[122, 22], [116, 44]]]) p.line([a, b], { w: 7, ink: STRIPE });
  p.line(smooth([[148, 70], [150, 104], [110, 118], [66, 112]], false), { w: 25 }); p.line(smooth([[147, 70], [149, 103], [110, 117], [67, 112]], false), { w: 17, ink: FUR.f, t: false }); p.shape(ell(68, 112, 10, 8), { f: WHITE, w: 0 }); catHead(p, 58, 76, 31, eyes);
});
def('heart', 44, 44, 'a small heart, over the cat and between friends', p => p.shape(heart(22, 22, 15), { f: '#ff6f86', sh: '#d3405e', d: [-3, -4], w: 3.2, hi: { e: [15, 14, 4, 3] } }));

// ==== Dev's secret folder ===============================================================================
def('file_icon', 70, 84, 'one of Dev\'s hidden files: a paper icon with a small pixel face', (p, c) => { p.shape([[6, 6], [46, 6], [64, 24], [64, 78], [6, 78]], { f: '#fffdf6', sh: '#cfd6e4', d: [-4, -4], w: 4 }); p.shape([[46, 6], [46, 24], [64, 24]], { f: '#a8b6d6', w: 3 }); c.fillStyle = '#4b63b8'; for (const [x, y, w, h] of [[20, 36, 7, 9], [42, 36, 7, 9], [16, 54, 7, 6], [22, 60, 26, 6], [48, 54, 7, 6]]) c.fillRect(x, y, w, h); });
})();

// PROTOTYPE - NOT FOR PRODUCTION
// Draws every piece in art.js, art2.js, art3.js and art4.js to assets/art/<name>.png and writes ART.md, the list to draw from.
// Run: node tools/bake-art.js [name ...]   With no names it makes only the PNGs that are missing,
// so a picture you dropped in is never overwritten. A name remakes that one piece.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const root = path.join(__dirname, '..'), dir = path.join(root, 'assets/art'), want = process.argv.slice(2);
  const b = await chromium.launch(), pg = await b.newPage(); for (const f of ['art.js', 'art2.js', 'art3.js', 'art4.js', 'art5.js']) await pg.addScriptTag({ path: path.join(root, f) });
  const list = await pg.evaluate(() => Object.entries(ART.defs).map(([n, d]) => [n, d.w, d.h, d.note, ART.path(n), !!d.face]));
  fs.mkdirSync(path.join(dir, 'faces'), { recursive: true });
  for (const [n, w, , , file] of list) {
    const f = path.join(root, file); if (want.length ? !want.includes(n) : fs.existsSync(f)) continue;
    const k = w >= 1000 ? 1.5 : 2, u = await pg.evaluate(([n, k]) => ART.render(n, k).toDataURL('image/png'), [n, k]); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64'));
  }
  const rows = list.filter(q => !q[5]).map(([n, w, h, d]) => `| \`${n}.png\` | ${w * 2} x ${h * 2} | ${d} |`).join('\n');
  fs.writeFileSync(path.join(root, 'ART.md'), `# Bowled Over: the art list\n\nTo replace a picture, save yours over the same filename in \`assets/art/\` and reload the game.\nNothing else has to change.\n\n- PNG, transparent background (only the \`bg_\` pictures fill their whole frame).\n- Keep each picture's shape (width to height). The size below is a good one; bigger works too.\n- People are busts that touch the bottom edge: the counter hides the rest. Draw the same person\n  in all three moods, in the same place in the frame.\n- **Talking.** \`assets/art/faces/\` holds see-through pictures the game lays over a person, the same size as
  theirs (300 x 380 shape): \`dev_ok_talk1\` (a small word), \`_talk2\` (a big word), \`_talk3\` (an "oh") for each of
  the three moods, \`_blink\` for each mood, and \`dev_ok_look\` (a glance to one side). If you replace someone's
  picture, replace their files in \`faces/\` too, or delete them: their mouth then just stays still. A frame
  can be the whole person, or only the mouth or eyes on a transparent background.
- **Hands.** \`dev_open.png\` and \`dev_point.png\` slide up beside a person when they talk.
- **The two at the end.** \`notdev_*\` is Dev after he stops pretending; \`you_*\` is you in his green sweater. The
  pixel smiles, pink squares and missing pieces of his face are laid on by the game, over whatever picture is there.
- **Decorations.** \`wall_*\` is a see-through sheet laid over \`bg_shop\` (paint only the wall). \`lamp_*\` hangs from its\n  top edge, \`plant_*\` stands on its bottom edge, \`poster_*\` is centred. The \`_plain\` ones are there from day 1.\n- **The cat.** \`cat_sit\`, \`cat_happy\`, \`cat_walk1\`, \`cat_walk2\` (two steps, facing left), and \`cat_curl\`, \`cat_wake\` from above.\n- The shop is stacked back to front: \`bg_shop\`, your wallpaper, \`megaleaf\`, \`window_frame\`, \`shop_tables\`, the\n  customers, \`counter\`. Keep the empty parts of each one transparent.\n- The kitchen (\`bg_kitchen\`, \`bin_top\`, \`bin_lid\`, \`bowl_top\`, \`board_round\`) is seen from straight above.\n- Style to match: hand-drawn 2D cartoon, wobbly dark-brown ink outlines, exaggerated faces, flat\n  colour with one hard shadow. Your shop is warm wood and leafy greens; MegaLeaf is cold teal and white.\n\n| File | Size | What it is |\n|---|---|---|\n${rows}\n`);
  console.log(list.length + ' pieces'); await b.close();
})();

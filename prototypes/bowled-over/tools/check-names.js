// PROTOTYPE - NOT FOR PRODUCTION
// The scripts share one page, so a second function of the same name quietly replaces the first: that once
// broke serving in Chapter 1. This lists every top-level name used twice, and fails if there is one.
// Run: node tools/check-names.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), seen = {}, twice = [];
const files = [...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const f of files) {
  const s = fs.readFileSync(path.join(root, f), 'utf8'); if (/^\(function/m.test(s)) continue; // art files keep their names to themselves
  const names = []; for (const m of s.matchAll(/^(?:async )?(?:function (\w+)|(?:const|let|var) (.*))/gm)) {
    if (m[1]) { names.push(m[1]); continue; } let depth = 0, quote = '', cur = ''; const parts = [];
    for (const c of m[2]) { if (quote) { if (c === quote) quote = ''; continue; } if ('\'"`'.includes(c)) { quote = c; continue; } if ('([{'.includes(c)) depth++; if (')]}'.includes(c)) depth--; if ((c === ',' || c === ';') && !depth) { parts.push(cur); cur = ''; } else cur += c; }
    for (const p of [...parts, cur]) { const w = /^\s*(\w+)\s*(=(?!=)|$)/.exec(p); if (w) names.push(w[1]); }
  }
  for (const n of names) { if (seen[n]) twice.push(`${n}: ${seen[n]} and ${f}`); else seen[n] = f; }
}
console.log(twice.length ? 'USED TWICE\n' + twice.join('\n') : `${Object.keys(seen).length} names in ${files.length} files, none used twice`); process.exit(twice.length ? 1 : 0);

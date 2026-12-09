// Hold the Limes: a Roman frontier fort. Build in rounds on the legate's budget, lay the fort
// out so the men are fed, rested and armed, then watch them hold against raids that grow into
// a siege. Scenes and the loop live here; rules in game/, drawing kit in screen.ts.
import { CONFIG, tune, type TuneKey } from './config';
import { params, manual, clock, seedFrom, install } from './hook';
import { rng, setSeed } from './game/rng';
import { cheb, clamp, hash, effOf, budgetOf, edgesOf, waveOf, moraleAfter, wallPosts } from './game/rules';
import { walkPose, attackProgress, thrust, chopAngle, fallPose, corpseGone } from './game/anim';
import type { State, Structure, Enemy, Soldier, Unit, Cell, Loose, Corpse } from './game/types';
import { W, H, FONT, INK, ctx, clear, text, wrap, P, R, L, E, shadow } from './screen';
import { down, hit, pressed, mouse } from './input';
import { SFX, muted, setMuted } from './audio';

const STEP = 1 / 60;            // simulation step in seconds; motion is per second, never per frame
const TITLE = 'Hold the Limes';
const CONTROLS = [
  'Mouse: pick a building (1-8), click to place, drag to build palisade',
  'Right-click or X: sell  ·  Right-drag / Arrows / WASD: pan  ·  Wheel: zoom',
  'Space: sound the horn (start the attack)  ·  F: fast  ·  P: pause  ·  M: mute',
];
/** Anything the game wants a run to see. */
const events: Loose[] = [];

// ---- The world ----------------------------------------------------------------------------
const T = 40, YS = 0.72, TD = T * YS;          // tile width and depth, world px (angled view)
const COLS = 28, ROWS = 20, FOREST = 2;
const KEEP_C = 13, KEEP_R = 9;
const WORLD_W = COLS * T, WORLD_H = ROWS * TD;
/** A building kind: its name, and the config keys of its hit points and cost. */
interface KindDef { name: string; hp: TuneKey; cost?: TuneKey; w?: number; h?: number; desc?: string }
const KINDS: Record<string, KindDef> = {
  keep:     { name: 'Keep', hp: 'hp_keep', w: 2, h: 2 },
  barracks: { name: 'Barracks', cost: 'cost_barracks', hp: 'hp_building', desc: 'Beds for 4 legionaries. Wants a well (rest) and a mess hall (food) in reach.' },
  mess:     { name: 'Mess hall', cost: 'cost_mess', hp: 'hp_building', desc: 'Feeds up to 8 legionaries whose barracks are in reach.' },
  well:     { name: 'Well', cost: 'cost_well', hp: 'hp_building', desc: 'Barracks in reach of a well rest well.' },
  granary:  { name: 'Granary', cost: 'cost_granary', hp: 'hp_building', desc: 'Men fighting in its reach (towers, walls) stay fed.' },
  armory:   { name: 'Armory', cost: 'cost_armory', hp: 'hp_building', desc: 'Towers in reach get full arrows.' },
  wall:     { name: 'Palisade', cost: 'cost_wall', hp: 'hp_wall', desc: 'Blocks raiders. Drag to build a line. Men fight from it.' },
  gate:     { name: 'Gate', cost: 'cost_gate', hp: 'hp_gate', desc: 'Strong. Recruits and supply wagons need a gate.' },
  tower:    { name: 'Archer tower', cost: 'cost_tower', hp: 'hp_tower', desc: 'Takes one legionary as crew. An armory in reach gives full arrows. Can stand on the palisade.' },
};
const TOOLS = ['barracks', 'mess', 'well', 'granary', 'armory', 'wall', 'gate', 'tower', 'sell'];
const BARRIER: Record<string, number> = { wall: 1, gate: 1, tower: 1, keep: 1 };
/** An enemy kind: its name, and the config keys of its numbers. */
interface EnemyDef { name: string; hp: TuneKey; speed: TuneKey; dps: TuneKey }
const ENEMY: Record<string, EnemyDef> = {
  raider:  { name: 'Raider', hp: 'raider_hp', speed: 'raider_speed', dps: 'raider_dps' },
  ladder:  { name: 'Ladder raider', hp: 'raider_hp', speed: 'raider_speed', dps: 'raider_dps' },
  axeman:  { name: 'Armoured axeman', hp: 'axeman_hp', speed: 'axeman_speed', dps: 'axeman_dps' },
  slinger: { name: 'Slinger', hp: 'slinger_hp', speed: 'slinger_speed', dps: 'raider_dps' },
  ram:     { name: 'Ram crew', hp: 'ram_hp', speed: 'ram_speed', dps: 'ram_dps' },
  siege:   { name: 'Siege tower', hp: 'siege_hp', speed: 'siege_speed', dps: 'raider_dps' },
};
const idx = (c: number, r: number): number => r * COLS + c;
const inMap = (c: number, r: number): boolean => c >= 0 && r >= 0 && c < COLS && r < ROWS;
const isForest = (c: number, r: number): boolean => c < FOREST || r < FOREST || c >= COLS - FOREST || r >= ROWS - FOREST;

let scene: string, state: State;
const cam = { x: WORLD_W / 2, y: WORLD_H / 2 + 10, z: 1.05 };

function reset() {
  setSeed(seedFrom(CONFIG.seed));
  state = {
    t: 0, score: 0, gained: '', round: 1, phase: 'build', money: tune.start_money, favor: tune.favor_start,
    structures: [], grid: new Array(COLS * ROWS).fill(null), roster: [], units: [], enemies: [],
    shots: [], fx: [], floaters: [], queue: [], spawnT: 0, tool: null, speed: 1, report: null,
    dispatch: [], nextId: 1, flow: null, flowDirty: true, inside: null, dragging: false, lastPaint: -1,
    stats: { killed: 0, lost: 0, deserted: 0, died: 0 }, rs: null, lose: '', trees: [], hover: null,
    keepRef: null, attackT: 0, marchers: [], corpses: [],
  };
  // The forest band, where the raiders come from.
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (isForest(c, r)) {
    const n = 1 + (hash(c, r) > 0.55 ? 1 : 0);
    for (let i = 0; i < n; i++) state.trees.push({ x: (c + 0.2 + hash(c + i, r * 7) * 0.6) * T, y: (r + 0.3 + hash(c * 3, r + i) * 0.6) * TD, s: 0.8 + hash(r, c + i) * 0.5 });
  }
  // The post as Rome left it: a keep, a well, a short palisade with a gate, four men in tents.
  state.keepRef = addStructure('keep', KEEP_C, KEEP_R);
  addStructure('well', 11, 8);
  for (let c = 10; c <= 17; c++) addStructure(c === 13 ? 'gate' : 'wall', c, 5);
  for (let i = 0; i < 4; i++) newSoldier(60, 50, 65);
  assignHomes(); settleUnits();
  state.dispatch = dispatchFor(1);
  cam.x = WORLD_W / 2; cam.y = WORLD_H / 2 + 10; cam.z = 1.05;
}

// ---- Structures, the grid and the layout rules ------------------------------------------
function addStructure(kind: string, c: number, r: number) {
  const k = KINDS[kind], w = k.w || 1, h = k.h || 1;
  const s = { id: state.nextId++, kind, c, r, w, h, hp: tune[k.hp], maxhp: tune[k.hp], crew: null, hitT: 0, paid: k.cost ? tune[k.cost!] : 0 };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) state.grid[idx(c + x, r + y)] = s;
  state.structures.push(s); state.flowDirty = true; state.inside = null;
  return s;
}
function removeStructure(s: Loose) {
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) state.grid[idx(s.c + x, s.r + y)] = null;
  state.structures.splice(state.structures.indexOf(s), 1);
  state.flowDirty = true; state.inside = null;
  for (const sol of state.roster) if (sol.home === s) sol.home = null;
}
const ofKind = (k: string): Structure[] => state.structures.filter(s => s.kind === k);
const centerOf = (s: Structure): Cell => ({ c: s.c + (s.w - 1) / 2, r: s.r + (s.h - 1) / 2 });
function inReach(a: Cell, kind: string, range: number): Structure[] { return ofKind(kind).filter(s => cheb(a, s) <= range); }
function hasWell(b: Loose) { return inReach(b, 'well', tune.well_range).length > 0; }
function hasArmory(t: Loose) { return inReach(t, 'armory', tune.armory_range).length > 0; }
function nearGranary(p: Loose) { return ofKind('granary').some(g => Math.max(Math.abs(p.c - g.c), Math.abs(p.r - g.r)) <= tune.granary_range); }
// Which legionaries the mess halls feed: each hall feeds mess_capacity men, barracks in reach, first come.
function feeding() {
  const fed = new Set<Soldier>(), left = new Map<Structure, number>(ofKind('mess').map(m => [m, tune.mess_capacity]));
  for (const sol of state.roster) {
    if (!sol.home) continue;
    for (const [m, n] of left) if (n > 0 && cheb(sol.home, m) <= tune.mess_range) { fed.add(sol); left.set(m, n - 1); break; }
  }
  return { fed, left };
}
function barracksStatus(b: Loose) {
  const men = state.roster.filter(s => s.home === b);
  const f = feeding().fed;
  return { men: men.length, well: hasWell(b), fed: men.length ? men.every(m => f.has(m)) : inReach(b, 'mess', tune.mess_range).length > 0 };
}

// The garrison.
function newSoldier(food: Loose, rest: Loose, morale: Loose) {
  const sol = { id: state.nextId++, food, rest, morale, home: null, alive: true, x: KEEP_C + 1, y: KEEP_R + 2.4 };
  state.roster.push(sol); return sol;
}
function assignHomes() {
  const beds = new Map<Structure, number>(ofKind('barracks').map(b => [b, tune.beds_per_barracks]));
  for (const sol of state.roster) if (sol.home && beds.has(sol.home)) beds.set(sol.home, beds.get(sol.home)! - 1); else sol.home = null;
  for (const sol of state.roster) if (!sol.home) {
    for (const [b, n] of beds) if (n > 0) { sol.home = b; beds.set(b, n - 1); break; }
  }
}
function bedsTotal() { return ofKind('barracks').length * tune.beds_per_barracks; }
function settleUnits() { // where the men idle in the build phase
  const byHome = new Map();
  for (const sol of state.roster) {
    const k = sol.home ? sol.home.id : 0, n = byHome.get(k) || 0; byHome.set(k, n + 1);
    if (sol.home) { sol.x = sol.home.c + 0.2 + (n % 2) * 0.6; sol.y = sol.home.r + 1.25 + Math.floor(n / 2) * 0.35; }
    else { sol.x = KEEP_C - 0.6 + (n % 4) * 0.9; sol.y = KEEP_R + 2.6 + Math.floor(n / 4) * 0.5; }
  }
}
const eff = (s: Soldier): number => effOf(s, tune.eff_min);
function avgNeed(k: 'food' | 'rest' | 'morale'): number { const r = state.roster; return r.length ? r.reduce((a, s) => a + s[k], 0) / r.length : 0; }

// Inside the walls: cells the forest edge cannot reach without crossing a wall, gate or tower.
function computeInside() {
  const seen = new Uint8Array(COLS * ROWS), q = [];
  const open = (i: number): boolean => { const s = state.grid[i]; return !(s && BARRIER[s.kind]); };
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (isForest(c, r) && open(idx(c, r))) { seen[idx(c, r)] = 1; q.push(idx(c, r)); }
  while (q.length) {
    const i = q.pop()!, c = i % COLS, r = (i / COLS) | 0;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = c + dc, nr = r + dr; if (!inMap(nc, nr)) continue;
      const j = idx(nc, nr); if (!seen[j] && open(j)) { seen[j] = 1; q.push(j); }
    }
  }
  const inside = new Uint8Array(COLS * ROWS); let n = 0;
  for (let i = 0; i < inside.length; i++) if (!seen[i] && !(state.grid[i] && BARRIER[state.grid[i].kind])) { inside[i] = 1; n++; }
  const k = state.keepRef;
  // The keep counts as enclosed when every cell around it is inside or a barrier.
  let enclosed = n > 0;
  for (let r = k.r - 1; r <= k.r + 2 && enclosed; r++) for (let c = k.c - 1; c <= k.c + 2; c++) {
    const i = idx(c, r), s = state.grid[i]; if (s === k) continue;
    if (!inside[i] && !(s && BARRIER[s.kind])) { enclosed = false; break; }
  }
  state.inside = { cells: inside, enclosed };
}
function legAllowed(c: number, r: number) {
  if (!inMap(c, r)) return false;
  if (!state.inside) computeInside();
  if (!state.inside!.enclosed) return !isForest(c, r);
  const s = state.grid[idx(c, r)];
  return state.inside!.cells[idx(c, r)] === 1 || (s && BARRIER[s.kind] && s.kind !== 'keep') || s === state.keepRef;
}

// The raiders' way to the keep: Dijkstra over the grid, a structure costing what it takes to break.
function enterCost(i: number) {
  const s = state.grid[i];
  if (!s) { const c = i % COLS, r = (i / COLS) | 0; return isForest(c, r) ? 1.4 : 1; }
  if (s.kind === 'keep') return 0;
  return 1 + s.hp / (s.kind === 'wall' ? 10 : s.kind === 'gate' ? 13 : 12);
}
function computeFlow() {
  const N = COLS * ROWS, dist = new Float32Array(N).fill(1e9), done = new Uint8Array(N);
  const k = state.keepRef;
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) dist[idx(k.c + x, k.r + y)] = 0;
  for (;;) {
    let best = -1, bd = 1e9;
    for (let i = 0; i < N; i++) if (!done[i] && dist[i] < bd) { bd = dist[i]; best = i; }
    if (best < 0) break;
    done[best] = 1;
    const c = best % COLS, r = (best / COLS) | 0, cost = enterCost(best);
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = c + dc, nr = r + dr; if (!inMap(nc, nr)) continue;
      const j = idx(nc, nr), d = bd + cost;
      if (d < dist[j]) dist[j] = d;
    }
  }
  state.flow = dist; state.flowDirty = false;
}

// ---- Rounds --------------------------------------------------------------------------------
function edgesFor(r: number): string[] { return edgesOf(r, tune); }
function waveFor(r: number): string[] { return waveOf(r, tune); }
function dispatchFor(r: number) {
  const lines = [];
  const kinds = waveFor(r), count = (k: string): number => kinds.filter(x => x === k).length;
  if (r === 1) lines.push('Legate Varro: Hold this quiet stretch of the limes for ' + tune.rounds + ' seasons, until the new cohort relieves you. Rome expects thrift. Your budget: ' + tune.start_money + ' denarii.');
  const edges = edgesFor(r);
  let scout = `Scouts: ${kinds.length} enemies gather in the ${edges.join(', ')} forest`;
  const extra = [];
  if (count('axeman')) extra.push(`${count('axeman')} armoured axemen`);
  if (count('slinger')) extra.push(`${count('slinger')} slingers`);
  if (count('ram')) extra.push(`${count('ram')} rams`);
  if (count('siege')) extra.push(`${count('siege')} siege towers`);
  if (r >= tune.ladder_from) extra.push('ladders');
  lines.push(scout + (extra.length ? ', with ' + extra.join(', ') + '.' : '.'));
  if (r === tune.east_from) lines.push('A second warband comes from the East. Your walls must face two ways.');
  if (r === tune.ram_from) lines.push('Rams and ladders: the raids are becoming a siege.');
  if (r === tune.siege_from) lines.push('Siege towers! They will land men on your palisade.');
  if (state && state.favor < tune.budget_cut_below) lines.push('Legate Varro: Your budget is cut. Fail me again and you are recalled.');
  return lines;
}
function budgetFor(round: number, favor: number): number { return budgetOf(round, favor, tune.base_budget, tune.budget_growth); }

function soundHorn() {
  const st = state;
  st.phase = 'attack'; st.speed = 1; st.tool = null; st.attackT = 0;
  // The night before: the layout feeds and rests the men.
  const fed = feeding().fed;
  for (const sol of st.roster) {
    if (!sol.home) { sol.rest += tune.rest_tent; sol.food += tune.food_no_mess; }
    else { sol.rest += hasWell(sol.home) ? tune.rest_with_well : tune.rest_no_well; sol.food += fed.has(sol) ? tune.food_mess : tune.food_no_mess; }
    sol.rest = clamp(sol.rest, 0, 100); sol.food = clamp(sol.food, 0, 100);
  }
  // Crews to the towers first, the rest to the field.
  for (const t of ofKind('tower')) t.crew = null;
  const free = st.roster.slice();
  st.marchers = [];
  for (const t of ofKind('tower')) {
    if (!free.length) break;
    t.crew = free.shift(); t.crew.post = t; t.cd = 0.5;
    t.crewIn = !tune.crew_march;
    if (!t.crewIn) st.marchers.push({ sol: t.crew, x: t.crew.x, y: t.crew.y, tower: t });
  }
  st.units = free.map(sol => { sol.post = null; return { sol, x: sol.x, y: sol.y, hp: tune.hp_legionary, cd: 0, home: { x: sol.x, y: sol.y }, face: 1, swing: 0, walk: 0, moving: false, hitT: 0, px: sol.x, py: sol.y }; });
  // The rest march to posts on the palisade facing the scouted sides.
  if (tune.man_the_walls) {
    const walls = st.structures.filter(s => s.kind === 'wall' || s.kind === 'gate').map(s => ({ c: s.c, r: s.r }));
    const posts = wallPosts(st.units.length, walls, edgesFor(st.round), { c: KEEP_C + 0.5, r: KEEP_R + 0.5 });
    st.units.forEach((u, i) => { const p = posts[i]; if (p) u.home = { x: p.c + 0.5, y: p.r + 0.55 }; });
  }
  // The wave.
  const kinds = waveFor(st.round), edges = edgesFor(st.round);
  for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
  // Heavy pieces come late in the wave.
  kinds.sort((a, b) => Number(a === 'ram' || a === 'siege') - Number(b === 'ram' || b === 'siege'));
  st.queue = kinds.map((k, i) => {
    let kind = k;
    if (k === 'raider' && st.round >= tune.ladder_from && rng() < tune.ladder_chance) kind = 'ladder';
    return { kind, edge: edges[i % edges.length], at: 1 + i * tune.spawn_window / kinds.length };
  });
  st.spawnT = 0;
  st.rs = { keepStart: st.keepRef.hp, lost: [], died: 0, killed: 0, unmanned: ofKind('tower').filter(t => !t.crew).length };
  computeFlow();
  SFX.horn();
  events.push({ type: 'horn', round: st.round });
}

function spawn(q: Loose) {
  const k = ENEMY[q.kind];
  let c, r;
  const along = 3 + Math.floor(rng() * (COLS - 6)), down = 3 + Math.floor(rng() * (ROWS - 6));
  if (q.edge === 'North') { c = along; r = 0; }
  else if (q.edge === 'South') { c = along; r = ROWS - 1; }
  else if (q.edge === 'East') { c = COLS - 1; r = down; }
  else { c = 0; r = down; }
  const hp = tune[k.hp] * (1 + tune.hp_growth * (state.round - 1));
  state.enemies.push({ kind: q.kind, x: c + 0.5, y: r + 0.5, hp, maxhp: hp, cd: rng(), ox: (rng() - 0.5) * 0.4, oy: (rng() - 0.5) * 0.4, climbT: 0, onWall: null, face: 1, swing: 0, deployed: false, anim: rng() * 6 });
}

function damageStructure(s: Loose, d: number) {
  s.hp -= d; s.hitT = 0.15;
  if (s.hp <= 0 && state.structures.includes(s)) destroyStructure(s);
}
function destroyStructure(s: Loose) {
  const st = state;
  if (s.kind === 'keep') { s.hp = 0; return; }
  if (s.kind === 'tower' && s.crew) { if (s.crewIn) killSoldier(s.crew); else { s.crew.post = null; state.marchers = state.marchers.filter(m => m.tower !== s); } s.crew = null; }
  removeStructure(s);
  st.rs && st.rs.lost.push(s.kind); st.stats.lost++;
  const p = worldOf(s.c + 0.5, s.r + 0.5);
  for (let i = 0; i < 14; i++) st.fx.push({ x: p.x, y: p.y - 8, vx: (rng() - 0.5) * 80, vy: -40 - rng() * 60, t: 0.8, col: i % 2 ? '#8a6a48' : '#6b6259', s: 3 + rng() * 3 });
  floater(s.c + 0.5, s.r, KINDS[s.kind].name + ' lost', '#ffb08a');
  SFX.crash();
}
function killSoldier(sol: Loose) {
  if (!sol.alive) return;
  sol.alive = false; state.roster.splice(state.roster.indexOf(sol), 1);
  const u = state.units.find(v => v.sol === sol);
  if (u) state.corpses.push({ kind: 'legionary', x: u.x, y: u.y, face: u.face, t: 0 });
  else if (sol.post) state.corpses.push({ kind: 'legionary', x: sol.post.c + 0.5, y: sol.post.r + 0.95, face: 1, t: 0 });
  state.marchers = state.marchers.filter(m => m.sol !== sol);
  state.units = state.units.filter(u => u.sol !== sol);
  if (state.rs) state.rs.died++; state.stats.died++;
}
function floater(c: number, r: number, s: Loose, col: string) { state.floaters.push({ c, r, s, col, t: 1.6 }); }
function worldOf(c: number, r: number) { return { x: c * T, y: r * TD }; }

function updateAttack(dt: number) {
  const st = state;
  st.attackT += dt;
  if (st.flowDirty) computeFlow();
  st.spawnT += dt;
  while (st.queue.length && st.queue[0].at <= st.spawnT) spawn(st.queue.shift());
  const keep = st.keepRef;
  const kc = keep.c + 1, kr = keep.r + 1;

  // Towers.
  for (const m of st.marchers.slice()) { // crews marching to their towers
    const tx = m.tower.c + 0.5, ty = m.tower.r + 0.9;
    const d = Math.hypot(tx - m.x, ty - m.y), sp = tune.leg_speed * dt;
    if (d <= sp || !st.structures.includes(m.tower)) { m.tower.crewIn = true; st.marchers.splice(st.marchers.indexOf(m), 1); continue; }
    m.x += (tx - m.x) / d * sp; m.y += (ty - m.y) / d * sp;
  }
  for (const t of ofKind('tower')) {
    if (!t.crew || !t.crewIn) continue;
    t.cd -= dt;
    if (t.cd > 0) continue;
    let best = null, bd = tune.tower_range;
    for (const e of st.enemies) { const d = Math.hypot(e.x - (t.c + 0.5), e.y - (t.r + 0.5)); if (d < bd) { bd = d; best = e; } }
    if (!best) continue;
    const rate = (hasArmory(t) ? 1 : tune.no_ammo_rate) * eff(t.crew);
    t.cd = tune.arrow_interval / Math.max(0.05, rate);
    st.shots.push({ kind: 'arrow', x0: t.c + 0.5, y0: t.r + 0.4, h0: 48, tgt: best, t: 0, dur: 0.3, dmg: tune.arrow_damage });
    SFX.arrow();
  }

  // Legionaries in the field.
  for (const u of st.units) { u.px = u.x; u.py = u.y; }
  for (const e of st.enemies) { e.px = e.x; e.py = e.y; }
  for (const u of st.units) {
    u.swing = Math.max(0, u.swing - dt);
    let tgt = null, bd = 1e9;
    for (const e of st.enemies) {
      if (Math.hypot(e.x - kc, e.y - kr) > tune.leash) continue;
      const d = Math.hypot(e.x - u.x, e.y - u.y);
      if (d < bd) { bd = d; tgt = e; }
    }
    let gx, gy;
    if (tgt) {
      u.face = tgt.x < u.x ? -1 : 1;
      if (bd <= tune.leg_reach) {
        u.cd -= dt;
        if (u.cd <= 0) { u.cd = 0.5; u.swing = tune.anim_attack; hurtEnemy(tgt, tune.leg_dps * 0.5 * eff(u.sol)); SFX.clash(); }
        continue;
      }
      gx = tgt.x; gy = tgt.y;
    } else { gx = u.home.x; gy = u.home.y; if (Math.hypot(gx - u.x, gy - u.y) < 0.1) continue; }
    const d = Math.hypot(gx - u.x, gy - u.y) || 1, sp = tune.leg_speed * dt;
    const mx = (gx - u.x) / d * sp, my = (gy - u.y) / d * sp;
    if (legAllowed(Math.floor(u.x + mx), Math.floor(u.y + my))) { u.x += mx; u.y += my; }
    else if (legAllowed(Math.floor(u.x + mx), Math.floor(u.y))) u.x += mx;
    else if (legAllowed(Math.floor(u.x), Math.floor(u.y + my))) u.y += my;
  }

  // Raiders.
  for (const e of st.enemies) {
    e.anim += dt; e.swing = Math.max(0, e.swing - dt);
    const K = ENEMY[e.kind];
    const c = Math.floor(e.x), r = Math.floor(e.y), here = inMap(c, r) ? idx(c, r) : -1;
    // A siege tower at the wall lands its men.
    if (e.kind === 'siege' && e.deployT !== undefined) {
      e.deployT -= dt;
      if (e.deployT <= 0 && !e.deployed) {
        e.deployed = true;
        for (let i = 0; i < tune.siege_drop; i++) {
          const hp = tune.raider_hp * (1 + tune.hp_growth * (st.round - 1));
          st.enemies.push({ kind: 'raider', x: e.wallC + 0.5 + (rng() - 0.5) * 0.5, y: e.wallR + 0.5 + (rng() - 0.5) * 0.3, hp, maxhp: hp, cd: rng(), ox: 0, oy: 0, climbT: 0, onWall: idx(e.wallC, e.wallR), face: 1, swing: 0, anim: rng() * 6 });
        }
        floater(e.wallC + 0.5, e.wallR, 'Men on the wall!', '#ffcf8a');
      }
      continue;
    }
    // Slingers stop and shoot what they can reach.
    if (e.kind === 'slinger') {
      let tgt = null, bd = tune.slinger_range;
      for (const u of st.units) { const d = Math.hypot(u.x - e.x, u.y - e.y); if (d < bd) { bd = d; tgt = u; } }
      for (const t of ofKind('tower')) { const d = Math.hypot(t.c + 0.5 - e.x, t.r + 0.5 - e.y); if (d < bd) { bd = d; tgt = t; } }
      if (tgt) {
        e.cd -= dt;
        if (e.cd <= 0) { e.cd = tune.slinger_interval; e.swing = tune.anim_attack; st.shots.push({ kind: 'stone', x0: e.x, y0: e.y, h0: 14, tgt, t: 0, dur: 0.45, dmg: tune.slinger_damage }); }
        continue;
      }
    }
    // Melee: a legionary in reach comes first (not for rams and siege towers).
    if (e.kind !== 'ram' && e.kind !== 'siege') {
      let tgt = null, bd = tune.leg_reach;
      for (const u of st.units) { const d = Math.hypot(u.x - e.x, u.y - e.y); if (d < bd) { bd = d; tgt = u; } }
      if (tgt) {
        e.face = tgt.x < e.x ? -1 : 1;
        e.cd -= dt;
        if (e.cd <= 0) { e.cd = 0.6; e.swing = tune.anim_attack; tgt.hp -= tune[K.dps] * 0.6; tgt.hitT = tune.hit_flash; if (tgt.hp <= 0) killSoldier(tgt.sol); }
        continue;
      }
    }
    // At the keep: attack it.
    if (here >= 0 && st.grid[here] === keep) { e.cd -= dt; if (e.cd <= 0) { e.cd = 0.6; e.swing = tune.anim_attack; damageStructure(keep, tune[K.dps] * 0.6); } continue; }
    // Otherwise follow the flow downhill to the keep.
    let best = -1, bd = 1e9;
    if (here >= 0) for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = c + dc, nr = r + dr; if (!inMap(nc, nr)) continue;
      const j = idx(nc, nr), s = st.grid[j];
      const passable = !s || j === e.onWall;
      const v = st.flow![j] + (passable ? 1 : enterCost(j));
      if (v < bd) { bd = v; best = j; }
    }
    if (best < 0) continue;
    const s = st.grid[best];
    const bc = best % COLS, br = (best / COLS) | 0;
    if (s && best !== e.onWall) {
      // Ladders over a palisade; siege towers dock; everyone else hacks through.
      if (e.kind === 'ladder' && s.kind === 'wall') {
        e.climbT += dt; if (e.climbT >= tune.climb_time) { e.onWall = best; e.climbT = 0; }
        continue;
      }
      if (e.kind === 'siege' && (s.kind === 'wall' || s.kind === 'gate' || s.kind === 'tower')) { e.deployT = tune.siege_deploy; e.wallC = bc; e.wallR = br; continue; }
      e.cd -= dt; e.face = bc < c ? -1 : 1;
      if (e.kind === 'siege') continue;
      if (e.cd <= 0) { e.cd = 0.6; e.swing = tune.anim_attack; damageStructure(s, tune[K.dps] * 0.6); if (e.kind === 'ram') SFX.crash(); }
      continue;
    }
    const tx = bc + 0.5 + e.ox, ty = br + 0.5 + e.oy;
    const d = Math.hypot(tx - e.x, ty - e.y) || 1, sp = tune[K.speed] * dt;
    e.face = tx < e.x ? -1 : 1;
    e.x += (tx - e.x) / d * Math.min(sp, d); e.y += (ty - e.y) / d * Math.min(sp, d);
  }

  // Missiles.
  for (const sh of st.shots) {
    sh.t += dt;
    if (sh.t >= sh.dur && !sh.done) {
      sh.done = true;
      const g = sh.tgt;
      if (sh.kind === 'arrow') { if (st.enemies.includes(g)) hurtEnemy(g, sh.dmg * (g.kind === 'axeman' ? 1 - tune.axeman_armor : 1)); }
      else if (g.kind && KINDS[g.kind]) { if (st.structures.includes(g)) damageStructure(g, sh.dmg); }
      else if (st.units.includes(g)) { g.hp -= sh.dmg; g.hitT = tune.hit_flash; if (g.hp <= 0) killSoldier(g.sol); }
    }
  }
  st.shots = st.shots.filter(s => !s.done);
  st.enemies = st.enemies.filter(e => e.hp > 0);
  // Walk cycles and hit flashes, from how far each figure moved this step.
  for (const u of st.units) { const d = Math.hypot(u.x - u.px, u.y - u.py); u.moving = d > 1e-4; u.walk += d; u.hitT = Math.max(0, u.hitT - dt); }
  for (const e of st.enemies) { const d = Math.hypot(e.x - e.px, e.y - e.py); e.moving = d > 1e-4; e.walk = (e.walk || 0) + d; e.hitT = Math.max(0, (e.hitT || 0) - dt); }

  if (keep.hp <= 0) { lose('The keep has fallen. The frontier is open.'); return; }
  if (!st.queue.length && !st.enemies.length && st.attackT > 2) endAttack();
}
function hurtEnemy(e: Loose, d: number) {
  e.hp -= d; e.hitT = tune.hit_flash;
  if (e.hp <= 0 && !e.dead) {
    state.corpses.push({ kind: e.kind, x: e.x, y: e.y, face: e.face, t: 0 });
    e.dead = true; state.stats.killed++; if (state.rs) state.rs.killed++; state.score += e.kind === 'ram' || e.kind === 'siege' ? 50 : 10;
    const p = worldOf(e.x, e.y);
    for (let i = 0; i < 6; i++) state.fx.push({ x: p.x, y: p.y - 6, vx: (rng() - 0.5) * 50, vy: -30 - rng() * 30, t: 0.5, col: '#5b6b80', s: 2.5 });
  }
}

function endAttack() {
  const st = state, rs = st.rs!, lines: string[] = [], favor: [number, string][] = [];
  // After the fight: tired, and hungry unless a granary kept them fed.
  for (const sol of st.roster) {
    sol.rest = clamp(sol.rest - tune.rest_fight_cost, 0, 100);
    let pos;
    if (sol.post) pos = { c: sol.post.c, r: sol.post.r };
    else { const u = st.units.find(u => u.sol === sol); pos = u ? { c: Math.floor(u.x), r: Math.floor(u.y) } : { c: KEEP_C, r: KEEP_R }; }
    sol.food = clamp(sol.food - (nearGranary(pos) ? tune.food_granary_drain : tune.food_field_drain), 0, 100);
  }
  const keepLost = Math.max(0, rs.keepStart - st.keepRef.hp) / st.keepRef.maxhp * 100;
  const clean = keepLost < 0.5 && rs.lost.length === 0;
  for (const sol of st.roster) {
    sol.morale += moraleAfter(sol, tune.morale_factor, rs.died, tune.morale_casualty, clean, tune.morale_clean);
  }
  lines.push(`Raiders slain: ${rs.killed}   ·   Legionaries fallen: ${rs.died}`);
  if (rs.lost.length) lines.push(`Lost: ${rs.lost.map(k => KINDS[k].name).join(', ')}`);
  // Wages.
  const pay = st.roster.length * tune.wage;
  st.money -= pay;
  lines.push(`Wages paid: ${pay} denarii for ${st.roster.length} men`);
  if (st.money < 0) {
    for (const sol of st.roster) sol.morale += tune.morale_unpaid;
    favor.push([-tune.favor_debt, 'In debt to the paymasters']);
    lines.push('The pay chest is empty. The men are owed.');
  }
  for (const sol of st.roster) sol.morale = clamp(sol.morale, 0, 100);
  // Desertion.
  let deserted = 0;
  for (const sol of st.roster.slice()) if (sol.morale < tune.desert_below && rng() < tune.desert_chance) {
    st.roster.splice(st.roster.indexOf(sol), 1); deserted++; st.stats.deserted++;
    for (const t of ofKind('tower')) if (t.crew === sol) t.crew = null;
  }
  if (deserted) lines.push(`${deserted} legionaries deserted in the night.`);
  // The legate's judgement.
  if (keepLost >= 0.5) favor.push([-Math.round(keepLost * tune.favor_keep_dmg), `The keep was damaged (${Math.round(keepLost)}%)`]);
  if (rs.lost.length) favor.push([-rs.lost.length * tune.favor_building_lost, `${rs.lost.length} structures lost`]);
  if (clean) favor.push([tune.favor_clean, 'The post held cleanly']);
  if (rs.unmanned) favor.push([-rs.unmanned * tune.favor_unmanned, `${rs.unmanned} towers stood unmanned`]);
  const idle = idleBuildings();
  if (idle.length) favor.push([-idle.length * tune.favor_waste, `Wasted on idle ${idle.map(s => KINDS[s.kind].name.toLowerCase()).join(', ')}`]);
  if (!ofKind('gate').length) favor.push([-tune.favor_no_gate, 'No gate: supply wagons cannot reach you']);
  if (st.roster.length && avgNeed('morale') < 40) favor.push([-tune.favor_grumble, 'The men grumble, and word reaches Rome']);
  const df = favor.reduce((a, f) => a + f[0], 0);
  st.favor = clamp(st.favor + df, 0, 100);
  const budget = budgetFor(st.round + 1, st.favor);
  st.report = { round: st.round, lines, favor, df, budget, deserted };
  for (const t of ofKind('tower')) { if (t.crew) t.crew.post = null; t.crew = null; }
  st.units = []; st.enemies = []; st.shots = []; st.marchers = [];
  events.push({ type: 'report', round: st.round });

  if (deserted && st.roster.length < tune.min_garrison) { lose('The garrison deserted. A fort with no men is no fort.'); return; }
  if (st.favor <= 0) { lose('Recalled to Rome in disgrace. The legate has lost all faith in you.'); return; }
  if (st.round >= tune.rounds) {
    st.gained = `Relief arrives! You held the limes for ${tune.rounds} seasons.`;
    SFX.fanfare(); scene = 'results'; return;
  }
  st.phase = 'report';
  SFX.fanfare();
}
function idleBuildings() {
  const out = [];
  const bar = ofKind('barracks'), towers = ofKind('tower');
  for (const m of ofKind('mess')) if (!bar.some(b => cheb(b, m) <= tune.mess_range)) out.push(m);
  for (const w of ofKind('well')) if (!bar.some(b => cheb(b, w) <= tune.well_range)) out.push(w);
  for (const a of ofKind('armory')) if (!towers.some(t => cheb(t, a) <= tune.armory_range)) out.push(a);
  for (const g of ofKind('granary')) if (!state.structures.some(s => (s.kind === 'tower' || s.kind === 'wall' || s.kind === 'gate') && cheb(s, g) <= tune.granary_range)) out.push(g);
  return out;
}
function lose(why: string) {
  state.lose = why; state.gained = why; scene = 'over'; SFX.dread();
  events.push({ type: 'lose', why });
}
function nextRound() {
  const st = state;
  st.money += st.report!.budget;
  st.round++;
  // Recruits come through a gate, if there is one and a bed for them.
  let recruits = 0;
  if (ofKind('gate').length) {
    const free = bedsTotal() - st.roster.length;
    for (let i = 0; i < Math.min(free, tune.recruits_per_round); i++) {
      if (st.money < tune.recruit_fee) break;
      st.money -= tune.recruit_fee; newSoldier(55, 55, 60); recruits++;
    }
  }
  assignHomes(); settleUnits();
  st.dispatch = dispatchFor(st.round);
  st.dispatch.unshift(`The legate sends ${st.report!.budget} denarii.` + (recruits ? ` ${recruits} recruits arrive (${recruits * tune.recruit_fee} denarii).` : ''));
  st.report = null; st.phase = 'build';
  for (const s of st.structures) s.hp = Math.min(s.maxhp, s.hp + s.maxhp * 0.25); // carpenters patch a quarter
  st.flowDirty = true;
  SFX.coin();
}

// ---- Building ------------------------------------------------------------------------------
function canPlace(kind: string, c: number, r: number) {
  if (!inMap(c, r) || isForest(c, r)) return 'Not in the forest';
  const s = state.grid[idx(c, r)];
  if (s && !(kind === 'tower' && s.kind === 'wall')) return 'Occupied';
  const cost = tune[KINDS[kind].cost!] - (s ? 0 : 0);
  if (state.money < cost) return 'Not enough denarii';
  return '';
}
function place(kind: string, c: number, r: number) {
  const why = canPlace(kind, c, r);
  if (why) { SFX.deny(); return false; }
  const old = state.grid[idx(c, r)];
  if (old) removeStructure(old);
  state.money -= tune[KINDS[kind].cost!];
  const s = addStructure(kind, c, r);
  assignHomes(); settleUnits();
  // Say what the layout gives, where it was placed.
  const tags = placementTags(kind, c, r, true);
  tags.forEach((t, i) => floater(c + 0.5, r - 0.2 - i * 0.6, t.s, t.good ? '#c8f5a0' : '#ffb08a'));
  SFX.place();
  const p = worldOf(c + 0.5, r + 0.8);
  for (let i = 0; i < 8; i++) state.fx.push({ x: p.x, y: p.y, vx: (rng() - 0.5) * 60, vy: -10 - rng() * 20, t: 0.4, col: '#b8a07a', s: 2.5 });
  events.push({ type: 'place', kind, c, r });
  return s;
}
function sell(c: number, r: number) {
  const s = inMap(c, r) && state.grid[idx(c, r)];
  if (!s || s.kind === 'keep') { SFX.deny(); return; }
  const back = Math.round(tune[KINDS[s.kind].cost!] * tune.sell_refund * (s.hp / s.maxhp));
  removeStructure(s); state.money += back;
  assignHomes(); settleUnits();
  floater(c + 0.5, r, `+${back}`, '#ffe08a'); SFX.sell();
}
// What a building would do at (c, r), in words, for the ghost and the floaters.
function placementTags(kind: string, c: number, r: number, placed: boolean) {
  const p = { c, r }, out: { s: string; good: boolean }[] = [];
  const good = (s: string): number => out.push({ s, good: true }), bad = (s: string): number => out.push({ s, good: false });
  if (kind === 'barracks') {
    inReach(p, 'well', tune.well_range).length ? good('+rest (well in reach)') : bad('no well in reach: poor rest');
    const halls = inReach(p, 'mess', tune.mess_range);
    if (!halls.length) bad('no mess hall in reach: hungry');
    else { const { left } = feeding(); const room = halls.reduce((a, m) => a + (left.get(m) || 0), 0); (room > 0 || placed) ? good('+food (mess hall in reach)') : bad('mess hall full'); }
    if (nearGranary(p)) good('granary near');
  } else if (kind === 'well') {
    const n = inReach(p, 'barracks', tune.well_range).length; n ? good(`rests ${n} barracks`) : bad('no barracks in reach yet');
  } else if (kind === 'mess') {
    const n = inReach(p, 'barracks', tune.mess_range).length; n ? good(`feeds ${n} barracks (up to ${tune.mess_capacity} men)`) : bad('no barracks in reach yet');
  } else if (kind === 'armory') {
    const n = inReach(p, 'tower', tune.armory_range).length; n ? good(`arms ${n} towers`) : bad('no tower in reach yet');
  } else if (kind === 'granary') {
    const n = state.structures.filter(s => (s.kind === 'tower' || s.kind === 'wall' || s.kind === 'gate') && cheb(s, p) <= tune.granary_range).length;
    n ? good(`feeds the men on ${n} wall pieces`) : bad('no walls in reach yet');
  } else if (kind === 'tower') {
    inReach(p, 'armory', tune.armory_range).length ? good('full arrows (armory in reach)') : bad(`no armory: ${Math.round(tune.no_ammo_rate * 100)}% arrows`);
    nearGranary(p) ? good('crew fed (granary)') : bad('crew goes hungry in a fight');
    const crews = state.roster.length, towers = ofKind('tower').length + (placed ? 0 : 1);
    if (towers > crews) bad('not enough men to crew it');
  } else if (kind === 'wall' || kind === 'gate') {
    if (nearGranary(p)) good('defenders here stay fed');
  }
  return out;
}
const RANGE_OF: Record<string, [TuneKey, string]> = { well: ['well_range', '#5aa9e6'], mess: ['mess_range', '#e6b35a'], armory: ['armory_range', '#d9764a'], granary: ['granary_range', '#c9c25a'] };

// ---- The legate's tutorial (round 1) --------------------------------------------------------
function hints(): [string, boolean][] {
  const st = state, b = ofKind('barracks');
  const fed = feeding().fed;
  return [
    ['Build a Barracks near the well (+rest)', b.some(hasWell)],
    ['Build a Mess hall in reach of it (+food)', st.roster.some(s => fed.has(s))],
    ['Put an Archer tower on the palisade', ofKind('tower').length > 0],
    ['Add an Armory near the tower (full arrows)', ofKind('tower').some(hasArmory)],
    ['Press Space to sound the horn', st.phase !== 'build'],
  ];
}

// ---- Camera and UI layout -------------------------------------------------------------------
const TOPH = 50, BAR_Y = H - 84;
function screenToWorld(px: number, py: number) { return { x: (px - W / 2) / cam.z + cam.x, y: (py - H / 2) / cam.z + cam.y }; }
function screenToCell(px: number, py: number) { const w = screenToWorld(px, py); return { c: Math.floor(w.x / T), r: Math.floor(w.y / TD) }; }
function toolButtons() {
  const bw = 112, gap = 6, x0 = (W - (TOOLS.length * (bw + gap) - gap)) / 2;
  return TOOLS.map((k, i) => ({ k, x: x0 + i * (bw + gap), y: BAR_Y + 8, w: bw, h: 68 }));
}
const HORN_BTN = { x: W - 214, y: 6, w: 204, h: 38 };
const CONT_BTN = { x: W / 2 - 110, y: 0, w: 220, h: 42 };
const inBox = (b: { x: number; y: number; w: number; h: number }, x: number, y: number): boolean => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;

function handleMouse() {
  const st = state;
  for (const ev of mouse.clicks) {
    if (ev.type === 'wheel') {
      const before = screenToWorld(ev.x, ev.y);
      cam.z = clamp(cam.z * (ev.d! > 0 ? 0.9 : 1.1), 0.7, 2.4);
      const after = screenToWorld(ev.x, ev.y);
      cam.x += before.x - after.x; cam.y += before.y - after.y;
      continue;
    }
    if (st.phase === 'report') {
      if (ev.type === 'down' && inBox(CONT_BTN, ev.x, ev.y)) nextRound();
      continue;
    }
    if (ev.type === 'down') {
      if (inBox(HORN_BTN, ev.x, ev.y)) { if (st.phase === 'build') soundHorn(); else st.speed = st.speed > 1 ? 1 : tune.fast_speed; continue; }
      const btn = ev.y > BAR_Y && toolButtons().find(b => inBox(b, ev.x, ev.y));
      if (btn) { st.tool = st.tool === btn.k ? null : btn.k; SFX.coin(); continue; }
      if (ev.y > BAR_Y || ev.y < TOPH) continue;
      if (st.phase !== 'build' || !st.tool) continue;
      const { c, r } = screenToCell(ev.x, ev.y);
      if (st.tool === 'sell') sell(c, r);
      else { place(st.tool, c, r); if (st.tool === 'wall') { st.dragging = true; st.lastPaint = idx(c, r); } }
    } else if (ev.type === 'move') {
      if (st.dragging && mouse.left && st.phase === 'build' && st.tool === 'wall') {
        const { c, r } = screenToCell(ev.x, ev.y);
        if (inMap(c, r) && idx(c, r) !== st.lastPaint) { st.lastPaint = idx(c, r); if (!canPlace('wall', c, r)) place('wall', c, r); }
      }
    } else if (ev.type === 'up') { st.dragging = false; }
    else if (ev.type === 'rclick') {
      if (st.tool && st.tool !== 'sell') { st.tool = null; continue; }
      if (st.phase === 'build' && ev.y > TOPH && ev.y < BAR_Y) { const { c, r } = screenToCell(ev.x, ev.y); sell(c, r); }
    }
  }
  mouse.clicks.length = 0;
  // Right-drag pans.
  if (mouse.right) { cam.x -= (mouse.x - mouse.rx) / cam.z; cam.y -= (mouse.y - mouse.ry) / cam.z; mouse.rx = mouse.x; mouse.ry = mouse.y; }
}
function panKeys(dt: number) {
  const v = 420 * dt / cam.z;
  if (down.has('ArrowLeft') || down.has('KeyA')) cam.x -= v;
  if (down.has('ArrowRight') || down.has('KeyD')) cam.x += v;
  if (down.has('ArrowUp') || down.has('KeyW')) cam.y -= v;
  if (down.has('ArrowDown') || down.has('KeyS')) cam.y += v;
  cam.x = clamp(cam.x, 0, WORLD_W); cam.y = clamp(cam.y, 0, WORLD_H);
}

// ---- Ground and trees ----------------------------------------------------------------------
function drawGround() {
  if (!state.inside) computeInside();
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const h = hash(c, r), x = c * T, y = r * TD;
    let col;
    if (isForest(c, r)) col = h < 0.5 ? '#4d6b39' : '#47633a';
    else if (state.inside!.cells[idx(c, r)]) col = h < 0.5 ? '#c9b07e' : '#c4aa77'; // packed earth inside the walls
    else col = h < 0.33 ? '#8fae5c' : h < 0.66 ? '#88a857' : '#94b462';
    ctx.fillStyle = col; ctx.fillRect(x, y, T + 0.5, TD + 0.5);
    if (!isForest(c, r) && !state.inside!.cells[idx(c, r)] && h > 0.8) { // grass tufts
      L(x + 10, y + 18, x + 12, y + 12, '#6d8f45', 1.2); L(x + 14, y + 18, x + 15, y + 11, '#6d8f45', 1.2); L(x + 17, y + 18, x + 19, y + 13, '#6d8f45', 1.2);
    }
    if (state.inside!.cells[idx(c, r)] && h > 0.85) E(x + 12 + h * 10, y + 14, 2.5, 1.5, '#a89268', null);
  }
  // A faint grid in the build phase, so placement reads.
  if (state.phase === 'build') {
    ctx.strokeStyle = 'rgba(60,50,30,0.12)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let c = FOREST; c <= COLS - FOREST; c++) { ctx.moveTo(c * T, FOREST * TD); ctx.lineTo(c * T, (ROWS - FOREST) * TD); }
    for (let r = FOREST; r <= ROWS - FOREST; r++) { ctx.moveTo(FOREST * T, r * TD); ctx.lineTo((COLS - FOREST) * T, r * TD); }
    ctx.stroke();
  }
  // The road from the gate north, Rome's supply road.
  ctx.strokeStyle = 'rgba(160,130,90,0.35)'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo((KEEP_C + 1) * T, KEEP_R * TD); ctx.lineTo((KEEP_C + 1) * T, ROWS * TD); ctx.stroke();
}
function drawTree(t: Loose) {
  const x = t.x, y = t.y, s = t.s;
  shadow(x, y + 2, 9 * s, 4 * s);
  R(x - 2 * s, y - 8 * s, 4 * s, 9 * s, '#6b4a2e', INK, 1);
  P([x, y - 40 * s, x - 13 * s, y - 14 * s, x + 13 * s, y - 14 * s], '#2f5a35');
  P([x, y - 48 * s, x - 10 * s, y - 26 * s, x + 10 * s, y - 26 * s], '#36673c');
  P([x, y - 55 * s, x - 7 * s, y - 38 * s, x + 7 * s, y - 38 * s], '#3f7444');
}

// ---- Figures: poses ------------------------------------------------------------------------
/** How a figure stands this frame: its walk phase (radians), whether it walks, and its attack progress (0 = none). */
interface Pose { phase: number; moving: boolean; k: number }
const REST: Pose = { phase: 0, moving: false, k: 0 };
/** Legionaries march in step: one shared cadence. */
function legionPose(moving: boolean, swing: number): Pose {
  return { phase: state.t * tune.march_cadence * Math.PI * 2, moving, k: attackProgress(swing, tune.anim_attack) };
}
/** The enemy walks out of step: each by the ground it has covered. */
function enemyPose(e: Enemy): Pose {
  if (!e) return REST;
  return { phase: (e.walk || 0) * tune.stride * Math.PI * 2, moving: !!e.moving, k: attackProgress(e.swing || 0, tune.anim_attack) };
}
/** Two legs from the hips to the feet, walking or standing. */
function legs(p: Pose, col: string, w: number, hipY: number, spread: number): number {
  const wp = walkPose(p.phase, p.moving);
  L(-spread * 0.6, hipY, -spread + wp.footA, -wp.liftA, col, w);
  L(spread * 0.6, hipY, spread + wp.footB, -wp.liftB, col, w);
  return wp.bob;
}
/** Draws a figure with a white flash when it was just hit. */
function flashing(hit: boolean, draw: () => void): void {
  if (hit) { ctx.save(); ctx.filter = 'brightness(2.4) saturate(0.3)'; draw(); ctx.restore(); }
  else draw();
}

// ---- Figures: the legion -------------------------------------------------------------------
function drawLegionary(x: number, y: number, face: number, sol: Loose, sc = 1, p: Pose = REST) {
  ctx.save(); ctx.translate(x, y); ctx.scale(face * sc, sc);
  shadow(0, 0, 7, 2.5);
  const bob = legs(p, '#4a3424', 2.2, -6, 2.5);
  const th = thrust(p.k);
  ctx.translate(0, bob); ctx.rotate(th * 0.14);                                       // lean into the blow
  P([-5, -6, 5, -6, 4, -15, -4, -15], '#b23a2e');                                   // tunic
  R(-4.2, -15, 8.4, 5, '#a9a9a0', INK, 1); L(-4, -12.5, 4, -12.5, '#6f6f68', 0.8);   // lorica bands
  E(0, -18.5, 3.2, 3.2, '#e0b48a', INK, 1);                                          // face
  P([-3.8, -19, -3.4, -22.5, 0, -23.5, 3.4, -22.5, 3.8, -19], '#c99a3a', INK, 1);    // bronze helmet
  P([-4.5, -23, 4.5, -23, 3.5, -25.5, -3.5, -25.5], '#c83a2a', INK, 0.8);            // transverse crest
  ctx.save();                                                                          // pilum: shouldered on the march, thrust in a fight
  ctx.translate(4 + th * 5, -12 + th * 1.5);
  ctx.rotate(p.k > 0 ? 0.25 + th * 1.2 : p.moving ? 0.15 + walkPose(p.phase, true).arm * 0.3 : 0);
  L(0, 4, 0, -16, '#6b4a2e', 1.4); P([0, -20, -1.5, -15.5, 1.5, -15.5], '#cfcfcf', INK, 0.8);
  ctx.restore();
  ctx.save(); ctx.translate(th * 2.5, 0);                                              // scutum, pushed forward with the thrust
  P([-8.5, -5, -3.5, -5, -3, -18, -8, -18], '#b83226', INK, 1.1);
  L(-5.8, -6, -5.8, -17, '#e2b84a', 1); E(-5.8, -11.5, 1.6, 1.6, '#e2b84a', INK, 0.6);
  ctx.restore();
  ctx.restore();
  if (sol) needRing(x, y - 34 * sc, sol, sc);
}
// The need ring: three arcs over a man, food (amber), rest (blue), morale (red).
function needRing(x: number, y: number, sol: Loose, sc = 1) {
  const rr = 5 * sc;
  const parts = [['food', '#e6a93a'], ['rest', '#5aa9e6'], ['morale', '#e0523e']];
  parts.forEach(([k, col], i) => {
    const a0 = -Math.PI / 2 + i * (Math.PI * 2 / 3) + 0.12, span = Math.PI * 2 / 3 - 0.24;
    ctx.beginPath(); ctx.arc(x, y, rr, a0, a0 + span); ctx.strokeStyle = 'rgba(40,30,20,0.55)'; ctx.lineWidth = 3.2 * sc; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, rr, a0, a0 + span * clamp(sol[k], 0, 100) / 100); ctx.strokeStyle = col; ctx.lineWidth = 2.2 * sc; ctx.stroke();
  });
}
/** An auxiliary archer on a tower; draw is how far the bowstring is pulled (0-1). */
function drawArcher(x: number, y: number, sc = 1, draw = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  P([-4, 0, 4, 0, 3.5, -9, -3.5, -9], '#8a3a2e');
  E(0, -12, 3, 3, '#e0b48a', INK, 1);
  P([-3.5, -12.5, -3, -15.5, 0, -16.5, 3, -15.5, 3.5, -12.5], '#c99a3a', INK, 1);
  ctx.beginPath(); ctx.arc(6, -7, 7, -1.3, 1.3); ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 1.6; ctx.stroke();
  const sx = 8 - draw * 6;                                                              // the string, pulled back to the cheek
  L(7.9, -13.6, sx, -7, '#e8e0c8', 0.8); L(sx, -7, 7.9, -0.4, '#e8e0c8', 0.8);
  if (draw > 0.15) L(sx, -7, sx + 11, -7, '#3a2a1e', 1.1);                              // the nocked arrow
  ctx.restore();
}

// ---- Figures: the enemy --------------------------------------------------------------------
const WOAD = '#6f86a6', WOAD_D = '#4e6383';
function drawRaider(x: number, y: number, face: number, e: Loose, sc = 1) {
  const p = enemyPose(e);
  ctx.save(); ctx.translate(x, y); ctx.scale(face * sc, sc);
  shadow(0, 0, 6, 2.2);
  const bob = legs(p, '#5a3d27', 2.2, -6, 2.5);
  ctx.translate(0, bob);
  P([-4, -6, 4, -6, 3, -14, -3, -14], WOAD);                                  // bare woad torso
  L(-2, -12, 1, -8, WOAD_D, 1); L(1, -13, -1, -9, WOAD_D, 1);                // woad swirls
  R(-4.5, -7.5, 9, 2.5, '#7a5a3a', INK, 0.8);                                // belt
  E(0, -17, 3, 3, WOAD, INK, 1);
  P([-4, -17, -5, -22, -2, -20, 0, -24, 2, -20, 5, -22, 4, -17], '#c9822e', INK, 0.9); // wild hair
  ctx.save(); ctx.translate(5, -11);                                         // torch: swung overhead and down
  ctx.rotate(chopAngle(p.k, -0.25 + walkPose(p.phase, p.moving).arm, -1.9, 0.9));
  L(0, 4, 0, -10, '#6b4a2e', 1.6);
  const fl = e ? Math.sin((e.anim || 0) * 20) * 1.2 : 0;
  P([0, -18 - fl, -3, -11, 0, -9, 3, -11], '#ffb33a', '#c2501e', 0.8);
  ctx.restore();
  ctx.restore();
}
function drawLadderRaider(x: number, y: number, face: number, e: Loose, sc = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(face * sc, sc);
  const cl = e && e.climbT > 0;
  // The ladder, carried on the back, or raised against the wall while climbing.
  ctx.save(); ctx.translate(-2, -10); ctx.rotate(cl ? 0 : -0.9);
  L(-3, 10, -3, -18, '#8a6540', 1.6); L(3, 10, 3, -18, '#8a6540', 1.6);
  for (let i = -14; i <= 8; i += 5) L(-3, i, 3, i, '#8a6540', 1.2);
  ctx.restore();
  ctx.restore();
  drawRaider(x, y - (cl ? e.climbT / tune.climb_time * 10 : 0), face, e, sc);
}
function drawAxeman(x: number, y: number, face: number, e: Loose, sc = 1) {
  const p = enemyPose(e);
  ctx.save(); ctx.translate(x, y); ctx.scale(face * sc, sc);
  shadow(0, 0, 9, 3);
  const bob = legs(p, '#4a3424', 3, -7, 3.2);
  ctx.translate(0, bob);
  ctx.rotate(p.k > 0.45 ? thrust((p.k - 0.45) / 0.55) * 0.18 : p.k > 0 ? -0.08 : 0); // rears back, then throws his weight in
  P([-7, -7, 7, -7, 6, -19, -6, -19], '#7d7f7a');                            // mail shirt, broad
  for (let i = -16; i <= -9; i += 3) L(-6, i, 6, i, '#5f615c', 0.7);
  E(0, -22.5, 3.6, 3.6, WOAD, INK, 1);
  P([-4.2, -22, 0, -29, 4.2, -22], '#8c8f94', INK, 1);                       // conical helmet
  L(0, -24, 0, -20, INK, 1.2);                                                // nasal guard
  ctx.save(); ctx.translate(6, -14); ctx.rotate(chopAngle(p.k, -0.3, -2.0, 1.2)); // the great axe: wind-up, then the chop
  L(0, 6, 0, -14, '#6b4a2e', 2);
  P([0, -14, 6, -17, 7, -10, 0, -10], '#b9bcbf', INK, 1);
  ctx.restore();
  ctx.beginPath(); ctx.arc(-7, -13, 6, 0, Math.PI * 2); ctx.fillStyle = '#8a5a34'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke(); // round shield
  L(-13, -13, -1, -13, '#5a3a22', 1); L(-7, -19, -7, -7, '#5a3a22', 1); E(-7, -13, 1.6, 1.6, '#b9bcbf', INK, 0.6);
  ctx.restore();
}
function drawSlinger(x: number, y: number, face: number, e: Loose, sc = 1) {
  const p = enemyPose(e);
  ctx.save(); ctx.translate(x, y); ctx.scale(face * sc, sc);
  shadow(0, 0, 6, 2);
  const bob = p.moving ? legs(p, '#5a3d27', 2.2, -5, 2.5) : (L(-3, 0, -1, -5, '#5a3d27', 2.2), L(3, 0, 1.5, -5, '#5a3d27', 2.2), 0); // crouched when slinging
  ctx.translate(0, bob);
  P([-4, -5, 4, -5, 2, -12, -3, -12], '#5e7d5a');                            // hooded cloak, green-grey
  P([-3.5, -12, 0, -18, 3.5, -12], '#4f6b4c', INK, 1);                        // hood
  E(0.5, -12.5, 1.8, 1.8, WOAD, INK, 0.8);
  if (p.k > 0) {                                                              // the release: arm flung forward, stone gone
    const r = thrust(p.k);
    L(2.5, -11, 6 + r * 4, -16 + r * 4, '#7a5a3a', 1);
    L(6 + r * 4, -16 + r * 4, 10 + r * 5, -12, '#7a5a3a', 1);
  } else {                                                                    // the whirl overhead
    const a = e ? (e.anim || 0) * 12 : 0.8;
    const sx = 3 + Math.cos(a) * 7, sy = -18 + Math.sin(a) * 3;
    L(2.5, -11, 3, -18, '#7a5a3a', 1);
    ctx.beginPath(); ctx.moveTo(3, -18); ctx.lineTo(sx, sy); ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 1; ctx.stroke();
    P([sx - 1.6, sy, sx, sy - 1.6, sx + 1.6, sy, sx, sy + 1.6], '#9a948a', INK, 0.6);
  }
  ctx.restore();
}
/** A wooden wheel whose spokes turn as it rolls. */
function wheel(x: number, y: number, r: number, turn: number) {
  E(x, y, r, r, '#5e4630', INK, 1.1);
  for (let i = 0; i < 2; i++) { const a = turn + i * Math.PI / 2; L(x - Math.cos(a) * (r - 1), y - Math.sin(a) * (r - 1), x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1), '#3b2a1e', 0.8); }
}
function drawRam(x: number, y: number, face: number, e: Loose, sc = 1) {
  const p = enemyPose(e), turn = e ? (e.walk || 0) * 4 : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(face * sc, sc);
  shadow(0, 1, 18, 4);
  const swing = thrust(p.k) * 7 - (p.k > 0 && p.k < 0.3 ? 2 : 0);           // drawn back, then driven home
  R(-6 + swing, -11, 26, 5, '#7a5634', INK, 1.1);                             // the log
  P([20 + swing, -12, 25 + swing, -8.5, 20 + swing, -5], '#7d8288', INK, 1);  // iron head
  P([-16, -4, 12, -4, 8, -22, -12, -22], '#8b6a45');                          // the hide-covered shed
  for (let i = -12; i < 10; i += 5) L(i, -5, i + 2, -21, '#6e5235', 0.8);
  P([-12, -22, 8, -22, 4, -25, -9, -25], '#a07a50', INK, 1);
  for (const wx of [-11, 7]) wheel(wx, -2, 4, turn);
  E(-16, -9, 2.2, 2.2, WOAD, INK, 0.8); E(13, -9, 2.2, 2.2, WOAD, INK, 0.8); // crew peeking out
  ctx.restore();
}
function drawSiege(x: number, y: number, face: number, e: Loose, sc = 1) {
  const turn = e ? (e.walk || 0) * 4 : 0, sway = e && e.moving ? Math.sin((e.walk || 0) * 9) * 0.02 : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(face * sc, sc);
  shadow(0, 1, 16, 4);
  ctx.save(); ctx.rotate(sway);                                                 // it lurches as it rolls
  P([-12, 0, 12, 0, 10, -56, -10, -56], '#8a6845');
  for (let i = -48; i < 0; i += 8) L(-11.5, i, 11.5, i, '#6e5235', 1);        // planking
  L(-6, -2, -6, -54, '#5e4630', 1.2); L(6, -2, 6, -54, '#5e4630', 1.2);
  P([-12, -56, 12, -56, 12, -62, -12, -62], '#9c7a52', INK, 1.2);              // fighting top
  for (let i = -11; i <= 9; i += 5) R(i, -66, 3, 4, '#9c7a52', INK, 0.8);
  const open = e && e.deployT !== undefined;                                    // drawbridge, lowered over a few frames
  const k = open ? clamp(1 - e.deployT / tune.siege_deploy, 0, 1) : 0;
  ctx.save(); ctx.translate(10, -50); ctx.rotate(-Math.PI / 2 * (1 - Math.min(1, k * 3)) + 0.05);
  P([0, 0, 13, 0, 13, 3, 0, 3], '#7a5634', INK, 1);
  ctx.restore();
  ctx.restore();
  for (const wx of [-8, 8]) wheel(wx, -1, 4, turn);
  ctx.restore();
}
const DRAW_ENEMY: Record<string, (x: number, y: number, face: number, e: Enemy, sc?: number) => void> = { raider: drawRaider, ladder: drawLadderRaider, axeman: drawAxeman, slinger: drawSlinger, ram: drawRam, siege: drawSiege };

/** A fallen figure: it topples back from where it faced, lies a while, then fades. Engines sink and darken. */
function drawCorpse(c: Corpse) {
  const fp = fallPose(c.t, tune.fall_time, tune.corpse_time);
  ctx.save(); ctx.globalAlpha = fp.alpha; ctx.translate(c.x * T, c.y * TD);
  if (c.kind === 'ram' || c.kind === 'siege') {
    ctx.filter = `brightness(${1 - fp.tilt * 0.55})`; ctx.translate(0, fp.tilt * 5);
    ctx.rotate(c.face * fp.tilt * (c.kind === 'siege' ? 0.5 : 0.12));
    DRAW_ENEMY[c.kind](0, 0, c.face, null);
  } else {
    ctx.rotate(-c.face * fp.tilt * Math.PI / 2);
    if (c.kind === 'legionary') drawLegionary(0, 0, c.face, null);
    else DRAW_ENEMY[c.kind](0, 0, c.face, null);
  }
  ctx.restore();
}

// ---- Structures ----------------------------------------------------------------------------
function box(x: number, y: number, w: number, d: number, h: number, top: Loose, front: Loose) { R(x, y + d - h, w, h, front); R(x, y - h, w, d, top); }
function drawStructure(s: Loose) {
  const x = s.c * T, y = s.r * TD, w = s.w * T, d = s.h * TD;
  const hurt = s.hitT > 0;
  ctx.save();
  if (hurt) { ctx.translate(Math.sin(state.t * 90) * 1.2, 0); }
  shadow(x + w / 2, y + d - 2, w * 0.48, d * 0.4);
  switch (s.kind) {
    case 'keep': drawKeep(x, y, w, d); break;
    case 'barracks': {
      box(x + 3, y + 6, w - 6, d - 8, 13, '#c19a6b', '#a3774c');
      for (let i = x + 7; i < x + w - 4; i += 6) L(i, y + d - 15, i, y + d - 3, '#7d5a38', 0.8);
      R(x + w / 2 - 3, y + d - 11, 6, 9, '#4a3424', INK, 1);                 // door
      P([x, y - 1, x + w, y - 1, x + w - 2, y - 13, x + 2, y - 13], '#a5453a'); // back slope
      P([x, y - 1, x + w, y - 1, x + w + 1, y + 9, x - 1, y + 9], '#c25a44');   // front slope, red tiles
      for (let i = x + 2; i < x + w; i += 5) L(i, y, i, y + 8, '#9a3c2e', 0.8);
      L(x, y - 1, x + w, y - 1, INK, 1.6);
      break;
    }
    case 'mess': {
      box(x + 3, y + 6, w - 6, d - 8, 13, '#c9a678', '#9b7449');
      R(x + 8, y + d - 10, 7, 8, '#4a3424', INK, 1);
      R(x + 20, y + d - 9, 12, 3, '#7a5634', INK, 0.8);                      // a bench
      P([x, y + 9, x + w, y + 9, x + w - 3, y - 12, x + 3, y - 12], '#d4b25a'); // thatch
      for (let i = x + 4; i < x + w - 2; i += 4) L(i, y + 8, i + 1, y - 10, '#b8963e', 0.8);
      R(x + w - 12, y - 22, 6, 12, '#8a8075', INK, 1);                        // chimney
      const t = state ? state.t : 0;
      for (let i = 0; i < 3; i++) { const k = ((t * 0.6 + i / 3) % 1); E(x + w - 9 + k * 6, y - 26 - k * 18, 3 + k * 4, 2 + k * 3, `rgba(220,215,205,${0.6 * (1 - k)})`, null); }
      break;
    }
    case 'well': {
      E(x + w / 2, y + d / 2 + 2, 12, 7, '#8f8a80');
      E(x + w / 2, y + d / 2 + 1, 8, 4.5, '#2f4a66', INK, 1);
      L(x + w / 2 - 11, y + d / 2 + 2, x + w / 2 - 11, y - 10, '#6b4a2e', 2);
      L(x + w / 2 + 11, y + d / 2 + 2, x + w / 2 + 11, y - 10, '#6b4a2e', 2);
      P([x + w / 2 - 15, y - 8, x + w / 2 + 15, y - 8, x + w / 2, y - 18], '#a5453a');
      L(x + w / 2, y - 8, x + w / 2, y + 2, INK, 0.8);
      R(x + w / 2 - 3, y + 2, 6, 5, '#8a6540', INK, 0.8);                    // bucket
      break;
    }
    case 'granary': {
      for (const px of [x + 6, x + w / 2 - 2, x + w - 10]) R(px, y + d - 8, 4, 7, '#9a958a', INK, 0.8); // stone pillars
      box(x + 3, y + 4, w - 6, d - 10, 14, '#d8cfbd', '#bfb39a');             // raised stone horreum
      for (const bx of [x + 4, x + w - 9]) R(bx, y + d - 20, 5, 13, '#a99d84', INK, 0.9); // buttresses
      P([x + 1, y + 6, x + w - 1, y + 6, x + w - 4, y - 14, x + 4, y - 14], '#b5553f');
      L(x + 2, y - 4, x + w - 2, y - 4, '#8e3e2e', 0.8);
      E(x + w / 2, y + d - 14, 3, 2, '#e6c35a', INK, 0.6);                     // a sheaf mark
      break;
    }
    case 'armory': {
      box(x + 3, y + 4, w - 6, d - 6, 17, '#9b9a93', '#7f7e77');
      for (let i = y + d - 16; i < y + d; i += 5) L(x + 3, i, x + w - 3, i, '#6a6963', 0.7);
      R(x + 6, y + d - 11, 7, 9, '#3a2e24', INK, 1);
      const cx = x + w - 13, cy = y + d - 9;                                  // crossed spears and a shield
      L(cx - 6, cy + 5, cx + 6, cy - 7, '#6b4a2e', 1.4); L(cx + 6, cy + 5, cx - 6, cy - 7, '#6b4a2e', 1.4);
      P([cx - 3.5, cy - 4, cx + 3.5, cy - 4, cx + 3, cy + 4, cx - 3, cy + 4], '#b83226', INK, 0.8);
      P([x + 1, y + 6, x + w - 1, y + 6, x + w - 3, y - 15, x + 3, y - 15], '#6f6e68');
      break;
    }
    case 'wall': drawPalisade(x, y, w, d, s); break;
    case 'gate': {
      drawPalisade(x, y, w, d, s, true);
      for (const px of [x + 1, x + w - 9]) { box(px, y + 4, 8, d - 6, 30, '#9a7448', '#7f5c38'); }
      R(x + 9, y + d - 20, w - 18, 18, '#5b3f26', INK, 1.1);
      L(x + w / 2, y + d - 20, x + w / 2, y + d - 2, INK, 1);
      R(x - 1, y - 14, w + 2, 6, '#8a6540', INK, 1.1);                        // lintel
      P([x + w / 2 - 4, y - 24, x + w / 2 + 4, y - 24, x + w / 2 + 4, y - 15, x + w / 2 - 4, y - 15], '#b23a2e', INK, 0.8); // pennant
      break;
    }
    case 'tower': {
      drawPalisade(x, y, w, d, s);
      for (const px of [x + 5, x + w - 9]) L(px + 2, y + d - 2, px + 2, y - 30, '#6b4a2e', 3);
      L(x + 7, y + d - 6, x + w - 7, y - 20, '#7a5634', 1.2); L(x + w - 7, y + d - 6, x + 7, y - 20, '#7a5634', 1.2);
      box(x + 2, y - 26, w - 4, d - 6, 8, '#b08458', '#8a6540');              // platform
      for (let i = x + 3; i < x + w - 3; i += 6) R(i, y - 40, 3, 6, '#8a6540', INK, 0.8);
      if (s.crew && (s.crewIn || state.phase !== 'attack')) drawArcher(x + w / 2, y - 26, 1, state.phase === 'attack' ? clamp(1 - (s.cd || 0) / 0.6, 0, 1) : 0);
      if (state && state.phase !== 'build' && !s.crew) text('unmanned', x + w / 2, y - 46, 11, '#ffd0a0');
      break;
    }
  }
  // Damage: cracks, then fire.
  const f = s.hp / s.maxhp;
  if (f < 0.65) { L(x + 8, y - 2, x + 14, y + 8, '#2a1e14', 1); L(x + 14, y + 8, x + 11, y + 14, '#2a1e14', 1); }
  if (f < 0.4) {
    const t = state ? state.t : 0;
    for (let i = 0; i < 2; i++) { const fx = x + 10 + i * 16, fl = Math.sin(t * 14 + i * 2) * 3; P([fx, y - 18 - fl, fx - 5, y - 2, fx + 5, y - 2], '#ff9a2e', '#c2401e', 0.8); }
  }
  if (f < 0.999 && state && state.phase !== 'build') { R(x + 4, y - 34, w - 8, 3, '#3a2a1e', null); R(x + 4, y - 34, (w - 8) * f, 3, f > 0.5 ? '#8ccf5a' : '#e6823a', null); }
  ctx.restore();
}
function drawPalisade(x: number, y: number, w: number, d: number, s: Loose, gateGap?: boolean) {
  // Earth bank and a row of sharpened timber stakes, a walkway behind.
  P([x, y + d, x + w, y + d, x + w - 2, y + d - 5, x + 2, y + d - 5], '#8a7350', INK, 1);
  R(x + 1, y + 2, w - 2, d - 8, '#a88a5e', null);
  const c = s.c, r = s.r, g = state && state.grid;
  const isW = (cc: number, rr: number): boolean => g && inMap(cc, rr) && g[idx(cc, rr)] && BARRIER[g[idx(cc, rr)].kind] && g[idx(cc, rr)].kind !== 'keep';
  const vert = (isW(c, r - 1) || isW(c, r + 1)) && !(isW(c - 1, r) || isW(c + 1, r));
  if (vert) {
    for (let i = 0; i < 4; i++) { const py = y + 4 + i * (d / 4), px = x + w / 2 - 5; P([px, py + 4, px + 10, py + 4, px + 10, py - 18, px + 5, py - 24, px, py - 18], i % 2 ? '#9c7448' : '#a97f50', INK, 1); }
  } else {
    for (let px = x + 1; px < x + w - 1; px += 6.5) {
      if (gateGap && px > x + 8 && px < x + w - 12) continue;
      P([px, y + d - 4, px + 6, y + d - 4, px + 6, y - 10, px + 3, y - 16, px, y - 10], (px | 0) % 13 < 6 ? '#a97f50' : '#9c7448', INK, 1);
    }
    L(x + 1, y + 2, x + w - 1, y + 2, '#6b4a2e', 1.6);                       // cross rail
  }
}
function drawKeep(x: number, y: number, w: number, d: number) {
  box(x + 4, y + 6, w - 8, d - 8, 48, '#cdbb98', '#b5a27e');                  // sandstone keep
  for (let i = y + d - 46; i < y + d - 2; i += 7) L(x + 4, i, x + w - 4, i, '#9e8c6a', 0.8);
  for (let i = x + 8; i < x + w - 6; i += 10) L(i, y + d - 44, i, y + d - 2, 'rgba(120,100,70,0.35)', 0.8);
  R(x + w / 2 - 7, y + d - 20, 14, 18, '#4a3424', INK, 1.2);                  // door, arched
  ctx.beginPath(); ctx.arc(x + w / 2, y + d - 20, 7, Math.PI, 0); ctx.fillStyle = '#4a3424'; ctx.fill(); ctx.strokeStyle = INK; ctx.stroke();
  for (let i = x + 5; i < x + w - 6; i += 9) R(i, y - 48, 6, 6, '#cdbb98', INK, 1); // crenellations
  R(x + 14, y + d - 36, 5, 8, '#2e2218', INK, 0.8); R(x + w - 19, y + d - 36, 5, 8, '#2e2218', INK, 0.8);
  // The aquila: the eagle standard dips as the garrison's morale falls.
  const m = state && state.roster.length ? avgNeed('morale') / 100 : 1;
  const tilt = (1 - m) * 1.1;
  ctx.save(); ctx.translate(x + w / 2, y - 40); ctx.rotate(tilt);
  L(0, 0, 0, -46, '#6b4a2e', 2.2);
  R(-8, -34, 16, 11, '#b23a2e', INK, 1); L(-5, -30, 5, -30, '#f0d27a', 1); L(-5, -27, 5, -27, '#f0d27a', 1);
  P([0, -58, -9, -52, -4, -50, 0, -46, 4, -50, 9, -52], '#e2b84a', INK, 1);   // eagle, wings spread
  P([-2, -46, 2, -46, 0, -42], '#e2b84a', INK, 0.8);
  ctx.restore();
}

// ---- Overlays: reach, ghost, scouts -------------------------------------------------------
function rangeSquare(c: number, r: number, n: number, col: string, w = 1, h = 1) {
  const x0 = Math.max(FOREST, c - n), y0 = Math.max(FOREST, r - n), x1 = Math.min(COLS - FOREST, c + w + n), y1 = Math.min(ROWS - FOREST, r + h + n);
  ctx.fillStyle = col + '26'; ctx.fillRect(x0 * T, y0 * TD, (x1 - x0) * T, (y1 - y0) * TD);
  ctx.setLineDash([6, 4]); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.strokeRect(x0 * T, y0 * TD, (x1 - x0) * T, (y1 - y0) * TD); ctx.setLineDash([]);
}
function outlineCell(s: Loose, col: string) { ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.strokeRect(s.c * T + 1, s.r * TD + 1, s.w * T - 2, s.h * TD - 2); }
function drawReach(kind: string, c: number, r: number) {
  const p = { c, r };
  if (RANGE_OF[kind]) {
    const [k, col] = RANGE_OF[kind]; rangeSquare(c, r, tune[k], col);
    const serves = ({ well: 'barracks', mess: 'barracks', armory: 'tower', granary: 'tower' } as Record<string, string>)[kind];
    for (const s of inReach(p, serves, tune[k])) outlineCell(s, '#7fe07a');
  } else if (kind === 'barracks') {
    for (const s of inReach(p, 'well', tune.well_range)) outlineCell(s, '#5aa9e6');
    for (const s of inReach(p, 'mess', tune.mess_range)) outlineCell(s, '#e6b35a');
  } else if (kind === 'tower') {
    ctx.beginPath(); ctx.ellipse((c + 0.5) * T, (r + 0.5) * TD, tune.tower_range * T, tune.tower_range * TD, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,240,200,0.12)'; ctx.fill(); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#fff2c8'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
    for (const s of inReach(p, 'armory', tune.armory_range)) outlineCell(s, '#d9764a');
  }
}
function drawScouts() { // where this round's enemies come from
  const t = state.t, edges = edgesFor(state.round);
  ctx.fillStyle = '#e0523e';
  for (const e of edges) {
    const pulse = 0.6 + Math.sin(t * 4) * 0.4;
    ctx.globalAlpha = pulse;
    for (let i = 0; i < 3; i++) {
      let x, y, a;
      if (e === 'North') { x = (8 + i * 6) * T; y = 1.4 * TD; a = Math.PI / 2; }
      else if (e === 'South') { x = (8 + i * 6) * T; y = (ROWS - 1.4) * TD; a = -Math.PI / 2; }
      else if (e === 'East') { x = (COLS - 1.4) * T; y = (6 + i * 4) * TD; a = Math.PI; }
      else { x = 1.4 * T; y = (6 + i * 4) * TD; a = 0; }
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      P([14, 0, -4, -10, 0, 0, -4, 10], '#e0523e', '#5a1a10', 1.4);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}

// ---- The world, drawn ----------------------------------------------------------------------
function drawWorld() {
  const st = state;
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
  drawGround();
  if (st.phase === 'build') drawScouts();
  // Hover: reach of the tool, or of the building under the pointer.
  const hc = st.hover;
  if (st.phase === 'build' && hc && inMap(hc.c, hc.r)) {
    if (st.tool && st.tool !== 'sell') drawReach(st.tool, hc.c, hc.r);
    else { const s = st.grid[idx(hc.c, hc.r)]; if (s && s.kind !== 'keep') drawReach(s.kind, s.c, s.r); }
  }
  // Everything standing, back to front.
  const items = [];
  for (const s of st.structures) items.push({ y: (s.r + s.h) * TD - 1, f: () => drawStructure(s) });
  for (const t of st.trees) items.push({ y: t.y, f: () => drawTree(t) });
  if (st.phase === 'build' || st.phase === 'report') {
    for (const sol of st.roster) items.push({ y: sol.y * TD + 0.5, f: () => drawLegionary(sol.x * T, sol.y * TD, 1, sol) });
  } else {
    for (const u of st.units) items.push({ y: u.y * TD + 0.5, f: () => { flashing(u.hitT > 0, () => drawLegionary(u.x * T, u.y * TD, u.face, u.sol, 1, legionPose(u.moving, u.swing))); if (u.hp < tune.hp_legionary) { R(u.x * T - 7, u.y * TD - 44, 14, 2.5, '#3a2a1e', null); R(u.x * T - 7, u.y * TD - 44, 14 * u.hp / tune.hp_legionary, 2.5, '#8ccf5a', null); } } });
    for (const e of st.enemies) items.push({ y: e.y * TD + 0.6, f: () => { flashing((e.hitT || 0) > 0, () => DRAW_ENEMY[e.kind](e.x * T, e.y * TD, e.face, e)); if (e.hp < e.maxhp) { const top = e.kind === 'siege' ? 74 : e.kind === 'ram' ? 34 : 32; R(e.x * T - 8, e.y * TD - top, 16, 2.5, '#3a2a1e', null); R(e.x * T - 8, e.y * TD - top, 16 * e.hp / e.maxhp, 2.5, '#e0523e', null); } } });
  }
  for (const m of st.marchers) items.push({ y: m.y * TD + 0.5, f: () => drawLegionary(m.x * T, m.y * TD, m.tower.c + 0.5 < m.x ? -1 : 1, m.sol, 1, legionPose(true, 0)) });
  for (const c of st.corpses) items.push({ y: c.y * TD + 0.4, f: () => drawCorpse(c) });
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.f();
  // Missiles.
  for (const sh of st.shots) {
    const k = Math.min(1, sh.t / sh.dur), g = sh.tgt;
    const tx = g.x !== undefined ? g.x : g.c + 0.5, ty = g.y !== undefined ? g.y : g.r + 0.5;
    const x0 = sh.x0 * T, y0 = sh.y0 * TD - sh.h0, x1 = tx * T, y1 = ty * TD - 12;
    const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 18;
    if (sh.kind === 'arrow') { const a = Math.atan2(y1 - y0, x1 - x0); L(x - Math.cos(a) * 7, y - Math.sin(a) * 7, x, y, '#3a2a1e', 1.4); }
    else P([x - 1.8, y, x, y - 1.8, x + 1.8, y, x, y + 1.8], '#9a948a', INK, 0.6);
  }
  for (const p of st.fx) { R(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s, p.col, null); }
  // The ghost.
  if (st.phase === 'build' && st.tool && st.tool !== 'sell' && hc && inMap(hc.c, hc.r) && mouse.y > TOPH && mouse.y < BAR_Y) {
    const ok = !canPlace(st.tool, hc.c, hc.r);
    ctx.globalAlpha = 0.6;
    drawStructure({ kind: st.tool, c: hc.c, r: hc.r, w: 1, h: 1, hp: 1, maxhp: 1, hitT: 0 });
    ctx.globalAlpha = 1;
    ctx.fillStyle = ok ? 'rgba(120,230,110,0.3)' : 'rgba(230,90,70,0.35)';
    ctx.fillRect(hc.c * T, hc.r * TD, T, TD);
  }
  if (st.phase === 'build' && st.tool === 'sell' && hc && inMap(hc.c, hc.r)) {
    const s = st.grid[idx(hc.c, hc.r)]; if (s && s.kind !== 'keep') { ctx.fillStyle = 'rgba(230,90,70,0.35)'; ctx.fillRect(s.c * T, s.r * TD, T, TD); }
  }
  for (const f of st.floaters) {
    const a = clamp(f.t, 0, 1);
    ctx.globalAlpha = a;
    ctx.font = `bold 13px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(30,20,10,0.8)';
    const y = f.r * TD - 30 - (1.6 - f.t) * 16;
    ctx.strokeText(f.s, f.c * T, y); text(f.s, f.c * T, y, 13, f.col, 'center', true);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// ---- HUD -----------------------------------------------------------------------------------
function panel(x: number, y: number, w: number, h: number, a = 0.86) {
  ctx.fillStyle = `rgba(42,32,22,${a})`; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#c99a3a'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}
function iconFood(x: number, y: number) { P([x - 7, y + 3, x + 7, y + 3, x + 6, y - 2, x + 2, y - 5, x - 2, y - 5, x - 6, y - 2], '#d99a46', INK, 1); L(x - 3, y - 3, x - 1, y + 1, '#a86a28', 1); L(x + 1, y - 3, x + 3, y + 1, '#a86a28', 1); }
function iconRest(x: number, y: number) { ctx.beginPath(); ctx.arc(x, y, 6, 0.6, Math.PI * 2 - 0.6); ctx.arc(x + 3, y - 1, 5, Math.PI * 2 - 0.9, 0.9, true); ctx.closePath(); ctx.fillStyle = '#9cc8ee'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke(); }
function iconMorale(x: number, y: number) { L(x - 4, y + 7, x - 4, y - 7, '#6b4a2e', 1.6); P([x - 4, y - 7, x + 6, y - 7, x + 4, y - 3, x + 6, y + 1, x - 4, y + 1], '#e0523e', INK, 1); }
function iconCoin(x: number, y: number) { E(x, y, 7, 7, '#e2b84a', INK, 1.2); E(x, y, 4, 4, null, '#a8822a', 1); }
function iconFavor(x: number, y: number) { P([x, y - 8, x - 8, y - 2, x - 3, y, x, y + 4, x + 3, y, x + 8, y - 2], '#e2b84a', INK, 1); }
function iconMen(x: number, y: number) { P([x - 6, y + 7, x - 2, y + 7, x - 2, y - 6, x - 6, y - 6], '#b83226', INK, 1); E(x + 2, y - 5, 2.6, 2.6, '#e0b48a', INK, 0.8); P([x - 1, y + 7, x + 5, y + 7, x + 4, y - 2, x, y - 2], '#b23a2e', INK, 0.8); }
function bar(x: number, y: number, w: number, v: number, col: string) { R(x, y, w, 7, '#1e160e', null); R(x, y, w * clamp(v, 0, 100) / 100, 7, col, null); ctx.strokeStyle = '#6b5536'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, 6); }

function drawHUD() {
  const st = state;
  panel(0, 0, W, TOPH, 0.92);
  text(`Round ${st.round} / ${tune.rounds}`, 16, 17, 18, '#f3e3c0', 'left', true);
  text(st.phase === 'build' ? 'Build: plan your fort' : st.phase === 'attack' ? (st.speed > 1 ? 'Attack!  (fast)' : 'Attack!') : 'Report', 16, 37, 13, st.phase === 'attack' ? '#ffb08a' : '#d9c7a0', 'left');
  iconCoin(196, 25); text(`${st.money}`, 210, 25, 18, st.money < 0 ? '#ff8a6a' : '#f3e3c0', 'left', true);
  text('denarii', 262, 26, 13, '#bba67e', 'left');
  iconFavor(340, 25); text('Favor', 354, 16, 13, '#d9c7a0', 'left');
  bar(354, 27, 100, st.favor, st.favor < tune.budget_cut_below ? '#e0523e' : '#e2b84a');
  text(`${Math.round(st.favor)}`, 462, 31, 13, '#f3e3c0', 'left');
  iconMen(504, 25); text(`${st.roster.length} men`, 516, 18, 15, '#f3e3c0', 'left', true);
  text(`beds ${bedsTotal()}`, 516, 36, 13, '#bba67e', 'left');
  const nx = 600;
  iconFood(nx + 8, 25); bar(nx + 20, 21, 70, avgNeed('food'), '#e6a93a');
  iconRest(nx + 108, 25); bar(nx + 120, 21, 70, avgNeed('rest'), '#5aa9e6');
  iconMorale(nx + 208, 25); bar(nx + 220, 21, 70, avgNeed('morale'), '#e0523e');
  text('food', nx + 55, 38, 11, '#bba67e'); text('rest', nx + 155, 38, 11, '#bba67e'); text('morale', nx + 255, 38, 11, '#bba67e');
  // The horn.
  const hb = HORN_BTN, hov = inBox(hb, mouse.x, mouse.y);
  if (st.phase === 'build') {
    R(hb.x, hb.y, hb.w, hb.h, hov ? '#c2453a' : '#a8382e', '#f0d27a', 1.5);
    text('Sound the horn  [Space]', hb.x + hb.w / 2, hb.y + hb.h / 2 + 1, 15, '#fff4dc', 'center', true);
  } else if (st.phase === 'attack') {
    R(hb.x, hb.y, hb.w, hb.h, hov ? '#5a4a34' : '#4a3a28', '#c99a3a', 1.5);
    const left = st.queue.length + st.enemies.length;
    text(`${left} enemies  ·  [F] ${st.speed > 1 ? 'normal' : 'fast'}`, hb.x + hb.w / 2, hb.y + hb.h / 2 + 1, 14, '#f3e3c0');
  }

  // The build bar.
  if (st.phase === 'build') {
    panel(0, BAR_Y, W, H - BAR_Y, 0.92);
    for (const b of toolButtons()) {
      const sel = st.tool === b.k, hov = inBox(b, mouse.x, mouse.y);
      const cost = b.k === 'sell' ? 0 : tune[KINDS[b.k].cost!], afford = b.k === 'sell' || st.money >= cost;
      R(b.x, b.y, b.w, b.h, sel ? '#6b4f2e' : hov ? '#4f3c26' : '#3a2c1e', sel ? '#f0d27a' : '#8a6a3a', sel ? 2.5 : 1.2);
      ctx.save(); ctx.beginPath(); ctx.rect(b.x + 1, b.y + 1, b.w - 2, b.h - 2); ctx.clip();
      if (b.k === 'sell') {
        iconCoin(b.x + b.w / 2, b.y + 26); L(b.x + 40, b.y + 14, b.x + b.w - 40, b.y + 38, '#e0523e', 2.5);
      } else {
        ctx.save(); ctx.translate(b.x + b.w / 2 - 20 * 0.8, b.y + 36 - 28 * 0.8); ctx.scale(0.8, 0.8);
        drawStructure({ kind: b.k, c: 0, r: 0, w: 1, h: 1, hp: 1, maxhp: 1, hitT: 0 });
        ctx.restore();
      }
      ctx.restore();
      const i = TOOLS.indexOf(b.k) + 1;
      text(b.k === 'sell' ? 'Sell  [X]' : `${KINDS[b.k].name}`, b.x + b.w / 2, b.y + 46, 13, afford ? '#f3e3c0' : '#9a8a70', 'center', true);
      text(b.k === 'sell' ? `${Math.round(tune.sell_refund * 100)}% back` : `[${i}]  ${cost}`, b.x + b.w / 2, b.y + 60, 12, afford ? '#e2b84a' : '#9a7a5a');
    }
  }

  // Dispatches from the legate (build phase).
  if (st.phase === 'build' && st.dispatch.length) {
    const x = W - 372, y = TOPH + 10, w = 360;
    ctx.font = `13px ${FONT}`;
    let n = 0; for (const d of st.dispatch) n += Math.ceil(ctx.measureText(d).width / (w - 28)) + 0.3;
    const h = 34 + n * 18;
    panel(x, y, w, h);
    text('Dispatch', x + 14, y + 15, 14, '#f0d27a', 'left', true);
    let yy = y + 36;
    for (const d of st.dispatch) yy += wrap(d, x + 14, yy, w - 28, 13, '#f3e3c0', 18) * 18 + 5;
  }
  // The legate's first lessons.
  if (st.phase === 'build' && st.round <= 2) {
    const hs = hints(), x = 12, y = TOPH + 10, w = 316, h = 32 + hs.length * 22;
    panel(x, y, w, h);
    text('Orders from the legate', x + 14, y + 15, 14, '#f0d27a', 'left', true);
    hs.forEach(([s, done], i) => {
      const yy = y + 38 + i * 22;
      R(x + 14, yy - 6, 12, 12, done ? '#6a9a44' : '#2a2018', '#c99a3a', 1);
      if (done) { L(x + 16, yy, x + 19, yy + 3, '#fff', 2); L(x + 19, yy + 3, x + 24, yy - 4, '#fff', 2); }
      text(s, x + 34, yy, 13, done ? '#a7c48a' : '#f3e3c0', 'left');
    });
  }
  // Tooltip: the ghost's layout tags, or the building under the pointer.
  if (st.phase === 'build' && st.hover && mouse.over && mouse.y > TOPH && mouse.y < BAR_Y) {
    const { c, r } = st.hover; let title = '', lines: { s: string; good: boolean }[] = [];
    if (st.tool && st.tool !== 'sell') {
      const why = canPlace(st.tool, c, r);
      title = `${KINDS[st.tool].name}  ·  ${tune[KINDS[st.tool].cost!]} denarii`;
      lines = why ? [{ s: why, good: false }] : placementTags(st.tool, c, r, false);
    } else if (inMap(c, r) && st.grid[idx(c, r)]) {
      const s = st.grid[idx(c, r)]; title = KINDS[s.kind].name;
      if (s.kind === 'barracks') { const bs = barracksStatus(s); lines = [{ s: `${bs.men} / ${tune.beds_per_barracks} men`, good: true }, { s: bs.well ? 'well in reach: rested' : 'no well in reach', good: bs.well }, { s: bs.fed ? 'fed by a mess hall' : 'not fed: no mess hall room', good: bs.fed }]; }
      else if (s.kind === 'keep') lines = [{ s: `${Math.round(s.hp)} / ${s.maxhp}: if it falls, all is lost`, good: true }];
      else { lines = placementTags(s.kind, s.c, s.r, true); if (st.tool === 'sell' || true) lines.push({ s: `right-click to sell: +${Math.round(tune[KINDS[s.kind].cost!] * tune.sell_refund * s.hp / s.maxhp)}`, good: true }); }
    }
    if (title) {
      ctx.font = `13px ${FONT}`;
      const w = Math.max(180, ...lines.map(l => ctx.measureText(l.s).width + 28), ctx.measureText(title).width + 40);
      const h = 28 + lines.length * 18;
      let x = mouse.x + 18, y = mouse.y + 14;
      if (x + w > W - 8) x = mouse.x - w - 12; if (y + h > BAR_Y - 4) y = mouse.y - h - 10;
      panel(x, y, w, h, 0.92);
      text(title, x + 10, y + 14, 14, '#f0d27a', 'left', true);
      lines.forEach((l, i) => { E(x + 15, y + 33 + i * 18, 3, 3, l.good ? '#8ccf5a' : '#e6823a', null); text(l.s, x + 24, y + 33 + i * 18, 13, l.good ? '#e3f0cf' : '#ffcfb0', 'left'); });
    }
  }
  if (st.phase === 'report') drawReport();
  text('P pause  ·  M ' + (muted ? 'unmute' : 'mute'), W - 12, st.phase === 'build' ? BAR_Y - 12 : H - 14, 12, 'rgba(255,245,220,0.75)', 'right');
}
function drawReport() {
  const rp = state.report!, w = 560;
  const h = 184 + rp.lines.length * 22 + Math.max(1, rp.favor.length) * 22;
  const x = W / 2 - w / 2, y = Math.max(TOPH + 20, H / 2 - h / 2 - 10);
  panel(x, y, w, h, 0.95);
  text(`Report to the legate: round ${rp.round}`, W / 2, y + 26, 22, '#f0d27a', 'center', true);
  let yy = y + 62;
  for (const l of rp.lines) { text(l, x + 28, yy, 15, '#f3e3c0', 'left'); yy += 22; }
  yy += 6;
  text('The legate judges:', x + 28, yy, 15, '#e2b84a', 'left', true); yy += 24;
  if (!rp.favor.length) { text('Nothing to remark.', x + 40, yy, 14, '#d9c7a0', 'left'); yy += 22; }
  for (const [v, s] of rp.favor) { text(`${v > 0 ? '+' : ''}${v}`, x + 56, yy, 15, v > 0 ? '#9ee07a' : '#ff9a7a', 'right', true); text(s, x + 68, yy, 14, '#f3e3c0', 'left'); yy += 22; }
  text(`Favor ${Math.round(state.favor)}  ·  next budget ${rp.budget} denarii`, W / 2, yy + 10, 15, '#f0d27a', 'center', true);
  CONT_BTN.y = y + h - 54;
  const hov = inBox(CONT_BTN, mouse.x, mouse.y);
  R(CONT_BTN.x, CONT_BTN.y, CONT_BTN.w, CONT_BTN.h, hov ? '#c2453a' : '#a8382e', '#f0d27a', 1.5);
  text('Next season  [Enter]', W / 2, CONT_BTN.y + 22, 16, '#fff4dc', 'center', true);
}

// ---- Scenes ---------------------------------------------------------------------------------
const ERA_CARDS = [
  { name: 'Roman Frontier', sub: 'The limes, 2nd century', open: true },
  { name: 'Bronze Age Hillfort', sub: 'coming later', open: false },
  { name: 'Viking Ringfort', sub: 'coming later', open: false },
  { name: 'Stone Castle', sub: 'coming later', open: false },
];
const eraBox = (i: number) => ({ x: 160 + i * 250, y: 300, w: 220, h: 170 });
function drawEraCard(i: number, hov: boolean) {
  const e = ERA_CARDS[i], b = eraBox(i);
  R(b.x, b.y, b.w, b.h, e.open ? (hov ? '#5a4128' : '#4a3520') : '#2e2620', e.open ? '#f0d27a' : '#5a4a3a', e.open ? 2.5 : 1.2);
  ctx.save(); ctx.beginPath(); ctx.rect(b.x + 2, b.y + 2, b.w - 4, 104); ctx.clip();
  R(b.x, b.y, b.w, 106, e.open ? '#8fae5c' : '#4a4a40', null);
  ctx.globalAlpha = e.open ? 1 : 0.35;
  const cx = b.x + b.w / 2, gy = b.y + 96;
  if (i === 0) { drawPalisade(cx - 80, gy - 24, 40, 24, { c: -9, r: -9 }); ctx.save(); ctx.translate(cx - 50, gy - 60); drawKeep(0, 0, 80, 58); ctx.restore(); drawPalisade(cx + 40, gy - 24, 40, 24, { c: -9, r: -9 }); drawLegionary(cx + 15, gy + 4, -1, null, 1.2); }
  else if (i === 1) { P([cx - 100, gy + 10, cx - 40, gy - 50, cx + 40, gy - 50, cx + 100, gy + 10], '#6f8a4a'); for (let k = -36; k < 40; k += 8) P([cx + k, gy - 50, cx + k + 6, gy - 50, cx + k + 3, gy - 62], '#8a6a48'); }
  else if (i === 2) { E(cx, gy - 20, 80, 26, '#6f8a4a'); E(cx, gy - 22, 60, 18, '#8a7350'); for (let k = -60; k <= 60; k += 10) R(cx + k - 2, gy - 44, 4, 16, '#7a5634', INK, 0.8); }
  else { R(cx - 50, gy - 60, 100, 60, '#8f8a80', INK, 1); for (let k = -50; k < 50; k += 14) R(cx + k, gy - 68, 9, 8, '#8f8a80', INK, 1); R(cx - 10, gy - 28, 20, 28, '#3a2e24', INK, 1); }
  ctx.globalAlpha = 1; ctx.restore();
  text(e.name, b.x + b.w / 2, b.y + 128, 17, e.open ? '#f3e3c0' : '#8a7a68', 'center', true);
  text(e.open ? 'Click or press Enter' : e.sub, b.x + b.w / 2, b.y + 152, 13, e.open ? '#e2b84a' : '#7a6a58');
}
function startGame() { reset(); scene = 'play'; SFX.horn(); events.push({ type: 'start' }); }

/** A screen of the game: it steps and draws. */
interface Scene { update(dt: number): void; draw(): void }
const scenes: Record<string, Scene> = {
  figures: {
    update(dt) { state.t += dt; },
    draw() {
      clear('#94b462');
      text('Hold the Limes: figures', W / 2, 40, 26, '#2a2018', 'center', true);
      const sol = { food: 80, rest: 55, morale: 35 };
      const row: [string, (x: number) => void][] = [
        ['Legionary', x => drawLegionary(x, 230, 1, sol, 3)],
        ['Tower archer', x => drawArcher(x, 230, 3.4)],
        ['Raider', x => drawRaider(x, 230, 1, null, 3)],
        ['Ladder raider', x => drawLadderRaider(x, 230, 1, null, 3)],
        ['Armoured axeman', x => drawAxeman(x, 230, 1, null, 3)],
        ['Slinger', x => drawSlinger(x, 230, 1, null, 3)],
      ];
      row.forEach(([n, f], i) => { const x = 120 + i * 208; f(x); text(n, x, 270, 17, '#2a2018', 'center', true); });
      drawRam(340, 560, 1, null, 2.6); text('Ram crew', 340, 600, 17, '#2a2018', 'center', true);
      drawSiege(640, 560, 1, null, 2.4); text('Siege tower', 640, 600, 17, '#2a2018', 'center', true);
      ctx.save(); ctx.translate(880, 500); ctx.scale(1.6, 1.6); drawKeep(0, 0, 80, 58); ctx.restore(); text('Keep (aquila standard)', 945, 600, 17, '#2a2018', 'center', true);
    },
  },
  title: {
    update() {
      if (pressed('Enter') || pressed('Space')) { startGame(); return; }
      for (const ev of mouse.clicks) if (ev.type === 'down' && inBox(eraBox(0), ev.x, ev.y)) { startGame(); break; }
      mouse.clicks.length = 0;
    },
    draw() {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#e9c88a'); g.addColorStop(0.55, '#c98d55'); g.addColorStop(1, '#2e3a24');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) drawTree({ x: i * 34 + 10, y: 280 + (i % 3) * 6, s: 0.9 + (i % 4) * 0.12 });
      R(0, 280, W, 440, '#3c4a2c', null);
      text('HOLD THE LIMES', W / 2, 100, 64, '#3a2414', 'center', true);
      text('A Roman frontier fort, ten seasons to hold', W / 2, 152, 20, '#4a3020');
      text('Choose an era', W / 2, 270, 16, '#f3e3c0', 'center', true);
      ERA_CARDS.forEach((_, i) => drawEraCard(i, i === 0 && inBox(eraBox(0), mouse.x, mouse.y)));
      CONTROLS.forEach((c, i) => text(c, W / 2, 530 + i * 28, 16, '#e8dcc0'));
      text('Enter to begin at the Roman Frontier', W / 2, H - 50, 20, '#f0d27a', 'center', true);
    },
  },
  play: {
    update(dt) {
      const st = state;
      if (pressed('KeyP') || (pressed('Escape') && !st.tool)) { scene = 'pause'; return; }
      if (pressed('Escape')) st.tool = null;
      st.t += dt;
      handleMouse(); panKeys(dt);
      st.hover = mouse.over ? screenToCell(mouse.x, mouse.y) : null;
      if (st.phase === 'build') {
        TOOLS.forEach((k, i) => { if (pressed('Digit' + (i + 1))) st.tool = st.tool === k ? null : k; });
        if (pressed('KeyX')) st.tool = st.tool === 'sell' ? null : 'sell';
        if (pressed('Space')) soundHorn();
      } else if (st.phase === 'attack') {
        if (pressed('KeyF') || pressed('Space')) st.speed = st.speed > 1 ? 1 : tune.fast_speed;
        const n = st.speed > 1 ? Math.round(tune.fast_speed) : 1;
        for (let i = 0; i < n && scene === 'play' && st.phase === 'attack'; i++) updateAttack(dt);
      } else if (st.phase === 'report') {
        if (pressed('Enter') || pressed('Space')) nextRound();
      }
      for (const s of st.structures) s.hitT = Math.max(0, s.hitT - dt);
      for (const p of st.fx) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; }
      st.fx = st.fx.filter(p => p.t > 0);
      for (const f of st.floaters) f.t -= dt;
      const cdt = st.phase === 'attack' && st.speed > 1 ? dt * Math.round(tune.fast_speed) : dt;
      for (const c of st.corpses) c.t += cdt;
      st.corpses = st.corpses.filter(c => !corpseGone(c.t, tune.fall_time, tune.corpse_time));
      st.floaters = st.floaters.filter(f => f.t > 0);
    },
    draw() { clear('#2e3a24'); drawWorld(); drawHUD(); },
  },
  pause: {
    update() { if (pressed('KeyP') || pressed('Escape')) scene = 'play'; mouse.clicks.length = 0; },
    draw() { scenes.play.draw(); ctx.fillStyle = 'rgba(20,14,8,0.55)'; ctx.fillRect(0, 0, W, H); text('Paused', W / 2, H / 2 - 10, 48, '#f3e3c0', 'center', true); text('P to resume', W / 2, H / 2 + 36, 18, '#d9c7a0'); },
  },
  over: {
    update() { if (pressed('KeyR') || pressed('Enter')) startGame(); mouse.clicks.length = 0; },
    draw() {
      scenes.play.draw(); ctx.fillStyle = 'rgba(20,10,6,0.7)'; ctx.fillRect(0, 0, W, H);
      text('The post is lost', W / 2, H / 2 - 90, 48, '#ff9a7a', 'center', true);
      text(state.gained || 'Game over', W / 2, H / 2 - 36, 20, '#f3e3c0');
      text(`You held ${state.round - 1} of ${tune.rounds} seasons  ·  ${state.stats.killed} raiders slain  ·  ${state.stats.deserted} deserted`, W / 2, H / 2 + 4, 16, '#d9c7a0');
      text('R to restart', W / 2, H / 2 + 60, 22, '#f0d27a', 'center', true);
    },
  },
  results: {
    update() { if (pressed('Enter') || pressed('KeyR')) startGame(); mouse.clicks.length = 0; },
    draw() {
      scenes.play.draw(); ctx.fillStyle = 'rgba(20,14,8,0.6)'; ctx.fillRect(0, 0, W, H);
      text('Relief arrives', W / 2, H / 2 - 90, 52, '#f0d27a', 'center', true);
      text(state.gained, W / 2, H / 2 - 36, 20, '#f3e3c0');
      text(`${state.stats.killed} raiders slain  ·  ${state.stats.died} legionaries fallen  ·  ${state.stats.deserted} deserted  ·  favor ${Math.round(state.favor)}`, W / 2, H / 2 + 4, 16, '#d9c7a0');
      text(`Score ${state.score}: Enter to play again`, W / 2, H / 2 + 60, 22, '#f0d27a', 'center', true);
    },
  },
};

// ---- Loop: fixed step, frame time clamped ---------------------------------------------
function step() {
  if (pressed('KeyM')) { setMuted(!muted); hit.delete('KeyM'); }
  scenes[scene].update(STEP); hit.clear();
}
let last = 0, acc = 0, ALPHA = 1;
function tick() {
  const now = clock.now();
  acc += Math.min(now - last, 0.25); last = now;
  while (acc >= STEP) { step(); acc -= STEP; }
  ALPHA = acc / STEP;
  drawFrame();
}
function drawFrame() { scenes[scene].draw(); }
function frame() { tick(); requestAnimationFrame(frame); }
function timer() { if (document.visibilityState === 'visible' && clock.now() - last > 0.1) tick(); }

// ---- What a check can read and drive (?manual=1 stops the loop; players never see it) ----
install({
  get scene() { return scene; },
  get state() { return state; },
  press(code) { hit.add(code); },
  hold(code, on) { on ? down.add(code) : down.delete(code); },
  get events() { return events; },
  step(n = 1, draw = true, alpha = 1) {
    for (let i = 0; i < n; i++) step();
    if (draw) { ALPHA = alpha; drawFrame(); }
  },
});

reset();
scene = params.get('scene') || 'title';
last = clock.now();
if (manual) drawFrame();
else { requestAnimationFrame(frame); setInterval(timer, 50); }

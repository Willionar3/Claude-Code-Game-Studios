// Rules with no browser in them: Vitest runs these in Node.
import type { Cell, Needs } from './types';

/** Chebyshev distance between two cells: the reach of every layout rule. */
export const cheb = (a: Cell, b: Cell): number => Math.max(Math.abs(a.c - b.c), Math.abs(a.r - b.r));

/** v held between a and b. */
export const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

/** A fixed pseudo-random number in [0, 1) for a cell, for decoration only. */
export const hash = (a: number, b: number): number => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/** Fighting strength from the three needs: effMin at all zero, 1 at all full. */
export const effOf = (n: Needs, effMin: number): number => effMin + (1 - effMin) * (n.food + n.rest + n.morale) / 300;

/** The legate's budget for a round, scaled by favor (0-100). */
export function budgetOf(round: number, favor: number, base: number, growth: number): number {
  return Math.round((base + growth * (round - 1)) * (0.4 + favor / 100));
}

/** The rounds each side and each enemy kind first appears. */
export interface WaveRules {
  east_from: number; west_from: number; south_from: number;
  raid_base: number; raid_per_round: number;
  axe_from: number; slinger_from: number; ram_from: number; siege_from: number;
}

/** The sides the enemy attacks from in a round. */
export function edgesOf(r: number, w: WaveRules): string[] {
  const e = ['North'];
  if (r >= w.east_from) e.push('East');
  if (r >= w.west_from) e.push('West');
  if (r >= w.south_from) e.push('South');
  return e;
}

/** The enemy kinds in a round's wave, before shuffling. */
export function waveOf(r: number, w: WaveRules): string[] {
  const list: string[] = [];
  const add = (k: string, n: number): void => { for (let i = 0; i < n; i++) list.push(k); };
  add('raider', w.raid_base + w.raid_per_round * (r - 1));
  if (r >= w.axe_from) add('axeman', r - w.axe_from + 1);
  if (r >= w.slinger_from) add('slinger', Math.floor((r - w.slinger_from) / 1.5) + 1);
  if (r >= w.ram_from) add('ram', Math.floor((r - w.ram_from) / 2) + 1);
  if (r >= w.siege_from) add('siege', r - w.siege_from + 1);
  return list;
}

/** Morale's change after an attack, before wages and clamping. */
export function moraleAfter(n: Needs, factor: number, died: number, perCasualty: number, clean: boolean, cleanBonus: number): number {
  return ((n.food + n.rest) / 2 - 50) * factor + died * perCasualty + (clean ? cleanBonus : 0);
}

const DIRS: Record<string, [number, number]> = { North: [0, -1], South: [0, 1], East: [1, 0], West: [-1, 0] };

/**
 * Posts on the palisade for n men at the horn: shared round-robin among the sides the enemy
 * comes from, each man taking the free wall piece on his side that is nearest the line from the
 * keep toward that side. A side with no wall facing it gives no post (null: he stays put).
 */
export function wallPosts(n: number, walls: Cell[], edges: string[], keep: Cell): (Cell | null)[] {
  const used = new Set<string>(), out: (Cell | null)[] = [];
  const ranked = edges.map(edge => {
    const [dx, dy] = DIRS[edge] ?? [0, -1];
    return walls
      .map(w => ({ w, along: (w.c - keep.c) * dx + (w.r - keep.r) * dy, across: Math.abs((w.c - keep.c) * dy - (w.r - keep.r) * dx) }))
      .filter(o => o.along > 0 && o.across <= o.along + 2)
      .sort((a, b) => a.across - b.across || a.along - b.along || a.w.c - b.w.c || a.w.r - b.w.r)
      .map(o => o.w);
  });
  for (let i = 0; i < n; i++) {
    const list = ranked.length ? ranked[i % ranked.length] : [];
    const pick = list.find(w => !used.has(`${w.c},${w.r}`)) ?? null;
    if (pick) used.add(`${pick.c},${pick.r}`);
    out.push(pick);
  }
  return out;
}

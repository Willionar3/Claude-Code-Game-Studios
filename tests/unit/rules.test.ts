// Vitest: the rules in src/game/, run in Node with no browser.
import { describe, expect, it } from 'vitest';
import config from '../../data/config.json';
import { budgetOf, cheb, edgesOf, effOf, moraleAfter, waveOf, type WaveRules } from '../../src/game/rules';

const waves: WaveRules = {
  east_from: config.east_from.value, west_from: config.west_from.value, south_from: config.south_from.value,
  raid_base: config.raid_base.value, raid_per_round: config.raid_per_round.value,
  axe_from: config.axe_from.value, slinger_from: config.slinger_from.value,
  ram_from: config.ram_from.value, siege_from: config.siege_from.value,
};
const count = (list: string[], k: string): number => list.filter(x => x === k).length;

describe('the waves grow from a raid into a siege', () => {
  it('round 1 is a light raid of raiders only, from the North', () => {
    const w = waveOf(1, waves);
    expect(w.length).toBe(config.raid_base.value);
    expect(new Set(w)).toEqual(new Set(['raider']));
    expect(edgesOf(1, waves)).toEqual(['North']);
  });
  it('a second side and slingers come in the round the config names', () => {
    const r = config.east_from.value;
    expect(edgesOf(r, waves)).toContain('East');
    expect(edgesOf(r - 1, waves)).not.toContain('East');
    expect(count(waveOf(config.slinger_from.value, waves), 'slinger')).toBeGreaterThan(0);
  });
  it('rams and siege towers arrive only from their rounds, and every round is bigger', () => {
    expect(count(waveOf(config.ram_from.value - 1, waves), 'ram')).toBe(0);
    expect(count(waveOf(config.ram_from.value, waves), 'ram')).toBeGreaterThan(0);
    expect(count(waveOf(config.siege_from.value - 1, waves), 'siege')).toBe(0);
    expect(count(waveOf(config.siege_from.value, waves), 'siege')).toBeGreaterThan(0);
    for (let r = 1; r < config.rounds.value; r++) expect(waveOf(r + 1, waves).length).toBeGreaterThan(waveOf(r, waves).length);
  });
});

describe('the legate\'s budget', () => {
  const base = config.base_budget.value, growth = config.budget_growth.value;
  it('grows with the round and with favor', () => {
    expect(budgetOf(2, 60, base, growth)).toBeGreaterThan(budgetOf(1, 60, base, growth));
    expect(budgetOf(3, 80, base, growth)).toBeGreaterThan(budgetOf(3, 20, base, growth));
  });
  it('at favor 60 in round 1 is the base budget', () => {
    expect(budgetOf(1, 60, base, growth)).toBe(base);
  });
});

describe('the men', () => {
  const effMin = config.eff_min.value;
  it('fight at eff_min when every need is empty, and at full strength when every need is full', () => {
    expect(effOf({ food: 0, rest: 0, morale: 0 }, effMin)).toBeCloseTo(effMin, 9);
    expect(effOf({ food: 100, rest: 100, morale: 100 }, effMin)).toBeCloseTo(1, 9);
  });
  it('lose morale when hungry and tired, and gain it when fed and rested', () => {
    const f = config.morale_factor.value, cas = config.morale_casualty.value, clean = config.morale_clean.value;
    expect(moraleAfter({ food: 10, rest: 10, morale: 50 }, f, 0, cas, false, clean)).toBeLessThan(0);
    expect(moraleAfter({ food: 90, rest: 90, morale: 50 }, f, 0, cas, false, clean)).toBeGreaterThan(0);
    expect(moraleAfter({ food: 50, rest: 50, morale: 50 }, f, 2, cas, false, clean)).toBe(2 * cas);
  });
  it('reach is Chebyshev: a diagonal neighbour is 1 tile away', () => {
    expect(cheb({ c: 3, r: 3 }, { c: 4, r: 4 })).toBe(1);
    expect(cheb({ c: 0, r: 0 }, { c: 3, r: 1 })).toBe(3);
  });
});

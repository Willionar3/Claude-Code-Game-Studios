// Every tuning value, from data/config.json: each with value, min, max and step.
// The game reads them live through tune.<name>. The tweak panel is on the dev server only.
import data from '../data/config.json';

/** One tunable value with its slider range. */
export interface Knob { value: number; min: number; max: number; step: number }
type Data = typeof data;
/** The names of the tunable values (every key but the seed). */
export type TuneKey = Exclude<keyof Data, 'seed'>;

/** The live config: the tweak panel writes into it. */
export const CONFIG = data as Data;
(window as unknown as { CONFIG: Data }).CONFIG = CONFIG;

/** Live reads: tune.wage is CONFIG.wage.value at the moment it is read. */
export const tune = new Proxy({} as Record<TuneKey, number>, {
  get: (_, k) => (CONFIG[k as TuneKey] as Knob).value,
});

if (import.meta.env.DEV) await import('./dev/tune');

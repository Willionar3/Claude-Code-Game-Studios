// The game's state and its entities.

/**
 * Objects the code builds field by field, kind by kind: structures (each kind adds its own
 * fields, the keep, towers with crews and cooldowns, the ghost), enemies (ladders, siege towers
 * and their deploy fields), missiles (aimed at enemies, men or structures). Typing still to do.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Loose = any;

/** A structure on the grid. */
export type Structure = Loose;
/** An enemy in an attack. */
export type Enemy = Loose;
/** An arrow or sling stone in flight. */
export type Shot = Loose;

/** The three needs, each 0-100. */
export interface Needs { food: number; rest: number; morale: number }

/** A legionary on the roster. */
export interface Soldier extends Needs {
  id: number;
  home: Structure | null;
  alive: boolean;
  x: number;
  y: number;
  post?: Structure | null;
}

/** A legionary fighting in the field during an attack. */
export interface Unit {
  sol: Soldier;
  x: number; y: number; hp: number; cd: number;
  home: { x: number; y: number };
  face: number; swing: number;
  /** Walk cycle: phase or distance walked, whether it moved this step, and its hit flash. */
  walk: number; moving: boolean; hitT: number;
  /** Where it stood at the start of the step. */
  px: number; py: number;
}

/** A tower crew marching from the barracks to its tower at the horn. */
export interface Marcher { sol: Soldier; x: number; y: number; tower: Structure }

/** A fallen figure: it falls, lies, then fades. */
export interface Corpse { kind: string; x: number; y: number; face: number; t: number }

/** A grid cell. */
export interface Cell { c: number; r: number }

/** A debris or dust particle, world px. */
export interface Fx { x: number; y: number; vx: number; vy: number; t: number; col: string; s: number }

/** A rising line of text over the map. */
export interface Floater { c: number; r: number; s: string; col: string; t: number }

/** A queued arrival in the wave. */
export interface Arrival { kind: string; edge: string; at: number }

/** One round's tallies during an attack. */
export interface RoundStats { keepStart: number; lost: string[]; died: number; killed: number; unmanned: number }

/** The legate's report after an attack. */
export interface Report { round: number; lines: string[]; favor: [number, string][]; df: number; budget: number; deserted: number }

/** A tree in the forest band, world px. */
export interface Tree { x: number; y: number; s: number }

/** Everything one run holds. */
export interface State {
  t: number; score: number; gained: string; round: number; phase: 'build' | 'attack' | 'report';
  money: number; favor: number;
  structures: Structure[]; grid: (Structure | null)[]; roster: Soldier[]; units: Unit[]; enemies: Enemy[];
  shots: Shot[]; fx: Fx[]; floaters: Floater[]; queue: Arrival[]; spawnT: number; tool: string | null; speed: number;
  report: Report | null; dispatch: string[]; nextId: number; flow: Float32Array | null; flowDirty: boolean;
  inside: { cells: Uint8Array; enclosed: boolean } | null; dragging: boolean; lastPaint: number;
  stats: { killed: number; lost: number; deserted: number; died: number }; rs: RoundStats | null; lose: string;
  trees: Tree[]; hover: Cell | null; keepRef: Structure; attackT: number;
  marchers: Marcher[]; corpses: Corpse[];
}

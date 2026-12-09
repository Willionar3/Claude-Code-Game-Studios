// Animation poses: pure maths, no browser, so Vitest can run them.

/** Where the feet and body are in one frame of a walk. */
export interface WalkPose {
  /** Front foot's forward offset, px (negative is back). */
  footA: number;
  /** Back foot's forward offset, px. */
  footB: number;
  /** How far each foot is lifted, px. */
  liftA: number;
  liftB: number;
  /** Body bob, px (negative is up). */
  bob: number;
  /** Arm swing, radians. */
  arm: number;
}

/** A walk cycle at phase (radians); a figure standing still gets the rest pose. */
export function walkPose(phase: number, moving: boolean, stride = 3): WalkPose {
  if (!moving) return { footA: 0, footB: 0, liftA: 0, liftB: 0, bob: 0, arm: 0 };
  const s = Math.sin(phase);
  return {
    footA: s * stride, footB: -s * stride,
    liftA: Math.max(0, s) * 1.6, liftB: Math.max(0, -s) * 1.6,
    bob: -Math.abs(Math.cos(phase)) * 1.1,
    arm: s * 0.35,
  };
}

/** Progress through an attack, 0 at its start to 1 at its end, from the time left on it. */
export function attackProgress(left: number, duration: number): number {
  if (left <= 0 || duration <= 0) return 0;
  return Math.min(1, Math.max(0, 1 - left / duration));
}

/** A thrust: out and back, peaking at the middle of the attack. */
export const thrust = (k: number): number => (k > 0 ? Math.sin(k * Math.PI) : 0);

/** An overhead chop's angle (radians): a wind-up back over the shoulder, then a fast blow forward. */
export function chopAngle(k: number, rest: number, back: number, forward: number): number {
  if (k <= 0) return rest;
  const wind = 0.45;
  return k < wind ? rest + (back - rest) * (k / wind) : back + (forward - back) * ((k - wind) / (1 - wind));
}

/** A fallen figure: its tilt toward the ground (0 to 1, of a right angle) and its opacity. */
export function fallPose(t: number, fallTime: number, lieTime: number): { tilt: number; alpha: number } {
  const tilt = fallTime > 0 ? Math.min(1, t / fallTime) : 1;
  const k = tilt * tilt;                        // accelerates as it falls
  const fade = lieTime > 0 ? Math.min(1, Math.max(0, (t - fallTime - lieTime * 0.6) / (lieTime * 0.4))) : 1;
  return { tilt: k, alpha: 1 - fade };
}

/** True once a corpse has fallen, lain and faded. */
export const corpseGone = (t: number, fallTime: number, lieTime: number): boolean => t >= fallTime + lieTime;

// Sound through Web Audio: started on first input, mute on M.
import { tune } from './config';
import { audioContext } from './hook';
import { rng } from './game/rng';

let audio: { ac: AudioContext; out: GainNode } | null = null;
/** True while the game is muted. */
export let muted = false;

/** Starts (or resumes) the audio; browsers allow it only after an input. */
export function startAudio(): void {
  if (!audio) {
    const ac = audioContext();
    const out = ac.createGain(); out.gain.value = muted ? 0 : tune.volume;
    out.connect(ac.destination); audio = { ac, out };
  }
  if (audio.ac.state === 'suspended') void audio.ac.resume();
}
/** Mutes or unmutes. */
export function setMuted(m: boolean): void { muted = m; if (audio) audio.out.gain.value = m ? 0 : tune.volume; }
addEventListener('tune', () => setMuted(muted));

/** One synth note. */
export function tone(freq: number, dur: number, type: OscillatorType = 'square', vol = 0.3, slide = 0): void {
  if (!audio || muted) return;
  const t = audio.ac.currentTime, o = audio.ac.createOscillator(), g = audio.ac.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur);
}
/** The game's sounds. */
export const SFX = {
  place() { tone(180, 0.12, 'triangle', 0.35, 0.6); tone(90, 0.15, 'sine', 0.3); },
  sell() { tone(520, 0.08, 'triangle', 0.2); tone(780, 0.1, 'triangle', 0.15); },
  deny() { tone(110, 0.15, 'square', 0.15); },
  horn() { tone(147, 0.9, 'sawtooth', 0.18, 1.02); tone(220, 0.9, 'sawtooth', 0.12, 1.0); },
  arrow() { tone(900, 0.05, 'triangle', 0.06, 0.5); },
  clash() { tone(1400 + rng() * 400, 0.04, 'square', 0.04); },
  crash() { tone(80, 0.35, 'sawtooth', 0.25, 0.4); },
  coin() { tone(988, 0.07, 'triangle', 0.2); tone(1319, 0.12, 'triangle', 0.15); },
  fanfare() { [392, 494, 587, 784].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.18), i * 120)); },
  dread() { tone(98, 0.8, 'sawtooth', 0.15, 0.7); },
};

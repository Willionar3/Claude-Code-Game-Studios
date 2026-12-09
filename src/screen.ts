// The canvas, its fit to the window, text and the drawing kit (ink-outlined vector shapes).
import { clamp } from './game/rules';

/** Logical size: everything is drawn in these units. */
export const W = 1280, H = 720;
/** Pixel looks: whole-number scale, no smoothing. Off for this game. */
export const PIXEL = false;
/** The game's type. */
export const FONT = 'Georgia, "Times New Roman", serif';
/** The outline colour of every drawn figure. */
export const INK = '#3b2a1e';

/** The game's canvas. */
export const canvas = document.getElementById('game') as HTMLCanvasElement;
/** Its 2D context, in logical units. */
export const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

/** Fills the window at any size and pixel ratio. */
export function fit(): void {
  const k = Math.min(innerWidth / W, innerHeight / H);
  const s = PIXEL ? Math.max(1, Math.floor(k)) : k;
  const r = PIXEL ? 1 : s * (devicePixelRatio || 1);
  canvas.width = Math.round(W * r); canvas.height = Math.round(H * r);
  canvas.style.width = Math.round(W * s) + 'px'; canvas.style.height = Math.round(H * s) + 'px';
  canvas.style.marginTop = Math.max(0, Math.floor((innerHeight - H * s) / 2)) + 'px';
  canvas.style.imageRendering = PIXEL ? 'pixelated' : 'auto';
  ctx.setTransform(r, 0, 0, r, 0, 0); ctx.imageSmoothingEnabled = !PIXEL;
}
addEventListener('resize', fit); fit();

/** Fills the screen with one colour. */
export function clear(c: string): void { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); }

/** One line of text, vertically centred on y. */
export function text(s: string, x: number, y: number, size: number, c: string, align: CanvasTextAlign = 'center', bold = false): void {
  ctx.fillStyle = c; ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`; ctx.textAlign = align;
  ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}

/** Left-aligned wrapped text; returns the lines used. */
export function wrap(s: string, x: number, y: number, maxW: number, size: number, c: string, lh: number): number {
  ctx.font = `${size}px ${FONT}`;
  const words = s.split(' '); let line = '', n = 0;
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { text(line, x, y + n * lh, size, c, 'left'); n++; line = w; }
    else line = t;
  }
  if (line) { text(line, x, y + n * lh, size, c, 'left'); n++; }
  return n;
}

type Paint = string | null | undefined | false;

/** A closed polygon from flat x, y pairs. */
export function P(pts: number[], fill: Paint, stroke: Paint = INK, lw = 1.4): void {
  ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
/** A rectangle. */
export function R(x: number, y: number, w: number, h: number, fill: Paint, stroke: Paint = INK, lw = 1.4): void {
  if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeRect(x, y, w, h); }
}
/** A line. */
export function L(x1: number, y1: number, x2: number, y2: number, col = INK, lw = 1.4): void { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); }
/** An ellipse. */
export function E(x: number, y: number, rx: number, ry: number, fill: Paint, stroke: Paint = INK, lw = 1.4): void {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
/** A soft ground shadow. */
export function shadow(x: number, y: number, rx: number, ry: number): void { E(x, y, rx, ry, 'rgba(30,25,10,0.25)', null); }
/** Darkens (k<1) or lightens (k>1) a #rrggbb colour. */
export function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number): number => clamp(Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k), 0, 255);
  return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('');
}

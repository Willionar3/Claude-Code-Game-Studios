// Input: keys by position (event.code), OS key repeat ignored; the mouse in logical units.
import { canvas, W, H } from './screen';
import { startAudio } from './audio';

/** Keys held down. */
export const down = new Set<string>();
/** Keys that went down this step. */
export const hit = new Set<string>();
/** True for one step after the key goes down. */
export const pressed = (code: string): boolean => hit.has(code);
addEventListener('keydown', e => {
  startAudio();
  if (!e.repeat) { down.add(e.code); hit.add(e.code); }
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => down.delete(e.code));
addEventListener('pointerdown', () => startAudio());
addEventListener('blur', () => down.clear());

/** A mouse event, queued for the next step. */
export interface MouseEv { type: 'move' | 'down' | 'up' | 'rclick' | 'wheel'; x: number; y: number; d?: number }
/** The mouse, in logical screen coordinates, and its queued events. */
export const mouse = { x: -1, y: -1, over: false, left: false, right: false, rx: 0, ry: 0, moved: 0, clicks: [] as MouseEv[] };
function toLogical(e: MouseEvent): [number, number] {
  const b = canvas.getBoundingClientRect();
  return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height];
}
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointermove', e => {
  const [x, y] = toLogical(e);
  if (mouse.right) { mouse.moved += Math.abs(x - mouse.x) + Math.abs(y - mouse.y); }
  mouse.x = x; mouse.y = y; mouse.over = true;
  mouse.clicks.push({ type: 'move', x, y });
});
canvas.addEventListener('pointerleave', () => { mouse.over = false; });
canvas.addEventListener('pointerdown', e => {
  const [x, y] = toLogical(e); mouse.x = x; mouse.y = y;
  if (e.button === 0) { mouse.left = true; mouse.clicks.push({ type: 'down', x, y }); }
  else { mouse.right = true; mouse.moved = 0; mouse.rx = x; mouse.ry = y; }
});
addEventListener('pointerup', e => {
  const [x, y] = toLogical(e);
  if (e.button === 0) { mouse.left = false; mouse.clicks.push({ type: 'up', x, y }); }
  else { if (mouse.right && mouse.moved < 6) mouse.clicks.push({ type: 'rclick', x, y }); mouse.right = false; }
});
canvas.addEventListener('wheel', e => { e.preventDefault(); mouse.clicks.push({ type: 'wheel', x: mouse.x, y: mouse.y, d: e.deltaY }); }, { passive: false });

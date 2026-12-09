// Playwright: the single-file build opened from disk, driven through the
// game-state hook (src/hook.ts). npm run smoke runs only the @boot test.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const config = JSON.parse(readFileSync('data/config.json', 'utf8'));
const build = (query: string): string => `${pathToFileURL(resolve('dist-single/index.html')).href}?${query}`;

/** Opens the build and collects every page error and console error. */
async function open(page: Page, query: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(build(query));
  await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  return errors;
}

test('boots to the title screen with no errors @boot', async ({ page }) => {
  const errors = await open(page, 'manual=1');
  expect(await page.evaluate(() => window.game!.scene)).toBe('title');
  const size = await page.locator('#game').boundingBox();
  expect(size && size.width > 0 && size.height > 0).toBe(true);
  expect(errors).toEqual([]);
});

test('round 1 plays from the horn to the legate\'s report, and the same seed repeats it exactly', async ({ page }) => {
  // ?manual=1 stops the loop, so only step() moves the game.
  async function run(): Promise<{ scene: string; phase: string; money: number; favor: number; killed: number; men: number[][] }> {
    const errors = await open(page, 'manual=1&seed=7');
    const out = await page.evaluate(() => {
      type S = { phase: string; money: number; favor: number; stats: { killed: number }; roster: { food: number; rest: number; morale: number }[] };
      const g = window.game!;
      g.press('Enter'); g.step(1, false);
      g.press('Space'); g.step(1, false);
      for (let i = 0; i < 120 * 60 && (g.state as S).phase === 'attack'; i++) g.step(1, false);
      const s = g.state as S;
      return { scene: g.scene, phase: s.phase, money: s.money, favor: s.favor, killed: s.stats.killed, men: s.roster.map(m => [m.food, m.rest, m.morale]) };
    });
    expect(errors).toEqual([]);
    return out;
  }
  const first = await run();
  expect(first.scene).toBe('play');
  expect(first.phase).toBe('report');
  expect(first.killed).toBe(config.raid_base.value);
  expect(first.money).toBe(config.start_money.value - first.men.length * config.wage.value);
  expect(await run()).toEqual(first);
});

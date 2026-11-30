// Check 13. Signature squares are true squares: every cell inside an element marked data-signatures has the same
// width and the same height, and no round corners. A flat bar, a circle or a rounded box fails.
// Check 7 skips these sets: the rule "a filled square holds a number" is for icon and number boxes only.
import { test, expect } from '@playwright/test';
import { sitePages, WIDTHS } from './lib/pages.ts';

const findBadSignatureCells = () => {
  const out: string[] = [];
  const SHAPES = 'rect,circle,ellipse,polygon,path,line,polyline';
  let cells = 0;
  for (const set of document.querySelectorAll('[data-signatures]')) {
    const list = set instanceof SVGSVGElement ? [...set.querySelectorAll(SHAPES)] : [...set.children];
    const name = (set.getAttribute('class') || set.tagName).toString().slice(0, 30);
    for (const el of list) {
      cells++;
      const tag = el.tagName.toLowerCase();
      const r = el.getBoundingClientRect();
      const bad: string[] = [];
      if (Math.abs(r.width - r.height) > 0.5) bad.push(`${r.width.toFixed(1)} x ${r.height.toFixed(1)} px`);
      if (tag === 'circle' || tag === 'ellipse') bad.push('a circle');
      const cs = getComputedStyle(el);
      if (el instanceof SVGElement) {
        if (parseFloat(el.getAttribute('rx') || '0') > 0 || parseFloat(el.getAttribute('ry') || '0') > 0) bad.push('rounded corners (rx or ry)');
      }
      if (['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius'].some((k) => parseFloat((cs as any)[k]) > 0)) bad.push('rounded corners (border-radius)');
      if (bad.length) out.push(`${tag} in ${name}: ${bad.join(', ')}`);
    }
  }
  return { out: [...new Set(out)], cells };
};

for (const p of sitePages()) {
  test(`every signature cell is a square on ${p.name}`, async ({ page }) => {
    const problems: string[] = [];
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(p.url);
      await page.evaluate(() => document.fonts.ready);
      const { out } = await page.evaluate(findBadSignatureCells);
      for (const t of out) problems.push(`${width}: ${t}`);
    }
    expect(problems, problems.join('\n')).toEqual([]);
  });
}

test('the home page of pubstad.com has signature sets, and the check sees their cells', async ({ page }) => {
  const home = sitePages().find((p) => p.name === 'pubstad-home')!;
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(home.url);
  const sets = await page.evaluate(() => document.querySelectorAll('[data-signatures]').length);
  expect(sets, 'sets marked data-signatures').toBeGreaterThanOrEqual(3);
  const { cells } = await page.evaluate(findBadSignatureCells);
  expect(cells, 'cells inside the sets').toBeGreaterThan(300);
});

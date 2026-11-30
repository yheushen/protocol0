// Check 7. Squares hold numbers: every element that is a filled square of 64 px or less holds a number,
// or is a logo marked data-logo. Filled means a background colour that is neither transparent nor white.
// Squares drawn inside an SVG (rect elements) count too, unless the SVG is a logo.
import { test, expect } from '@playwright/test';
import { sitePages } from './lib/pages.ts';

const findBadSquares = () => {
  const out: string[] = [];
  const filled = (c: string) => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return false;
    const [r, g, b, a = '1'] = m[1].split(',').map((s) => s.trim());
    if (Number(a) === 0) return false;
    return !(Number(r) === 255 && Number(g) === 255 && Number(b) === 255);
  };
  const isNumber = (t: string) => /^\d+(\.\d+)?$/.test(t.trim());
  for (const el of document.querySelectorAll('body *')) {
    if (!(el as HTMLElement).checkVisibility?.()) continue;
    if (el.closest('[data-logo]')) continue;
    // Signature squares are not icon or number boxes. Check 13 holds them to their own rule: true squares.
    if (el.closest('[data-signatures]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.width > 64 || Math.abs(r.width - r.height) > 1) continue;
    if (el instanceof SVGElement && el.tagName.toLowerCase() !== 'svg') {
      if (el.tagName.toLowerCase() !== 'rect') continue;
      const fill = getComputedStyle(el).fill;
      if (!fill || fill === 'none' || !filled(fill)) continue;
      // An SVG square holds a number when a text element sits on it.
      const svg = el.ownerSVGElement!;
      const onIt = [...svg.querySelectorAll('text')].some((t) => {
        const b = t.getBoundingClientRect();
        const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
        return cx > r.left && cx < r.right && cy > r.top && cy < r.bottom && isNumber(t.textContent || '');
      });
      if (!onIt) out.push(`svg square without a number, ${Math.round(r.width)} px, in: ${(svg.getAttribute('aria-label') || svg.parentElement?.className || '').toString().slice(0, 60)}`);
      continue;
    }
    if (!filled(getComputedStyle(el).backgroundColor)) continue;
    if (!isNumber(el.textContent || '')) out.push(`${el.tagName.toLowerCase()}.${(el as HTMLElement).className} ${Math.round(r.width)} px holds "${(el.textContent || '').trim().slice(0, 30)}"`);
  }
  return [...new Set(out)];
};

for (const p of sitePages()) {
  test(`every small filled square holds a number on ${p.name}`, async ({ page }) => {
    const problems: string[] = [];
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(p.url);
      await page.evaluate(() => document.fonts.ready);
      for (const t of await page.evaluate(findBadSquares)) problems.push(`${width}: ${t}`);
    }
    expect(problems, problems.join('\n')).toEqual([]);
  });
}
